/**
 * Cliente de The Movie Database (TMDB) — SOLO SERVIDOR.
 * La clave se lee de process.env.TMDB_API_KEY (sin prefijo PUBLIC_), por lo que
 * nunca llega al navegador. El cliente solo se invoca desde rutas /api/* y libs
 * del servidor.
 */

import { posterSet } from './posters';
import { createMemo } from './memo';
import { registerCache } from './cache-registry';

const BASE = 'https://api.themoviedb.org/3';
export const TMDB_IMG = 'https://image.tmdb.org/t/p';

export type TmdbLang = 'es-ES' | 'en-US';
export function toTmdbLang(locale: string): TmdbLang {
  return locale === 'en' ? 'en-US' : 'es-ES';
}

function apiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error('TMDB_API_KEY no está configurada en el servidor.');
  return key;
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set('api_key', apiKey());
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`TMDB ${res.status} en ${path}`);
  return res.json() as Promise<T>;
}

export interface TmdbSearchResult {
  id: number;
  title: string;
  original_title: string;
  release_date?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  overview: string;
  vote_average: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
}

export async function searchMovies(query: string, locale: string) {
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>('/search/movie', {
    query,
    language: toTmdbLang(locale),
    include_adult: 'false',
    page: '1',
  });
  return data.results.slice(0, 20);
}

/**
 * Búsqueda para emparejar títulos de fuera (la importación de Letterboxd).
 * Va en inglés porque Letterboxd guarda el título inglés, y con el año como
 * filtro si se sabe. TMDB busca también en títulos alternativos y traducidos,
 * así que un título original o español también aparece.
 */
export async function searchMoviesForMatch(query: string, year?: number): Promise<TmdbSearchResult[]> {
  const params: Record<string, string> = { query, language: 'en-US', include_adult: 'false', page: '1' };
  if (year) params.year = String(year);
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>('/search/movie', params);
  return data.results.slice(0, 8);
}

/**
 * La película de TMDB que corresponde a un id de IMDb («tt0047478»), o null si
 * no es una película (una serie, un episodio). Para importar desde IMDb sin
 * adivinar por el título.
 */
export async function findByImdb(imdbId: string): Promise<TmdbSearchResult | null> {
  const data = await tmdbFetch<{ movie_results: TmdbSearchResult[] }>(`/find/${encodeURIComponent(imdbId)}`, {
    external_source: 'imdb_id',
    language: 'en-US',
  });
  return data.movie_results?.[0] ?? null;
}

export interface TmdbMovie {
  id: number;
  imdb_id: string | null;
  title: string;
  original_title: string;
  overview: string;
  tagline?: string;
  /**
   * Solo en gallego, euskera y catalán: true si la sinopsis está en ese
   * idioma; false si se ha quedado la del castellano por falta de traducción.
   */
  translated?: boolean;
  /**
   * Solo en films_cache: el idioma en que se pidió la ficha guardada y las
   * traducciones al gallego, euskera y catalán (título, sinopsis y lema). Con
   * las dos cosas, la ficha en castellano y en esos tres idiomas se pinta desde
   * la caché sin volver a pedir a TMDB (ver films.ts, sirveLaCache).
   */
  _lang?: TmdbLang;
  _tr?: TmdbTranslation[];
  release_date?: string;
  /** La saga a la que pertenece («Transformers», «El Padrino»), si TMDB la tiene. */
  belongs_to_collection?: { id: number; name: string; poster_path: string | null } | null;
  runtime: number | null;
  budget?: number;
  revenue?: number;
  original_language?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count?: number;
  /** Película para adultos (TMDB). Solo se guarda si es true: ver lib/indexable.ts. */
  adult?: boolean;
  genres: { id: number; name: string }[];
  production_countries: { iso_3166_1: string; name: string }[];
  production_companies?: { id: number; name: string }[];
  credits?: {
    crew: { id: number; job: string; name: string }[];
    cast: { id: number; name: string; character: string; profile_path: string | null }[];
  };
  keywords?: { keywords: { id: number; name: string }[] };
  recommendations?: { results: TmdbSearchResult[] };
  similar?: { results: TmdbSearchResult[] };
  videos?: { results: { key: string; site: string; type: string; name: string; official?: boolean }[] };
  /** Dónde ver, por región ISO. Llega con append_to_response; se poda antes de cachear. */
  'watch/providers'?: { results: Record<string, TmdbRegionProviders> };
}

/**
 * La ficha completa en el idioma base del que sale `locale` (inglés o
 * castellano; gallego, euskera y catalán salen del castellano), sin traducir.
 */
export function getMovieBase(id: number, locale: string) {
  return tmdbFetch<TmdbMovie>(`/movie/${id}`, {
    language: toTmdbLang(locale),
    // 'watch/providers' viene EN ESTA MISMA petición (append_to_response): el
    // "dónde ver" no cuesta ni una llamada extra ni tiene cuota propia.
    append_to_response: 'credits,keywords,recommendations,similar,videos,watch/providers',
  });
}

/** Traducciones al gallego, euskera y catalán, lo justo para localizeMovie: se guardan en films_cache. */
export function nativeTranslations(translations: TmdbTranslation[]): TmdbTranslation[] {
  return translations
    .filter((t) => t.iso_639_1 === 'gl' || t.iso_639_1 === 'eu' || t.iso_639_1 === 'ca')
    .map((t) => ({
      iso_639_1: t.iso_639_1,
      iso_3166_1: t.iso_3166_1,
      data: { title: t.data?.title || undefined, overview: t.data?.overview || undefined, tagline: t.data?.tagline || undefined },
    }));
}

