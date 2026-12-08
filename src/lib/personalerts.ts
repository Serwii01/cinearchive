/**
 * Avisos de personas seguidas — la parte pura (tests/personalerts.test.ts). La
 * tarea que pregunta a TMDB y escribe los avisos está en personjob.ts.
 *
 * Dos avisos:
 *  - 'new': una película que no estaba en su filmografía la última vez. Solo si
 *    es reciente o está por estrenar: TMDB también añade de vez en cuando
 *    títulos viejos que alguien acaba de dar de alta, y eso no es «su película
 *    nueva».
 *  - 'open': una película suya que acaba de entrar en Cine abierto (se ve
 *    entera y gratis en la web).
 *
 * Sin foto anterior no hay avisos: lo que ya tenía cuando empezaste a seguirla
 * es lo que dice su ficha.
 */
import type { TmdbPerson } from './tmdb';

export interface PersonFilm {
  id: number;
  /** Fecha de estreno AAAA-MM-DD. */
  date: string;
}

/** Hasta cuántos días atrás una película recién aparecida cuenta como «nueva». */
export const DIAS_NUEVA = 365;

const restaDias = (iso: string, n: number): string => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
};

/** Cargos de guion que son escribir la película (no la novela o el cómic de partida). */
const GUION = new Set(['Screenplay', 'Writer', 'Story', 'Original Story', 'Co-Writer', 'Dialogue']);
/** Papeles que no son interpretar: salir de sí mismo en un documental o en imágenes de archivo. */
const NO_PAPEL = /(^|[\s(])(self|himself|herself|themselves|archive footage)([\s)-]|$)/i;

/**
 * Las películas que cuentan para seguir a alguien: las que dirige, escribe o
 * interpreta. Fuera, a propósito (probado con Tarantino el 9-12-2026, que daba
 * diez «novedades» y ninguna lo era):
 *  - producción y el resto del equipo: no es «su película»;
 *  - los documentales en los que sale como él mismo o sin personaje;
 *  - los créditos de guion por la obra de partida («Characters», «Comic Book»);
 *  - lo que aún no tiene fecha: TMDB está lleno de proyectos anunciados que no
 *    se hacen. Como no entra en la foto, cuando le ponen fecha avisa entonces.
 */
export function peliculasDe(person: Pick<TmdbPerson, 'movie_credits'>): PersonFilm[] {
  const por = new Map<number, string>();
  const add = (id: number, date?: string | null) => {
    if (date && !por.has(id)) por.set(id, date);
  };
  for (const c of person.movie_credits.cast) if (c.character && !NO_PAPEL.test(c.character)) add(c.id, c.release_date);
  for (const c of person.movie_credits.crew) if (c.job === 'Director' || (c.department === 'Writing' && GUION.has(c.job ?? ''))) add(c.id, c.release_date);
  return [...por].map(([id, date]) => ({ id, date }));
}

export interface NovedadesPersona {
  nuevas: number[];
  abiertasNuevas: number[];
  /** La foto que se guarda. */
  filmIds: number[];
  openIds: number[];
}

export function novedadesPersona(
  prev: { filmIds: readonly number[]; openIds: readonly number[] } | null,
  films: PersonFilm[],
  abiertas: ReadonlySet<number>,
  hoy: string,
): NovedadesPersona {
  const filmIds = films.map((f) => f.id);
  const openIds = filmIds.filter((id) => abiertas.has(id));
  if (!prev) return { nuevas: [], abiertasNuevas: [], filmIds, openIds };
  const antes = new Set(prev.filmIds);
  const abiertasAntes = new Set(prev.openIds);
  const desde = restaDias(hoy, DIAS_NUEVA);
  return {
    nuevas: films.filter((f) => !antes.has(f.id) && f.date >= desde).map((f) => f.id),
    abiertasNuevas: openIds.filter((id) => !abiertasAntes.has(id)),
    filmIds,
    openIds,
  };
}
