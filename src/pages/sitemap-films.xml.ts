import type { APIRoute } from 'astro';
import { sql } from 'drizzle-orm';
import { db } from '../db/client';
import { filmSlug } from '../lib/slug';
import { backfillTitles } from '../lib/films';
import { localizePath } from '../i18n/ui';
import { localizedEntries, urlset, xmlResponse, type SitemapUrl } from '../lib/sitemap';
import { curatedFilmIds, MIN_VOTOS } from '../lib/indexable';
import { createMemo } from '../lib/memo';

export const prerender = false;

// Sitemap de las fichas de película (SSR). @astrojs/sitemap solo incluye rutas
// estáticas, así que estas páginas dinámicas (una por película cacheada) se
// listan aquí. Se referencia desde robots.txt.
//
// Solo las fichas que se pueden indexar (lib/indexable.ts): las curadas, las
// que tienen reseñas o conversaciones en el foro y las muy conocidas (MIN_VOTOS
// votos y sinopsis en TMDB), nunca las de adultos. Debe coincidir con
// filmIndexable: un sitemap no ofrece páginas que luego piden no indexarse. Antes
// entraban 2.500 cualesquiera de la caché, en el orden en que las visitó un
// bot, y Google las rastreaba para no indexarlas. Van primero las curadas,
// luego las que más gente tiene en sus listas y luego las más votadas.
// Solo castellano e inglés: en gallego, euskera y catalán la ficha sin
// sinopsis traducida lleva noindex, y un sitemap no debe ofrecer páginas que
// luego piden no indexarse. Las traducidas las encuentra Google por el
// hreflang de la propia página.
//
// El slug sale del título en cada idioma (columna `titles`). Las fichas
// guardadas antes de que existiera esa columna se quedan fuera hasta que se
// completen (lib/films.ts lo hace al listarlas): con el título de la ficha
// guardada, que está en el idioma de la última visita, la URL de los demás
// idiomas era una redirección. El id final garantiza que la URL resuelve.

const LANGS = ['es', 'en'] as const;
const MAX = 2500; // películas; 5.000 URLs, la décima parte del límite de un sitemap

// El resultado se guarda SEIS HORAS en memoria: la consulta lee el JSON de cada
// película de films_cache para filtrar y tardaba ~21 s en el VPS (8-12-2026),
// con la CPU ocupada y Google esperando. Un fallo de BD no se guarda: la
// siguiente petición lo reintenta.
const memo = createMemo<string>(6 * 3600_000, 4);

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://cinearchive.es');
  // Las que faltan por títulos entran en las siguientes visitas del rastreador.
  backfillTitles();
  try {
    return xmlResponse(await memo.get(base.href, () => generar(base)));
  } catch {
    return xmlResponse(urlset([])); // ante un fallo de BD, sitemap vacío (no rompemos el crawl)
  }
};

async function generar(base: URL): Promise<string> {
  let rows: { tmdbId: number; es: string | null; en: string | null; fetchedAt: Date }[] = [];
  // Números de nuestros propios datos: seguros para ir dentro de la consulta.
  const curadas = sql.raw(`ARRAY[${[...curatedFilmIds()].join(',') || '0'}]::int[]`);
  {
    const res = await db.execute(sql`
      select f.tmdb_id as "tmdbId",
             f.titles->>'es' as es,
             f.titles->>'en' as en,
             f.fetched_at as "fetchedAt"
      from films_cache f
      left join (select tmdb_id, count(*) as n from user_films group by tmdb_id) u on u.tmdb_id = f.tmdb_id
      where f.titles is not null
        and coalesce((f.tmdb->>'adult')::boolean, false) = false
        and (
          f.tmdb_id = any(${curadas})
          or (coalesce(f.tmdb->>'overview', '') <> '' and (
            coalesce((f.tmdb->>'vote_count')::int, 0) >= ${MIN_VOTOS}
            -- Lo que solo está aquí: reseñas públicas y conversaciones del foro.
            or exists (select 1 from user_films r join profile p on p.user_id = r.user_id
                        where r.tmdb_id = f.tmdb_id and p.is_private = false
                          and r.note is not null and length(trim(r.note)) > 0)
            or exists (select 1 from forum_cites c where c.kind = 'film' and c.ref = f.tmdb_id::text)
          ))
        )
      order by (f.tmdb_id = any(${curadas})) desc, coalesce(u.n, 0) desc,
               coalesce((f.tmdb->>'vote_count')::int, 0) desc
      limit ${MAX}`);
    rows = res.rows as typeof rows;
  }

  const urls: SitemapUrl[] = [];
  for (const row of rows) {
    const paths: Record<string, string> = {};
    for (const lang of LANGS) {
      paths[lang] = new URL(localizePath(lang, `film/${filmSlug(row.tmdbId, row[lang])}`), base).href;
    }
    urls.push(...localizedEntries(paths, new Date(row.fetchedAt), 'es'));
  }
  return urlset(urls);
}