export async function getMovie(id: number, locale: string) {
  const base = getMovieBase(id, locale);
  const lang = nativeLang(locale);
  if (!lang) return base;
  // Gallego, euskera y catalán: la ficha completa se pide en castellano (es la
  // que trae reparto, similares y demás en un idioma legible) y encima se pone
  // lo que TMDB tenga traducido. Antes se servía todo en castellano con la
  // etiqueta de otro idioma.
  const [movie, translations] = await Promise.all([base, getTranslations(id).catch(() => [])]);
  return localizeMovie(movie, translations, lang);
}

/* ------------------------------------------------------------------ *
 * Traducciones (gallego, euskera, catalán).
 * ------------------------------------------------------------------ */

export type NativeLang = 'gl' | 'eu' | 'ca';
export function nativeLang(locale: string): NativeLang | null {
  return locale === 'gl' || locale === 'eu' || locale === 'ca' ? locale : null;
}

export interface TmdbTranslation {
  iso_639_1: string;
  iso_3166_1: string;
  data?: { title?: string; overview?: string; tagline?: string };
}

// Una sola petición por película sirve a los tres idiomas, y las traducciones
// cambian poco: un día en memoria.
const TRANSLATIONS_TTL_MS = 24 * 60 * 60 * 1000;
const translationsMemo = createMemo<TmdbTranslation[]>(TRANSLATIONS_TTL_MS, 500);
registerCache({
  id: 'tmdb-translations',
  label: 'Traducciones de fichas (gl/eu/ca)',
  ttlMs: TRANSLATIONS_TTL_MS,
  maxKeys: 500,
  size: () => translationsMemo.size,
  clear: () => translationsMemo.clear(),
});

// Para es y en solo se consultan los títulos. Importan todas las regiones,
// incluso las que traen el título vacío (titlesFrom usa entonces el original).
export function slimTranslations(rows: TmdbTranslation[]): TmdbTranslation[] {
  const titles = rows
    .filter((t) => t.iso_639_1 === 'es' || t.iso_639_1 === 'en')
    .map(({ iso_639_1, iso_3166_1, data }) => ({ iso_639_1, iso_3166_1, data: { title: data?.title } }));
  return [...titles, ...nativeTranslations(rows)];
}

export function getTranslations(id: number): Promise<TmdbTranslation[]> {
  return translationsMemo.get(String(id), async () => {
    const data = await tmdbFetch<{ translations?: TmdbTranslation[] }>(`/movie/${id}/translations`);
    return slimTranslations(data.translations ?? []);
  });
}

/**
 * Pone encima de la ficha en castellano el título, la sinopsis y el lema en el
 * idioma pedido, campo a campo: lo que no esté traducido se queda en
 * castellano. Pura (tiene tests).
 */
export function localizeMovie(movie: TmdbMovie, translations: TmdbTranslation[], lang: NativeLang): TmdbMovie {
  const tr = translations.find((t) => t.iso_639_1 === lang)?.data ?? {};
  const pick = (v?: string) => (v && v.trim() ? v.trim() : undefined);
  const overview = pick(tr.overview);
  return {
    ...movie,
    title: pick(tr.title) ?? movie.title,
    overview: overview ?? movie.overview,
    tagline: pick(tr.tagline) ?? movie.tagline,
    translated: !!overview,
  };
}

/** Clave de YouTube del mejor tráiler (oficial > tráiler > teaser), o null. */
export function trailerKey(movie: TmdbMovie): string | null {
  const vids = (movie.videos?.results ?? []).filter((v) => v.site === 'YouTube');
  if (vids.length === 0) return null;
  const score = (v: { type: string; official?: boolean }) =>
    (v.type === 'Trailer' ? 2 : v.type === 'Teaser' ? 1 : 0) + (v.official ? 1 : 0);
  return vids.slice().sort((a, b) => score(b) - score(a))[0]?.key ?? null;
}

/* ------------------------------------------------------------------ *
 * Poda de la ficha antes de guardarla en films_cache.
 * ------------------------------------------------------------------ */

/**
 * Trabajos del equipo técnico que se conservan en la caché. La web enseña el
 * director; el resto son los que tendría sentido enseñar algún día (guion,
 * música, fotografía, montaje, producción) y son una docena de entradas. El
 * resto del `crew` de TMDB —cientos de entradas en una superproducción, con
 * departamento, ids de crédito y demás— es lo que más pesa de toda la ficha.
 */
const CREW_JOBS: ReadonlySet<string> = new Set([
  'Director',
  'Writer',
  'Screenplay',
  'Story',
  'Novel',
  'Producer',
  'Original Music Composer',
  'Director of Photography',
  'Editor',
]);
/** La ficha enseña 8 actores; se guardan 10 por si se amplía. */
const CAST_MAX = 10;
/** Similares y recomendaciones: la ficha pinta 12 en total, se guardan 12 de cada. */
const SIMILAR_MAX = 12;
/** Vídeos: solo YouTube y solo tráileres/teasers, que es lo que mira trailerKey. */
const VIDEOS_MAX = 4;

