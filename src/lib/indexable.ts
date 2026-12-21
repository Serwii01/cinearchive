/**
 * Qué fichas de película y de persona se ofrecen a los buscadores.
 *
 * POR QUÉ. La web puede pintar cualquier película o persona de TMDB, y los
 * bots las recorren todas: en noviembre de 2026 Search Console contaba unas
 * 39.000 páginas «rastreadas: actualmente sin indexar» frente a 9.500
 * indexadas. Los sitemaps ofrecían 2.500 películas cualquiera de la caché (el
 * orden era el de la última visita de un bot), con títulos sin votos ni
 * sinopsis e incluso películas para adultos, y 5.000 personas sacadas de ellas.
 * Google ve miles de copias pobres de TMDB y rebaja la web entera. Mejor
 * ofrecerle pocas páginas que valgan la pena: las que tenemos curadas y las
 * películas que alguien conoce.
 *
 * Una ficha que no pasa el corte se sigue viendo igual; solo lleva noindex y no
 * sale en los sitemaps. Las de adultos dan 404: esto es un archivo de cine.
 */
import pdfilms from '../data/pdfilms.json';
import collections from '../data/collections.json';
import movements from '../data/movements.json';
import timeline from '../data/timeline.json';
import catalog from '../data/films.json';
import awards from '../data/awards.json';
import winners from '../data/prize-winners.json';
import figures from '../data/figures.json';
import { articlesByFilm } from './articles';
import type { Lang } from '../i18n/ui';

/**
 * Votos en TMDB a partir de los cuales una película sin nada nuestro se ofrece
 * igualmente: son las que la gente busca («dónde ver…»). Era 50, y con eso
 * entraban miles de fichas que solo repiten TMDB: Search Console contaba
 * 39.102 «rastreadas: actualmente sin indexar» y apenas impresiones en las
 * 9.272 indexadas (diciembre de 2026). Con 1.000 quedan unas pocas miles muy
 * buscadas; las demás entran si tienen algo propio (curadas, reseñas, foro).
 */
export const MIN_VOTOS = 1000;
/** Puesto en el reparto hasta el que alguien «encabeza» una película (0 = el primero). */
export const MAX_PUESTO = 2;

/** Recoge los ids de TMDB que cuelgan de estas claves, a cualquier profundidad. */
function recoger(nodo: unknown, out: Set<number>, claves = ['tmdbId', 'tmdbIds', 'keyFilms', 'related']): Set<number> {
  if (Array.isArray(nodo)) for (const x of nodo) recoger(x, out, claves);
  else if (nodo && typeof nodo === 'object') {
    for (const [k, v] of Object.entries(nodo)) {
      if (claves.includes(k)) {
        for (const n of Array.isArray(v) ? v : [v]) if (typeof n === 'number' && n > 0) out.add(n);
      } else recoger(v, out, claves);
    }
  }
  return out;
}

let peliculas: Set<number> | null = null;
let ultimasCitas: ReturnType<typeof articlesByFilm> | undefined;
/** Películas que el archivo trata por su cuenta: Cine abierto, colecciones, atlas, artículos, palmarés… */
export function curatedFilmIds(): Set<number> {
  const citas = articlesByFilm();
  if (!peliculas || citas !== ultimasCitas) {
    peliculas = new Set<number>();
    for (const d of [pdfilms, collections, movements, timeline, catalog, awards]) recoger(d, peliculas);
    for (const id of citas.keys()) peliculas.add(id);
    ultimasCitas = citas;
  }
  return peliculas;
}

let personas: Set<number> | null = null;
/** Cineastas destacados (Figuras). */
export function curatedPersonIds(): Set<number> {
  if (!personas) personas = new Set((figures.items as { id: number }[]).map((f) => f.id));
  return personas;
}

/** ¿Es una película para adultos? (marca de TMDB). */
export const isAdult = (m: { adult?: boolean }): boolean => m.adult === true;

// Las premiadas en cualquier categoría necesitan sinopsis. No las sumamos
// a las curadas porque eso también abriría la indexación de todo su reparto.
export const prizeWinners = new Set(winners);

/** ¿Se ofrece la ficha de esta película a los buscadores? */
export function filmIndexable(
  m: { id: number; adult?: boolean; vote_count?: number; overview?: string },
  propio: { resenas?: number; hilos?: number } = {},
): boolean {
  if (isAdult(m)) return false;
  if (curatedFilmIds().has(m.id)) return true;
  if (!m.overview?.trim()) return false;
  if (prizeWinners.has(m.id)) return true;
  // Reseñas y conversaciones del foro son texto que solo está aquí.
  if ((propio.resenas ?? 0) > 0 || (propio.hilos ?? 0) > 0) return true;
  return (m.vote_count ?? 0) >= MIN_VOTOS;
}

/**
 * ¿Ha dirigido o encabezado el reparto de alguna película que ofrecemos? Es el
 * mismo criterio con el que sitemap-people.xml elige a quién listar.
 */
export function personaConPeso(credits: {
  cast: { id: number; vote_count?: number; order?: number }[];
  crew: { id: number; vote_count?: number; job?: string }[];
}): boolean {
  const curadas = curatedFilmIds();
  const peliConPeso = (c: { id: number; vote_count?: number }) =>
    curadas.has(c.id) || (c.vote_count ?? 0) >= MIN_VOTOS;
  return (
    credits.crew.some((c) => c.job === 'Director' && peliConPeso(c)) ||
    credits.cast.some((c) => (c.order ?? 99) <= MAX_PUESTO && peliConPeso(c))
  );
}

/**
 * ¿Se ofrece la ficha de esta persona? En gallego, euskera y catalán nunca: la
 * biografía es la castellana o la inglesa (TMDB casi no tiene otras), así que
 * serían tres copias de la misma página.
 */
export function personIndexable(p: { id: number; adult?: boolean; biography?: string }, conPeso: boolean, lang: Lang): boolean {
  if (lang === 'gl' || lang === 'eu' || lang === 'ca') return false;
  if (p.adult === true) return false;
  if (curatedPersonIds().has(p.id)) return true;
  // Antes bastaban biografía y cinco películas: miles de secundarios con la
  // biografía de TMDB y nada más. Ahora, quien dirige o encabeza algo nuestro.
  return !!p.biography?.trim() && conPeso;
}
