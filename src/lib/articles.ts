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