const brief = (r: TmdbSearchResult): TmdbSearchResult => ({
  id: r.id,
  title: r.title,
  original_title: r.original_title,
  release_date: r.release_date,
  poster_path: r.poster_path ?? null,
  backdrop_path: r.backdrop_path ?? null,
  // La sinopsis de una película similar no se enseña en ningún sitio y son
  // 300 bytes por entrada: fuera.
  overview: '',
  vote_average: r.vote_average,
  vote_count: r.vote_count,
  genre_ids: r.genre_ids,
});

/**
 * Devuelve una copia de la ficha con SOLO lo que la web lee.
 *
 * TMDB devuelve mucho más de lo que el tipo TmdbMovie declara: cada actor trae
 * quince campos, cada similar trae su sinopsis, el equipo técnico son cientos
 * de personas. Nada de eso se enseña, pero hasta ahora se guardaba entero en
 * films_cache (26 kB de media por película, 200 kB en las gordas). Con esto se
 * queda en unos pocos kB y la tabla deja de crecer a ese ritmo.
 *
 * No se pierde nada que se use: los tests de tmdb comprueban que director(),
 * trailerKey() y los campos de la ficha dan lo mismo antes y después. Es pura
 * —no toca el objeto de entrada— e idempotente, así que se puede pasar dos
 * veces sin efecto.
 */
export function slimMovie(m: TmdbMovie): TmdbMovie {
  const out: TmdbMovie = {
    id: m.id,
    imdb_id: m.imdb_id ?? null,
    title: m.title,
    original_title: m.original_title,
    overview: m.overview,
    release_date: m.release_date,
    runtime: m.runtime ?? null,
    poster_path: m.poster_path ?? null,
    backdrop_path: m.backdrop_path ?? null,
    vote_average: m.vote_average,
    genres: (m.genres ?? []).map((g) => ({ id: g.id, name: g.name })),
    production_countries: (m.production_countries ?? []).map((c) => ({ iso_3166_1: c.iso_3166_1, name: c.name })),
  };
  // Opcionales: solo se escriben si vienen, para no rellenar la caché de nulos.
  if (m.tagline) out.tagline = m.tagline;
  if (m._lang) out._lang = m._lang;
  if (m._tr) out._tr = m._tr;
  if (m.budget) out.budget = m.budget;
  if (m.revenue) out.revenue = m.revenue;
  if (m.original_language) out.original_language = m.original_language;
  if (m.vote_count != null) out.vote_count = m.vote_count;
  if (m.adult === true) out.adult = true;
  if (m.production_companies) out.production_companies = m.production_companies.map((c) => ({ id: c.id, name: c.name }));
  if (m.credits) {
    out.credits = {
      cast: (m.credits.cast ?? []).slice(0, CAST_MAX).map((c) => ({
        id: c.id, name: c.name, character: c.character, profile_path: c.profile_path ?? null,
      })),
      crew: (m.credits.crew ?? []).filter((c) => CREW_JOBS.has(c.job)).map((c) => ({ id: c.id, job: c.job, name: c.name })),
    };
  }
  if (m.belongs_to_collection) {
    const c = m.belongs_to_collection;
    out.belongs_to_collection = { id: c.id, name: c.name, poster_path: c.poster_path ?? null };
  }
  if (m.keywords?.keywords) out.keywords = { keywords: m.keywords.keywords.map((k) => ({ id: k.id, name: k.name })) };
  if (m.recommendations) out.recommendations = { results: (m.recommendations.results ?? []).slice(0, SIMILAR_MAX).map(brief) };
  if (m.similar) out.similar = { results: (m.similar.results ?? []).slice(0, SIMILAR_MAX).map(brief) };
  if (m.videos) {
    const score = (v: { type: string; official?: boolean }) =>
      (v.type === 'Trailer' ? 2 : v.type === 'Teaser' ? 1 : 0) + (v.official ? 1 : 0);
    out.videos = {
      results: (m.videos.results ?? [])
        .filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'))
        .sort((a, b) => score(b) - score(a))
        .slice(0, VIDEOS_MAX)
        .map((v) => ({ key: v.key, site: v.site, type: v.type, name: v.name, ...(v.official != null ? { official: v.official } : {}) })),
    };
  }
  return out;
}

export interface TmdbTrending extends TmdbSearchResult {
  backdrop_path: string | null;
}

export async function trendingDay(locale: string) {
  const data = await tmdbFetch<{ results: TmdbTrending[] }>('/trending/movie/day', {
    language: toTmdbLang(locale),
  });
  return data.results;
}

export async function discoverByGenres(
  genreIds: number[],
  locale: string,
  sort: 'vote_average.desc' | 'popularity.desc' = 'vote_average.desc',
  page = 1,
) {
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>('/discover/movie', {
    language: toTmdbLang(locale),
    // OR entre géneros ('|'): basta con que coincida uno, para un pool amplio.
    with_genres: genreIds.join('|'),
    sort_by: sort,
    'vote_count.gte': sort === 'popularity.desc' ? '100' : '300',
    include_adult: 'false',
    page: String(page),
  });
  return data.results;
}

