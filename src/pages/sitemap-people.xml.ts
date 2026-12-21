import type { APIRoute } from 'astro';
import { sql } from 'drizzle-orm';
import { db } from '../db/client';
import { localizePath } from '../i18n/ui';
import { localizedEntries, urlset, xmlResponse, type SitemapUrl } from '../lib/sitemap';
import { curatedFilmIds, curatedPersonIds, MIN_VOTOS, MAX_PUESTO } from '../lib/indexable';
import { refreshingValue } from '../lib/memo';

export const prerender = false;

// Sitemap de las fichas de persona: las Figuras, y quien dirige y los tres
// primeros del reparto de las películas conocidas (MIN_VOTOS votos en TMDB,
// el mismo corte que personaConPeso en lib/indexable.ts) o curadas. Más abajo del reparto, o en películas que nadie conoce,
// son fichas sin biografía que llevan noindex (lib/indexable.ts) y Google
// rastreaba para nada. Castellano e inglés: en gl/eu/ca la biografía es la
// misma y esas fichas llevan noindex.

const FILMS = 1500;
const MAX = 3000;
const LANGS = ['es', 'en'] as const;

// El resultado se guarda SEIS HORAS en memoria: la consulta lee el JSON de cada
// película de films_cache para filtrar y tardaba ~21 s en el VPS (8-12-2026),
// con la CPU ocupada y Google esperando. Un fallo de BD no se guarda: la
// siguiente petición lo reintenta.
let cache: { base: string; read: () => Promise<string> } | undefined;

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://cinearchive.es');
  try {
    if (cache?.base !== base.href) cache = { base: base.href, read: refreshingValue(() => generar(base)) };
    return xmlResponse(await cache.read());
  } catch {
    return new Response(null, { status: 503, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } });
  }
};

async function generar(base: URL): Promise<string> {
  let ids: number[] = [];
  const curadas = sql.raw(`ARRAY[${[...curatedFilmIds()].join(',') || '0'}]::int[]`);
  {
    const { rows } = await db.execute(sql`
      with top as (
        select f.tmdb
        from films_cache f
        where coalesce((f.tmdb->>'adult')::boolean, false) = false
          and (f.tmdb_id = any(${curadas}) or coalesce((f.tmdb->>'vote_count')::int, 0) >= ${MIN_VOTOS})
        order by (f.tmdb_id = any(${curadas})) desc, coalesce((f.tmdb->>'vote_count')::int, 0) desc
        limit ${FILMS}
      ), people as (
        select (p->>'id')::int as id
        from top, jsonb_array_elements(coalesce(top.tmdb->'credits'->'crew', '[]'::jsonb)) p
        where p->>'job' = 'Director'
        union
        select (p->>'id')::int
        from top, jsonb_array_elements(coalesce(top.tmdb->'credits'->'cast', '[]'::jsonb)) with ordinality as c(p, i)
        where c.i <= ${MAX_PUESTO + 1}
      )
      select id from people limit ${MAX}`);
    ids = [...new Set([...curatedPersonIds(), ...(rows as { id: number }[]).map((r) => r.id)])].slice(0, MAX);
  }

  const urls: SitemapUrl[] = [];
  for (const id of ids) {
    const paths: Record<string, string> = {};
    for (const lang of LANGS) paths[lang] = new URL(localizePath(lang, `person/${id}`), base).href;
    urls.push(...localizedEntries(paths, null, 'es'));
  }
  return urlset(urls);
}
