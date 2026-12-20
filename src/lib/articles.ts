import { articles, type Article, type ArticleCopy } from '../data/articles';
import { defaultLang, type Lang } from '../i18n/ui';
import { hoyMadrid } from './hoy';

/** Todos, también los programados. Solo para tests y herramientas: la web usa publishedArticles. */
export { articles };
export type { Article, ArticleCopy };

/**
 * Los artículos que ya han salido: fecha de hoy o anterior, en hora de Madrid.
 *
 * Así se programan: un artículo con fecha futura está en el código pero no se
 * ve en ninguna parte (ni listado, ni portada, ni buscador, y su URL da 404)
 * hasta que llega su día. Sin cron ni despliegue: lo decide cada petición, y
 * el listado y la portada solo se cachean unos minutos.
 */
export function publishedArticles(now = Date.now()): Article[] {
  const hoy = hoyMadrid(now);
  return articles.filter((a) => a.date <= hoy);
}

export const articleBySlug = (slug: string, now = Date.now()): Article | undefined =>
  publishedArticles(now).find((a) => a.slug === slug);

export const articleCopy = (a: Article, lang: Lang): ArticleCopy => a.copy[lang] ?? a.copy[defaultLang];

/** Un artículo puede citar la misma película en varios idiomas y en varios
 * apartados. Las series de TMDB tienen su propia numeración y no cuentan. */
export function articleFilmIds(a: Article): Set<number> {
  const ids = new Set(a.related);
  for (const id of Object.values(a.filmIds ?? {})) ids.add(id);
  if (a.cover && a.cover.kind !== 'tv') ids.add(a.cover.tmdbId);
  if (a.gallery?.kind === 'movie') for (const item of a.gallery.items) ids.add(item.tmdbId);
  return ids;
}

// Las fichas y el sitemap comparten las mismas citas. El cambio de día en
// Madrid incorpora los artículos programados sin reiniciar el servidor.
let byFilm: { day: string; links: Map<number, Article[]> } | undefined;
export function articlesByFilm(now = Date.now()): ReadonlyMap<number, readonly Article[]> {
  const day = hoyMadrid(now);
  if (byFilm?.day === day) return byFilm.links;
  const links = new Map<number, Article[]>();
  for (const article of publishedArticles(now)) {
    for (const id of articleFilmIds(article)) {
      const list = links.get(id);
      if (list) list.push(article);
      else links.set(id, [article]);
    }
  }
  byFilm = { day, links };
  return links;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Solo se enlazan títulos destacados con una ficha interna elegida por la redacción. */
export function renderParagraph(p: string, links?: ReadonlyMap<string, string>): string {
  return p.split(/\*\*(.+?)\*\*/g).map((text, i) => {
    if (i % 2 === 0) return esc(text);
    const href = links?.get(text);
    const bold = `<strong>${esc(text)}</strong>`;
    return href && /^\/(?:[a-z]{2}\/)?film\/[a-z0-9-]*\d+$/.test(href)
      ? `<a href="${esc(href)}" class="underline underline-offset-4 hover:decoration-2">${bold}</a>`
      : bold;
  }).join('');
}

/** ¿Es un subtítulo («## …»)? Devuelve el texto sin la marca, o null. */
export function heading(p: string): string | null {
  return p.startsWith('## ') ? p.slice(3).trim() : null;
}