export interface TmdbPersonHit {
  id: number;
  name: string;
  known_for_department: string | null;
  profile_path: string | null;
  popularity: number;
  /** Títulos por los que TMDB lo conoce; sirven para que el usuario distinga homónimos. */
  known_for: string[];
  /** Votos de la más vista de esas películas: si es alguien conocido o un homónimo. */
  known_for_votes: number;
}

/**
 * Busca personas. Se devuelven primero quienes se dedican a dirigir y, a igual
 * departamento, por popularidad: «Ozu» a secas daba tres actrices antes que a
 * Yasujirō, y «Tarkovski» al poeta Arseni antes que a Andréi.
 */
/**
 * Personas por nombre. `primeroDireccion`: para elegir directores favoritos,
 * la dirección va delante; en el buscador general, el orden de TMDB por
 * popularidad (si no, «Tom» daba antes a un director olvidado que a Tom Hanks).
 */
export async function searchPeople(query: string, locale: string, limit = 8, primeroDireccion = true): Promise<TmdbPersonHit[]> {
  const data = await tmdbFetch<{
    results: {
      id: number;
      name: string;
      known_for_department?: string | null;
      profile_path?: string | null;
      popularity?: number;
      known_for?: { title?: string; name?: string; vote_count?: number }[];
    }[];
  }>('/search/person', { query, language: toTmdbLang(locale), include_adult: 'false', page: '1' });
  const rank = (d: string | null | undefined) => (!primeroDireccion ? 0 : d === 'Directing' ? 2 : d === 'Writing' ? 1 : 0);
  return data.results
    .map((p) => ({
      id: p.id,
      name: p.name,
      known_for_department: p.known_for_department ?? null,
      profile_path: p.profile_path ?? null,
      popularity: p.popularity ?? 0,
      known_for: (p.known_for ?? []).map((k) => k.title ?? k.name ?? '').filter(Boolean).slice(0, 3),
      known_for_votes: Math.max(0, ...(p.known_for ?? []).map((k) => k.vote_count ?? 0)),
    }))
    .sort((a, b) => rank(b.known_for_department) - rank(a.known_for_department) || b.popularity - a.popularity)
    .slice(0, limit);
}

/** El director más probable para un nombre escrito a mano, o null. */
export async function findDirector(name: string, locale: string): Promise<{ id: number; name: string } | null> {
  const hits = await searchPeople(name, locale, 5);
  const d = hits.find((h) => h.known_for_department === 'Directing') ?? hits[0];
  return d ? { id: d.id, name: d.name } : null;
}

/* ------------------------------------------------------------------ *
 * Series (solo lo básico: nombre e imágenes, para artículos).
 * ------------------------------------------------------------------ */

export interface TmdbTvBasics {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
}

const TV_MEMO_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const tvMemo = createMemo<TmdbTvBasics>(TV_MEMO_TTL_MS, 200);
registerCache({ id: 'tv', label: 'Series (básico)', ttlMs: TV_MEMO_TTL_MS, maxKeys: 200, size: () => tvMemo.size, clear: () => tvMemo.clear() });

/** Ficha mínima de una serie. Se cachea una semana: un cartel no cambia. */
export function getTv(id: number, locale: string): Promise<TmdbTvBasics> {
  return tvMemo.get(`${locale}:${id}`, async () => {
    const t = await tmdbFetch<TmdbTvBasics>(`/tv/${id}`, { language: toTmdbLang(locale) });
    return { id: t.id, name: t.name, poster_path: t.poster_path ?? null, backdrop_path: t.backdrop_path ?? null, first_air_date: t.first_air_date };
  });
}

/** Populares (arranque en frío / relleno hasta el mínimo de recomendaciones). */
export async function popularMovies(locale: string, page = 1) {
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>('/movie/popular', {
    language: toTmdbLang(locale),
    page: String(page),
  });
  return data.results;
}

/**
 * Estrenos en cines de un país entre dos fechas (cartelera, lib/releases.ts).
 * Con `region`, TMDB filtra por la fecha de estreno EN ESE PAÍS (tipos 2 y 3:
 * estreno limitado y en cines) y devuelve esa fecha en release_date.
 */
export async function regionReleases(
  region: string,
  from: string,
  to: string,
  locale: string,
  pages = 1,
): Promise<TmdbSearchResult[]> {
  const out: TmdbSearchResult[] = [];
  for (let page = 1; page <= pages; page++) {
    const data = await tmdbFetch<{ results: TmdbSearchResult[]; total_pages: number }>('/discover/movie', {
      language: toTmdbLang(locale),
      region,
      with_release_type: '2|3',
      'release_date.gte': from,
      'release_date.lte': to,
      sort_by: 'popularity.desc',
      include_adult: 'false',
      page: String(page),
    });
    out.push(...data.results);
    if (page >= data.total_pages) break;
  }
  return out;
}

/**
 * Estrenos en cines de todo el mundo entre dos fechas (fecha de estreno
 * principal). Para «¿Qué echaban el día que…?» cuando TMDB no tiene las fechas
 * de España de esa época, que pasa a menudo con lo anterior a los ochenta.
 */
export async function worldReleases(from: string, to: string, locale: string): Promise<TmdbSearchResult[]> {
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>('/discover/movie', {
    language: toTmdbLang(locale),
    'primary_release_date.gte': from,
    'primary_release_date.lte': to,
    sort_by: 'vote_count.desc',
    include_adult: 'false',
    page: '1',
  });
  return data.results;
}

