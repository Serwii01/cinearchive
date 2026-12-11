import type { Lang } from '../i18n/ui';
import { recentIssues, periodicals } from './periodicals';
import { pdFilms, pdTitle } from './pdfilms';
import { books } from './library';
import { collections, collectionTitle } from './collections';
import { publishedArticles, articleCopy } from './articles';
import { novedades, esNovedad } from './novedades';
import { hoyMadrid } from './hoy';

/**
 * Lo que pasa por el teletipo (la barra amarilla de arriba).
 *
 * Primero lo que entró esta semana: el artículo del jueves y las películas,
 * libros y revistas de su tanda (lib/novedades.ts). Después, la mezcla de
 * siempre de las cuatro secciones, para que la barra no se quede corta. Vive
 * aquí y no en Ticker.astro porque la sirven dos sitios: la propia página y
 * /api/teletipo, que pone al día la barra de las páginas prerenderizadas.
 */
export const MAX_TELETIPO = 14;

// Selección repartida de un conjunto, para variedad sin azar en cada carga.
const sample = <T>(arr: readonly T[], n: number): T[] => {
  if (arr.length <= n) return arr.slice();
  const step = arr.length / n;
  return Array.from({ length: n }, (_, i) => arr[Math.floor(i * step)]);
};

export function teletipo(lang: Lang, ahora: number = Date.now()): string[] {
  const hoy = hoyMadrid(ahora);
  const peli = (f: (typeof pdFilms)[number]) => `${pdTitle(f, lang)} (${f.year})`;
  const revista = (p: (typeof periodicals)[number]) => `${p.title} (${p.year})`;

  const nuevas = [
    ...publishedArticles(ahora)
      .filter((a) => esNovedad({ alta: a.date }, hoy))
      .map((a) => articleCopy(a, lang).title),
    ...novedades(pdFilms, hoy).map(peli),
    ...novedades(books, hoy).map((b) => b.title),
    ...novedades(periodicals, hoy).map(revista),
  ];

  // La mezcla de siempre, intercalando secciones para no agruparlas.
  const pools = [
    recentIssues(4).map(revista),
    sample(pdFilms, 4).map(peli),
    sample(books, 3).map((b) => b.title),
    collections.slice(0, 3).map((c) => collectionTitle(c, lang)),
  ];
  const out = [...new Set(nuevas)];
  for (let i = 0; out.length < MAX_TELETIPO; i++) {
    let alguno = false;
    for (const pool of pools) {
      const it = pool[i];
      if (it === undefined) continue;
      alguno = true;
      if (!out.includes(it) && out.length < MAX_TELETIPO) out.push(it);
    }
    if (!alguno) break;
  }
  return out;
}
