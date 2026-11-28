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
import figures from '../data/figures.json';
import { articles } from '../data/articles';
import type { Lang } from '../i18n/ui';

/** Votos en TMDB a partir de los cuales una película «se conoce». */
export const MIN_VOTOS = 50;
/** Películas que debe tener una persona con biografía para indexarse. */
export const MIN_PELICULAS = 5;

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
/** Películas que el archivo trata por su cuenta: Cine abierto, colecciones, atlas, artículos, palmarés… */
export function curatedFilmIds(): Set<number> {
  if (!peliculas) {
    peliculas = new Set<number>();
    for (const d of [pdfilms, collections, movements, timeline, catalog, awards]) recoger(d, peliculas);
    for (const a of articles) {
      recoger(a.related ?? [], peliculas);
      if (a.cover?.tmdbId && (a.cover.kind ?? 'movie') === 'movie') peliculas.add(a.cover.tmdbId);
      if (a.gallery?.kind === 'movie') for (const it of a.gallery.items) peliculas.add(it.tmdbId);
    }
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

/** ¿Se ofrece la ficha de esta película a los buscadores? */
export function filmIndexable(m: { id: number; adult?: boolean; vote_count?: number; overview?: string }): boolean {
  if (isAdult(m)) return false;
  if (curatedFilmIds().has(m.id)) return true;
  return (m.vote_count ?? 0) >= MIN_VOTOS && !!m.overview?.trim();
}

/**
 * ¿Se ofrece la ficha de esta persona? En gallego, euskera y catalán nunca: la
 * biografía es la castellana o la inglesa (TMDB casi no tiene otras), así que
 * serían tres copias de la misma página.
 */
export function personIndexable(p: { id: number; adult?: boolean; biography?: string }, films: number, lang: Lang): boolean {
  if (lang === 'gl' || lang === 'eu' || lang === 'ca') return false;
  if (p.adult === true) return false;
  if (curatedPersonIds().has(p.id)) return true;
  return !!p.biography?.trim() && films >= MIN_PELICULAS;
}
