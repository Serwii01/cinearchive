import type { APIRoute } from 'astro';
import { indexFilms, type IndexFilm } from '../lib/filmindex';
import { filmSlug } from '../lib/slug';
import { backfillTitles } from '../lib/films';
import { localizePath } from '../i18n/ui';
import { localizedEntries, urlset, xmlResponse, type SitemapUrl } from '../lib/sitemap';

export const prerender = false;

// Sitemap de las fichas de película (SSR). @astrojs/sitemap solo incluye rutas
// estáticas, así que estas páginas dinámicas (una por película cacheada) se
// listan aquí. Se referencia desde robots.txt.
//
// Solo las fichas que se pueden indexar (lib/indexable.ts): las curadas, las
// premiadas con sinopsis, las que tienen reseñas o conversaciones en el foro y las muy conocidas (MIN_VOTOS
// votos y sinopsis en TMDB), nunca las de adultos. Debe coincidir con
// filmIndexable: un sitemap no ofrece páginas que luego piden no indexarse. Antes
// entraban 2.500 cualesquiera de la caché, en el orden en que las visitó un
// bot, y Google las rastreaba para no indexarlas. Van primero las curadas,
// después las premiadas recientes, las listas, otros premios y los votos.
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

// El XML caduca junto con la selección que lo generó, sin retener la anterior.
const xml = new WeakMap<IndexFilm[], { base: string; body: string }>();

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://cinearchive.es');
  backfillTitles();
  try {
    const rows = await indexFilms();
    const cached = xml.get(rows);
    if (cached?.base === base.href) return xmlResponse(cached.body);
    const body = generar(base, rows);
    xml.set(rows, { base: base.href, body });
    return xmlResponse(body);
  } catch {
    return new Response(null, { status: 503, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } });
  }
};

function generar(base: URL, rows: IndexFilm[]): string {
  const urls: SitemapUrl[] = [];
  for (const row of rows) {
    const paths: Record<string, string> = {};
    for (const lang of LANGS) {
      paths[lang] = new URL(localizePath(lang, `film/${filmSlug(row.tmdbId, row.titles[lang])}`), base).href;
    }
    urls.push(...localizedEntries(paths, new Date(row.fetchedAt), 'es'));
  }
  return urlset(urls);
}