export function director(movie: TmdbMovie): string | null {
  return movie.credits?.crew.find((c) => c.job === 'Director')?.name ?? null;
}

/** Director con su id de TMDB (para enlazar a su ficha de persona), o null. */
export function directorPerson(movie: TmdbMovie): { id: number; name: string } | null {
  const d = movie.credits?.crew.find((c) => c.job === 'Director');
  return d ? { id: d.id, name: d.name } : null;
}

export interface TmdbPersonCredit {
  id: number;
  title?: string;
  original_title?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  overview?: string;
  character?: string;
  job?: string;
  department?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  popularity?: number;
  /** Puesto en el reparto (0 = protagonista). Solo en los créditos de actor. */
  order?: number;
}

export interface TmdbPerson {
  id: number;
  name: string;
  /** El nombre en su escritura original, si `name` se ha pasado a latino (lib/personnames.ts). */
  original_name?: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  known_for_department: string | null;
  /** Actor o actriz de cine para adultos (TMDB): ver lib/indexable.ts. */
  adult?: boolean;
  movie_credits: { cast: TmdbPersonCredit[]; crew: TmdbPersonCredit[] };
}

/**
 * Persona (director, intérprete…) con su filmografía. Si la biografía no existe
 * en el idioma pedido, recurre a la inglesa para no dejar la ficha vacía.
 */
export async function getPerson(id: number, locale: string): Promise<TmdbPerson> {
  const person = await tmdbFetch<TmdbPerson>(`/person/${id}`, {
    language: toTmdbLang(locale),
    append_to_response: 'movie_credits',
  });
  if (!person.biography && toTmdbLang(locale) !== 'en-US') {
    try {
      const en = await tmdbFetch<{ biography: string }>(`/person/${id}`, { language: 'en-US' });
      if (en.biography) person.biography = en.biography;
    } catch {
      /* sin biografía */
    }
  }
  return person;
}

/**
 * Lo necesario para dar con el nombre latino de alguien (lib/personnames.ts):
 * sus alias y su elemento de Wikidata, en una sola petición.
 */
export async function getPersonNaming(id: number): Promise<{ name: string; aliases: string[]; wikidataId: string | null }> {
  const p = await tmdbFetch<{ name: string; also_known_as?: string[]; external_ids?: { wikidata_id?: string | null } }>(
    `/person/${id}`,
    { append_to_response: 'external_ids' },
  );
  return { name: p.name, aliases: p.also_known_as ?? [], wikidataId: p.external_ids?.wikidata_id ?? null };
}

/* ------------------------------------------------------------------ *
 * Sagas (colecciones de TMDB).
 * ------------------------------------------------------------------ */

export interface SagaPart {
  id: number;
  title: string;
  release_date?: string;
  poster_path: string | null;
}

export interface Saga {
  id: number;
  name: string;
  parts: SagaPart[];
}

// Una saga cambia muy poco (una entrega nueva cada pocos años) y la piden todas
// sus películas: un día en memoria por saga e idioma.
const SAGA_TTL_MS = 24 * 60 * 60 * 1000;
const sagaMemo = createMemo<Saga>(SAGA_TTL_MS, 300);
registerCache({
  id: 'tmdb-sagas',
  label: 'Sagas de películas',
  ttlMs: SAGA_TTL_MS,
  maxKeys: 300,
  size: () => sagaMemo.size,
  clear: () => sagaMemo.clear(),
});

/** Las películas de una saga, por orden de estreno (las sin fecha, al final). */
export function sortSagaParts(parts: SagaPart[]): SagaPart[] {
  return [...parts].sort((a, b) => {
    if (!a.release_date) return b.release_date ? 1 : 0;
    if (!b.release_date) return -1;
    return a.release_date.localeCompare(b.release_date);
  });
}

/**
 * El nombre de la saga sin la coletilla de TMDB: «Transformers - Colección»,
 * «The Godfather Collection» → «Transformers», «The Godfather».
 */
export function sagaName(name: string): string {
  return name
    .replace(/\s*[-–:]?\s*\(?(colección|collection|col·lecció|coleccion|saga)\)?\s*$/i, '')
    .replace(/^(colección|col·lecció)\s+(de\s+)?/i, '')
    .trim() || name;
}

/**
 * El título de una entrega sin el nombre de la saga delante, para que quepa
 * bajo un cartel pequeño: «Transformers: La venganza de los caídos» → «La
 * venganza de los caídos». La primera entrega, que se llama como la saga, se
 * queda como está.
 */
export function partTitle(title: string, saga: string): string {
  const base = saga.toLowerCase();
  const t = title.trim();
  if (!base || t.toLowerCase() === base || !t.toLowerCase().startsWith(base)) return t;
  const rest = t.slice(base.length).replace(/^\s*[:\-–—.]?\s*/, '');
  return rest || t;
}

export function getSaga(id: number, locale: string): Promise<Saga> {
  const language = toTmdbLang(locale);
  return sagaMemo.get(`${id}:${language}`, async () => {
    const c = await tmdbFetch<{ id: number; name: string; parts?: SagaPart[] }>(`/collection/${id}`, { language });
    return {
      id: c.id,
      name: sagaName(c.name),
      parts: sortSagaParts(
        (c.parts ?? []).map((p) => ({ id: p.id, title: p.title, release_date: p.release_date || undefined, poster_path: p.poster_path ?? null })),
      ),
    };
  });
}

