import { prizePaths } from '../lib/goya';
import type { APIRoute } from 'astro';
import { locales, localizePath, type Lang } from '../i18n/ui';
import { publishedArticles } from '../lib/articles';
import { dossiers } from '../lib/dossiers';
import { collections } from '../lib/collections';
import { pdFilms, pdDecades, pdKinds, pdDecadePath, pdKindPath } from '../lib/pdfilms';
import { books } from '../lib/library';
import { periodicals } from '../lib/periodicals';
import { localizedEntries, urlset, xmlResponse, type SitemapUrl } from '../lib/sitemap';

export const prerender = false;

// Sitemap del contenido propio que se pinta en el servidor (SSR) y que
// @astrojs/sitemap no ve, porque solo lista las páginas que se generan al
// compilar: la portada, cada artículo, dosier y colección, y las secciones
// vivas (palmarés, filmoteca, foro…). Hasta el 28-11-2026 no estaban en
// ningún sitemap, y era justo lo que más interesa que Google indexe.
//
// Se calcula en cada petición: un artículo programado entra el día que sale
// (lib/articles.ts). Todo esto existe traducido en los cinco idiomas.

/** Secciones SSR públicas (sin prefijo de idioma; '' es la portada). */
export const SECCIONES = ['', 'articles', 'estrenos', 'archive', 'magazines', 'library', 'films', 'awards', 'timeline', 'cines', 'foro', 'year'];

const LANGS = Object.keys(locales) as Lang[];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://cinearchive.es');
  const entradas = (ruta: string, lastmod: Date | null = null): SitemapUrl[] => {
    const paths: Record<string, string> = {};
    for (const lang of LANGS) paths[lang] = new URL(localizePath(lang, ruta), base).href;
    return localizedEntries(paths, lastmod, 'es');
  };

  const urls: SitemapUrl[] = [
    ...prizePaths.flatMap(p => entradas(`awards/${p}`)),
    ...SECCIONES.flatMap((s) => entradas(s)),
    ...publishedArticles().flatMap((a) => entradas(`articles/${a.slug}`, new Date(`${a.date}T09:00:00Z`))),
    ...dossiers.flatMap((d) => entradas(`dossiers/${d.slug}`)),
    ...collections.flatMap((c) => entradas(`collections/${c.slug}`)),
    // Cine abierto, biblioteca y hemeroteca se prerenderizaban y las listaba
    // sitemap-0; ahora van en el servidor por las altas programadas
    // (lib/alta.ts), y con ellas, solo las que ya han salido.
    ...entradas('cinema'),
    ...pdDecades().flatMap((d) => entradas(pdDecadePath(d))),
    ...pdKinds().flatMap((k) => entradas(pdKindPath(k))),
    ...pdFilms.flatMap((f) => entradas(`cinema/${f.id}`)),
    ...books.flatMap((b) => entradas(`library/${b.id}`)),
    ...periodicals.flatMap((p) => entradas(`archive/${p.id}`)),
  ];
  return xmlResponse(urlset(urls));
};
