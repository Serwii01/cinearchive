/**
 * Capa de acceso a personas (SOLO SERVIDOR): envuelve getPerson de TMDB con una
 * caché en memoria por (idioma, id), igual que recs.ts/stats.ts. No expone claves.
 */
import { getPerson, posterUrl, toTmdbLang, type TmdbPerson, type TmdbPersonCredit } from './tmdb';
import { registerCache } from './cache-registry';
import { latinNames } from './personnames';

const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días
const MAX = 500;
const cache = new Map<string, { at: number; data: TmdbPerson }>();
/** Peticiones en marcha: dos visitas a la vez a la misma persona hacen una sola a TMDB. */
const enCurso = new Map<string, Promise<TmdbPerson>>();

registerCache({
  id: 'people',
  label: 'Fichas de persona',
  ttlMs: TTL_MS,
  maxKeys: MAX,
  size: () => cache.size,
  clear: () => cache.clear(),
});

export async function getPersonCached(id: number, locale: string): Promise<TmdbPerson> {
  // La clave es el idioma que se pide a TMDB, no el de la web: castellano,
  // gallego, euskera y catalán piden lo mismo (es-ES), y con la clave por idioma
  // de la web un rastreador que abría a alguien en los cinco idiomas provocaba
  // cinco peticiones idénticas, con toda su filmografía (cientos de créditos).
  const key = `${toTmdbLang(locale)}:${id}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;
  let pendiente = enCurso.get(key);
  if (!pendiente) {
    pendiente = cargaPersona(id, locale, key).finally(() => enCurso.delete(key));
    enCurso.set(key, pendiente);
  }
  return pendiente;
}

// Una persona puede tener cientos de créditos. Solo las recomendaciones por
// director utilizan la sinopsis, el fondo y los géneros de cada película.
export function slimPerson(person: TmdbPerson): TmdbPerson {
  const { cast, crew } = person.movie_credits;
  function credito(c: TmdbPersonCredit): TmdbPersonCredit {
    return {
      id: c.id,
      title: c.title,
      poster_path: c.poster_path,
      release_date: c.release_date,
      vote_count: c.vote_count,
      vote_average: c.vote_average,
      character: c.character,
      order: c.order,
      job: c.job,
      department: c.department,
    };
  }
  return {
    ...person,
    movie_credits: {
      cast: cast.map(credito),
      crew: crew.map((c) => c.job === 'Director' ? c : credito(c)),
    },
  };
}

async function cargaPersona(id: number, locale: string, key: string): Promise<TmdbPerson> {
  const data = slimPerson(await getPerson(id, locale));
  // «芥川龍之介» → Ryunosuke Akutagawa, con el original debajo del título.
  const latin = (await latinNames([data], 1)).get(id);
  if (latin) {
    data.original_name = data.name;
    data.name = latin;
  }
  if (cache.size >= MAX) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: Date.now(), data });
  return data;
}

export interface FilmographyEntry {
  id: number;
  title: string;
  year: string;
  poster: string | null;
  role: string; // personaje o cargo
  /** Fecha de estreno (AAAA-MM-DD) o '' si no la hay: para ordenar. */
  date: string;
  /** Votos en TMDB: lo que mejor dice si una película es conocida. */
  votes: number;
  /** Nota media en TMDB (0 si tiene pocos votos y no es fiable). */
  rating: number;
}

function toEntry(c: TmdbPersonCredit, role: string): FilmographyEntry {
  const votes = c.vote_count ?? 0;
  return {
    id: c.id,
    title: c.title ?? '',
    year: c.release_date ? c.release_date.slice(0, 4) : '',
    poster: posterUrl(c.poster_path, 'w185'),
    role,
    date: c.release_date ?? '',
    votes,
    rating: votes >= 20 ? Math.round((c.vote_average ?? 0) * 10) / 10 : 0,
  };
}

/**
 * Sin duplicados (una película con varios cargos sale una vez, con todos) ni
 * entradas sin título, y de la más conocida a la menos. Ya no se corta en 30:
 * la ficha pinta toda la filmografía por páginas y se puede reordenar.
 */
export function clean(entries: FilmographyEntry[]): FilmographyEntry[] {
  const porId = new Map<number, FilmographyEntry>();
  for (const e of entries) {
    if (!e.title) continue;
    const ya = porId.get(e.id);
    if (!ya) porId.set(e.id, { ...e });
    else if (e.role && !ya.role.split(' · ').includes(e.role)) ya.role = ya.role ? `${ya.role} · ${e.role}` : e.role;
  }
  return [...porId.values()].sort((a, b) => b.votes - a.votes || b.date.localeCompare(a.date));
}

/** Películas dirigidas por la persona (job = Director). */
export function directedFilms(person: TmdbPerson): FilmographyEntry[] {
  return clean(
    person.movie_credits.crew
      .filter((c) => c.job === 'Director')
      .map((c) => toEntry(c, 'Director')),
  );
}

/** Guion (departamento Writing), con el cargo concreto. */
export function writingFilms(person: TmdbPerson): FilmographyEntry[] {
  return clean(person.movie_credits.crew.filter((c) => c.department === 'Writing').map((c) => toEntry(c, c.job ?? '')));
}

/** Producción (departamento Production), con el cargo concreto. */
export function productionFilms(person: TmdbPerson): FilmographyEntry[] {
  return clean(person.movie_credits.crew.filter((c) => c.department === 'Production').map((c) => toEntry(c, c.job ?? '')));
}

/** El resto del equipo (fotografía, montaje, música…), con el cargo. */
export function otherCrewFilms(person: TmdbPerson): FilmographyEntry[] {
  return clean(
    person.movie_credits.crew
      .filter((c) => c.job !== 'Director' && c.department !== 'Writing' && c.department !== 'Production')
      .map((c) => toEntry(c, c.job ?? '')),
  );
}

/** Películas en las que ha actuado (orden por relevancia y año). */
export function actedFilms(person: TmdbPerson): FilmographyEntry[] {
  return clean(person.movie_credits.cast.map((c) => toEntry(c, c.character ?? '')));
}