export type PosterSize = 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780';
export function posterUrl(path: string | null, size: PosterSize = 'w342') {
  return path ? `${TMDB_IMG}/${size}${path}` : null;
}

/**
 * srcset del cartel con todos los anchos (ver lib/posters.ts). Antes era un par
 * 1x/2x fijo por sitio, que ignora el `sizes` y se quedaba corto en móviles 3x
 * o en rejillas que pintan el cartel más grande de lo previsto.
 */
export function posterSrcset(path: string | null): string | null {
  return posterSet(posterUrl(path, 'w342')) ?? null;
}

export function backdropUrl(path: string | null, size: 'w300' | 'w780' | 'w1280' = 'w1280') {
  return path ? `${TMDB_IMG}/${size}${path}` : null;
}

/** Foto de perfil de una persona del reparto. */
export function profileUrl(path: string | null, size: 'w185' | 'h632' = 'w185') {
  return path ? `${TMDB_IMG}/${size}${path}` : null;
}

/**
 * srcset con descriptores de ancho para las fotos del reparto.
 *
 * TMDB solo da dos tamaños útiles de perfil: w185 y h632 (que, en 2:3, son 421
 * de ancho). Las fichas pintan esas fotos a 216 px en escritorio y a 170 en el
 * móvil, así que w185 se queda corto incluso sin pantalla retina: con los
 * descriptores de ancho el navegador elige solo, y con `sizes` sabe cuánto va a
 * ocupar antes de tener la maquetación.
 */
export function profileSrcset(path: string | null) {
  if (!path) return null;
  return `${TMDB_IMG}/w185${path} 185w, ${TMDB_IMG}/h632${path} 421w`;
}

/** Ordenaciones admitidas en Descubrir (subconjunto seguro de sort_by de TMDB). */
export const DISCOVER_SORTS = [
  'popularity.desc',
  'vote_average.desc',
  'vote_count.desc',
  'primary_release_date.desc',
  'primary_release_date.asc',
  'revenue.desc',
  'title.asc',
] as const;
export type DiscoverSort = (typeof DISCOVER_SORTS)[number];

export interface DiscoverParams {
  genres?: number[];
  genreMode?: 'and' | 'or'; // combinar géneros: AND (coma) por defecto, OR (barra)
  excludeGenres?: number[]; // without_genres
  decade?: number; // p. ej. 1980 → 1980-01-01..1989-12-31
  yearFrom?: number; // año de estreno mínimo (tiene prioridad sobre decade)
  yearTo?: number; // año de estreno máximo (tiene prioridad sobre decade)
  country?: string; // ISO 3166-1 (origen)
  originalLanguage?: string; // ISO 639-1 (idioma original)
  minRating?: number; // vote_average.gte (0-10)
  minVotes?: number; // vote_count.gte
  /** Suelo de votos propio. Un país pequeño (Palestina, Mongolia) no llega a 50 votos en casi nada. */
  voteFloor?: number;
  runtimeGte?: number; // duración mínima (minutos)
  runtimeLte?: number; // duración máxima (minutos)
  /** Filtro "dónde ver": ids de plataforma (TMDB/JustWatch). Exige watchRegion. */
  watchProviders?: number[];
  watchRegion?: string; // ISO 3166-1 de la región de disponibilidad
  /** Modalidades: sub | free | ads | rent | buy. Vacío = cualquiera. */
  watchTypes?: WatchType[];
  sort?: DiscoverSort;
  page?: number;
}

export interface DiscoverResult {
  results: TmdbSearchResult[];
  totalPages: number;
  /** Total real de coincidencias (TMDB solo sirve las 500 primeras páginas). */
  totalResults: number;
}

/** Nuestras modalidades → las que entiende with_watch_monetization_types. */
const MONETIZATION: Record<WatchType, string> = {
  sub: 'flatrate',
  free: 'free',
  ads: 'ads',
  rent: 'rent',
  buy: 'buy',
};

/** Explorador del catálogo de TMDB para la página Descubrir. */
export async function discoverMovies(opts: DiscoverParams, locale: string): Promise<DiscoverResult> {
  // Suelo de votos: evita que "mejor valoradas" devuelva 10/10 con un puñado de
  // votos. El usuario puede elevarlo (minVotes) pero no bajarlo de ese suelo.
  const voteFloor = opts.voteFloor ?? (opts.sort === 'vote_average.desc' ? 300 : 50);
  const params: Record<string, string> = {
    language: toTmdbLang(locale),
    sort_by: opts.sort ?? 'popularity.desc',
    include_adult: 'false',
    page: String(opts.page ?? 1),
    'vote_count.gte': String(Math.max(voteFloor, opts.minVotes ?? 0)),
  };
  // AND ('coma') = la película es de TODOS los géneros; OR ('|') = de cualquiera.
  if (opts.genres?.length) params.with_genres = opts.genres.join(opts.genreMode === 'or' ? '|' : ',');
  if (opts.excludeGenres?.length) params.without_genres = opts.excludeGenres.join('|');
  if (opts.country) params.with_origin_country = opts.country;
  if (opts.originalLanguage) params.with_original_language = opts.originalLanguage;
  if (opts.minRating != null) params['vote_average.gte'] = String(opts.minRating);
  if (opts.runtimeGte != null) params['with_runtime.gte'] = String(opts.runtimeGte);
  if (opts.runtimeLte != null) params['with_runtime.lte'] = String(opts.runtimeLte);

  // Años: el rango explícito manda; si no lo hay, se deriva de la década.
  const from = opts.yearFrom ?? (opts.decade ?? null);
  const to = opts.yearTo ?? (opts.decade != null ? opts.decade + 9 : null);
  if (from != null) params['primary_release_date.gte'] = `${from}-01-01`;
  if (to != null) params['primary_release_date.lte'] = `${to}-12-31`;

  // Dónde ver: TMDB exige la región junto a las plataformas; sin ella el filtro
  // se ignoraría en silencio y el usuario vería resultados que no puede ver.
  if (opts.watchRegion) {
    params.watch_region = opts.watchRegion;
    if (opts.watchProviders?.length) params.with_watch_providers = opts.watchProviders.join('|');
    if (opts.watchTypes?.length) {
      params.with_watch_monetization_types = opts.watchTypes.map((t) => MONETIZATION[t]).join('|');
    }
  }

  const data = await tmdbFetch<{ results: TmdbSearchResult[]; total_pages: number; total_results: number }>(
    '/discover/movie',
    params,
  );
  return {
    results: data.results,
    totalPages: Math.min(data.total_pages, 500),
    totalResults: data.total_results ?? data.results.length,
  };
}

/* ------------------------------------------------------------------ *
 * Dónde ver (proveedores de streaming).
 *
 * Los datos son de JustWatch y llegan DENTRO de la ficha (append_to_response),
 * así que no cuestan una petición aparte ni tienen cuota propia — al contrario
 * que Watchmode, cuyo plan gratuito (1000/mes, 2 llamadas por película y región)
 * se agotaba en unos cientos de fichas.
 *
 * Condición de uso de TMDB: hay que atribuir los datos a JustWatch y llevar al
 * usuario a su enlace (`link`), no montar un scraper propio. De ahí que se
 * conserve el `link` de cada región y se muestre la atribución en la ficha.
 * ------------------------------------------------------------------ */

/** Un proveedor tal y como lo devuelve TMDB dentro de una región. */
interface TmdbProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority?: number;
}

/** Bloque de una región: el enlace de JustWatch y los proveedores por modalidad. */
export interface TmdbRegionProviders {
  link?: string;
  flatrate?: TmdbProvider[];
  free?: TmdbProvider[];
  ads?: TmdbProvider[];
  rent?: TmdbProvider[];
  buy?: TmdbProvider[];
}

/** Modalidades de acceso, en el orden en que se muestran. */
export const WATCH_TYPES = ['sub', 'free', 'ads', 'rent', 'buy'] as const;
export type WatchType = (typeof WATCH_TYPES)[number];

/** Nombre TMDB de cada modalidad → el nuestro. */
const TYPE_MAP: Record<string, WatchType> = {
  flatrate: 'sub',
  free: 'free',
  ads: 'ads',
  rent: 'rent',
  buy: 'buy',
};

export interface WatchProvider {
  id: number;
  name: string;
  /** Ruta del logo en TMDB (sin dominio); se resuelve con providerLogoUrl(). */
  logo: string | null;
  type: WatchType;
}

export interface WatchAvailability {
  region: string;
  /** Página de JustWatch (vía TMDB) para esa película y región. */
  link: string | null;
  providers: WatchProvider[];
}

/** Logo de una plataforma. w92 basta para un icono; w154 para pantallas densas. */
export function providerLogoUrl(path: string | null, size: 'w45' | 'w92' | 'w154' = 'w92') {
  return path ? `${TMDB_IMG}/${size}${path}` : null;
}

/**
 * Solo el «dónde ver» de una película, todas las regiones: lo que piden cada
 * día los avisos de «ya está en tu plataforma». Mucho más ligero que la ficha
 * entera con su append_to_response.
 */
export async function getWatchProvidersRaw(id: number): Promise<Record<string, TmdbRegionProviders>> {
  const data = await tmdbFetch<{ results?: Record<string, TmdbRegionProviders> }>(`/movie/${id}/watch/providers`);
  return data.results ?? {};
}

/** Aplana el bloque de una región a nuestra lista, sin repetir plataforma+modalidad. */
export function flattenRegion(region: string, block: TmdbRegionProviders | undefined): WatchAvailability {
  const providers: WatchProvider[] = [];
  if (!block) return { region, link: null, providers };

  const seen = new Set<string>();
  for (const [tmdbKey, type] of Object.entries(TYPE_MAP)) {
    const list = block[tmdbKey as keyof TmdbRegionProviders] as TmdbProvider[] | undefined;
    if (!Array.isArray(list)) continue;
    // TMDB los devuelve por display_priority: cuanto menor, más relevante en el país.
    for (const p of [...list].sort((x, y) => (x.display_priority ?? 999) - (y.display_priority ?? 999))) {
      const key = `${p.provider_id}|${type}`;
      if (seen.has(key)) continue;
      seen.add(key);
      providers.push({ id: p.provider_id, name: p.provider_name, logo: p.logo_path, type });
    }
  }
  return { region, link: block.link ?? null, providers };
}

/**
 * Extrae el "dónde ver" de las regiones pedidas y DESCARTA el resto.
 *
 * El bloque en bruto pesa 45-90 kB por película (131 regiones): guardarlo entero
 * duplicaría la tabla films_cache. Podado a las regiones que ofrecemos son unos
 * pocos kB. Además muta el objeto para quitarle la clave gorda, de modo que lo
 * que se cachea después ya va limpio.
 */
export function extractWatchProviders(
  movie: TmdbMovie,
  regions: readonly string[],
): Record<string, WatchAvailability> {
  const raw = movie['watch/providers']?.results ?? {};
  const out: Record<string, WatchAvailability> = {};
  for (const region of regions) {
    const flat = flattenRegion(region, raw[region]);
    // Una región sin plataformas no ocupa sitio en la caché: se omite y al
    // leerla se interpreta como "sin resultados" (que es lo mismo).
    if (flat.providers.length > 0 || flat.link) out[region] = flat;
  }
  delete movie['watch/providers'];
  return out;
}

/** Catálogo de plataformas disponibles en una región (para el filtro de Descubrir). */
export interface ProviderOption {
  id: number;
  name: string;
  logo: string | null;
}

// El catálogo cambia muy rara vez y es igual para todos: se guarda un día en
// memoria por (región, idioma).
const providerCatalog = createMemo<ProviderOption[]>(24 * 60 * 60 * 1000, 60);

registerCache({
  id: 'tmdb-providers',
  label: 'Plataformas por región',
  ttlMs: 24 * 60 * 60 * 1000,
  maxKeys: 60,
  size: () => providerCatalog.size,
  clear: () => providerCatalog.clear(),
});

/**
 * Plataformas que operan en la región, ordenadas por relevancia local
 * (display_priorities) y recortadas a las `limit` primeras: el filtro no puede
 * ser una lista de 80 casillas.
 */
export async function getProviderOptions(
  region: string,
  locale: string,
  limit = 24,
): Promise<ProviderOption[]> {
  return providerCatalog
    .get(`${region}:${toTmdbLang(locale)}:${limit}`, async () => {
      const data = await tmdbFetch<{
        results: {
          provider_id: number;
          provider_name: string;
          logo_path: string | null;
          display_priorities?: Record<string, number>;
        }[];
      }>('/watch/providers/movie', { language: toTmdbLang(locale), watch_region: region });

      return (data.results ?? [])
        .map((p) => ({
          id: p.provider_id,
          name: p.provider_name,
          logo: p.logo_path,
          priority: p.display_priorities?.[region] ?? 9999,
        }))
        .sort((a, b) => a.priority - b.priority)
        .slice(0, limit)
        .map(({ id, name, logo }) => ({ id, name, logo }));
    })
    // Si TMDB falla, el filtro simplemente no ofrece plataformas: la página sigue.
    .catch(() => []);
}

export interface FilmPoster {
  file_path: string;
  iso_639_1: string | null;
  width: number;
  height: number;
}

const posterTTL = 6 * 3600_000;
const posterMemo = createMemo<FilmPoster[]>(posterTTL, 100);
registerCache({ id: 'film-posters', label: 'Carteles', ttlMs: posterTTL, maxKeys: 100,
  size: () => posterMemo.size, clear: () => posterMemo.clear() });

export function getFilmPosters(id: number) {
  return posterMemo.get(String(id), async () => {
    // Omitir language para conservar todos los idiomas y los carteles sin etiqueta.
    const { posters } = await tmdbFetch<{ posters: FilmPoster[] }>(`/movie/${id}/images`);
    return posters.map(({ file_path, iso_639_1, width, height }) => ({
      file_path, iso_639_1: iso_639_1 || null, width, height,
    }));
  });
}

interface FilmArchive {
  dates: { region: string; date: string; type: number }[];
  images: string[];
}
const archiveMemo = createMemo<FilmArchive>(posterTTL, 100);
registerCache({ id: 'film-archive', label: 'Estrenos e imágenes', ttlMs: posterTTL, maxKeys: 100,
  size: () => archiveMemo.size, clear: () => archiveMemo.clear() });

export function getFilmArchive(id: number) {
  return archiveMemo.get(String(id), async () => {
    const data = await tmdbFetch<{
      release_dates: { results: { iso_3166_1: string; release_dates: { release_date: string; type: number }[] }[] };
      images: { backdrops: { file_path: string }[] };
    }>(`/movie/${id}`, { append_to_response: 'release_dates,images' });
    // TMDB puede repetir una fecha para distintas certificaciones del mismo país.
    const unique = new Map<string, FilmArchive['dates'][number]>();
    for (const { iso_3166_1: region, release_dates } of data.release_dates.results) {
      if (!/^[A-Z]{2}$/.test(region)) continue;
      for (const { release_date, type } of release_dates) {
        const date = release_date?.slice(0, 10);
        if (!date || !Number.isFinite(Date.parse(date)) || ![1,2,3,4,5,6].includes(type)) continue;
        unique.set(`${date}-${region}-${type}`, { date, region, type });
      }
    }
    return {
      dates: [...unique.values()].sort((a,b) => a.date.localeCompare(b.date)),
      images: data.images.backdrops.map(b => b.file_path).filter(path => /^\/[\w-]+\.jpg$/i.test(path)),
    };
  });
}
