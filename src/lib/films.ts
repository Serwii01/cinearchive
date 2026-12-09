/**
 * Capa de acceso a películas (SOLO SERVIDOR): combina TMDB + OMDb y cachea el
 * resultado en films_cache. OMDb tiene un límite diario bajo, así que su respuesta
 * se reutiliza desde cache durante OMDB_TTL.
 */
import { desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { db } from '../db/client';
import { filmsCache } from '../db/schema';
import {
  getMovie,
  getMovieBase,
  getTranslations,
  nativeLang,
  nativeTranslations,
  localizeMovie,
  toTmdbLang,
  director,
  posterUrl, posterSrcset,
  extractWatchProviders,
  slimMovie,
  type TmdbMovie,
  type WatchAvailability,
} from './tmdb';
import { getOmdbByImdbId, OMDB_SIN_DATOS, type OmdbData } from './omdb';
import { getFilmLocations, esFormatoActual, type FilmLocations } from './wikidata';
import { createMemo } from './memo';
import { registerCache } from './cache-registry';
import { WATCH_REGIONS } from '../data/countries';
import { titlesFrom, type Titles } from './titles';
import { latinizeMovie, latinNames } from './personnames';
import type { Lang } from '../i18n/ui';

const OMDB_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 días
const WIKIDATA_TTL_MS = 60 * 24 * 60 * 60 * 1000; // 60 días (cambia rara vez)

export interface FilmDetail {
  tmdb: TmdbMovie;
  omdb: OmdbData | null;
  /** Dónde ver, por región ISO. Viene de TMDB/JustWatch, sin coste de cuota. */
  providers: Record<string, WatchAvailability>;
  locations: FilmLocations | null;
  /** Hay que pedir las localizaciones a Wikidata (faltan o caducaron): lo hace el navegador. */
  locationsPending: boolean;
  /** Hay que pedir las notas a OMDb (faltan o caducaron): lo hace el navegador. */
  omdbPending: boolean;
  /** El título en cada idioma (de él sale el slug de la ficha en ese idioma). */
  titles: Titles | null;
}

// La ficha es idéntica para todos los visitantes: durante unos minutos se
// reutiliza el resultado en memoria en lugar de repetir consulta a BD + TMDB +
// upsert en cada visita (una peli popular, o un bot rastreando el catálogo, lo
// repetirían cientos de veces). Las capas de abajo (OMDb y Wikidata)
// mantienen sus TTL largos en films_cache; esto solo evita el trabajo repetido
// a corto plazo.
const FILM_MEMO_TTL_MS = 10 * 60 * 1000; // 10 min
const filmMemo = createMemo<FilmDetail>(FILM_MEMO_TTL_MS, 300);

registerCache({
  id: 'films',
  label: 'Fichas de película',
  ttlMs: FILM_MEMO_TTL_MS,
  maxKeys: 300,
  size: () => filmMemo.size,
  clear: () => filmMemo.clear(),
});

export function getFilm(tmdbId: number, locale: string): Promise<FilmDetail> {
  return filmMemo.get(`${tmdbId}:${locale}`, () => loadFilm(tmdbId, locale));
}

async function loadFilm(tmdbId: number, locale: string): Promise<FilmDetail> {
  const [cached] = await db
    .select()
    .from(filmsCache)
    .where(eq(filmsCache.tmdbId, tmdbId))
    .limit(1);

  const native = nativeLang(locale);

  // Lo que no depende de dónde salga la ficha (caché o TMDB).
  const resto = (tmdb: TmdbMovie, providers: Record<string, WatchAvailability>, titles: Titles | null): FilmDetail => {
    // OMDb (notas de IMDb, RT y Metacritic, premios y taquilla) tampoco se pide
    // aquí, por lo mismo que Wikidata: da 1.000 consultas al día y los robots las
    // gastaban abriendo fichas sueltas. Se lee lo guardado y, si falta o caducó,
    // lo pide el navegador (getOmdbFresh, por /api/films/[id]/notes).
    const omdb = (cached?.omdb as OmdbData | null) ?? null;
    // Wikidata (localizaciones) ya NO se pide aquí: lo pide el navegador cuando el
    // visitante llega a esa parte de la ficha (getFilmLocationsFresh, por
    // /api/films/[id]/locations). Los rastreadores abrían unas 200.000 fichas al
    // día y cada una era una consulta al servicio público de Wikidata; como no
    // ejecutan JavaScript, así dejan de provocarlas. Aquí solo se lee lo guardado.
    const guardado = (cached?.wikidata as FilmLocations | null) ?? null;
    // Lo guardado antes de que hubiera coordenadas es solo una lista de nombres:
    // no sirve para el mapa, y cuenta como pendiente.
    const locations = esFormatoActual(guardado) ? guardado : null;
    const imdb = tmdb.imdb_id;
    const locationsPending = !!imdb && !wikidataAlDia(locations, cached?.wikidataFetchedAt ?? null);
    // Sin omdb_fetched_at (filas de antes del 8-11-2026) cuenta como caducada: su
    // fetchedAt se renueva solo y no dice cuándo se pidieron las notas.
    const omdbPending = !!imdb && !omdbAlDia(omdb, cached?.omdbFetchedAt ?? null);
    return { tmdb, omdb, omdbPending, providers, locations, locationsPending, titles };
  };

  // Ficha guardada hace menos de un día y en el idioma base que toca: se pinta
  // de ahí, sin TMDB. Los rastreadores abren cada película en los cinco idiomas
  // y cada vez se pedía a TMDB la ficha entera (~100 kB de JSON que leer, más
  // las traducciones y los nombres latinos): la mayor parte de la CPU de las
  // fichas se iba en eso. Castellano, gallego, euskera y catalán comparten la
  // ficha en castellano; el inglés tiene la suya.
  if (cached && sirveLaCache(cached, locale)) {
    const base = cached.tmdb as TmdbMovie;
    const tmdb = native ? localizeMovie(base, base._tr ?? [], native) : base;
    return resto(tmdb, (cached.providers as Record<string, WatchAvailability> | null) ?? {}, cached.titles as Titles | null);
  }

  // TMDB es generoso: pedimos fresco (texto en el idioma correcto) y, si falla,
  // caemos a la cache para no romper la página.
  // Las traducciones van a la vez que la ficha: de ellas salen los títulos en
  // los cinco idiomas y lo que se guarda para gallego, euskera y catalán.
  const pideTraducciones = getTranslations(tmdbId).catch(() => null);
  let tmdb: TmdbMovie | undefined;
  let fallo = false;
  let motivo = '';
  try {
    tmdb = await getMovieBase(tmdbId, locale);
  } catch (e) {
    fallo = true;
    motivo = e instanceof Error ? e.message : '';
    tmdb = cached?.tmdb as TmdbMovie | undefined;
  }
  // El motivo de TMDB va en el mensaje: así quien llama distingue una película
  // que no existe («TMDB 404») de un TMDB caído.
  if (!tmdb) throw new Error(`No se pudo obtener la película ${tmdbId}. ${motivo}`.trim());
  const translations = await pideTraducciones;

  // Dónde ver: viene incrustado en la respuesta de TMDB que acabamos de pedir,
  // así que siempre está fresco y no gasta ninguna cuota. extractWatchProviders
  // se queda con las regiones que ofrecemos y BORRA el bloque en bruto (45-90 kB
  // por película) antes de que se guarde en films_cache.
  let providers = extractWatchProviders(tmdb, WATCH_REGIONS);
  // Si TMDB falló y estamos sirviendo desde cache, el objeto cacheado ya no trae
  // el bloque en bruto: se reutiliza lo que se guardó la última vez.
  if (Object.keys(providers).length === 0 && cached?.providers) {
    providers = cached.providers as Record<string, WatchAvailability>;
  }

  const tituloGuardado = (cached?.titles as Titles | null) ?? null;
  // Sin TMDB (falló) se sirve lo guardado tal cual, traducido si se puede.
  if (fallo) return resto(native ? localizeMovie(tmdb, translations ?? tmdb._tr ?? [], native) : tmdb, providers, tituloGuardado);

  // El reparto y la dirección en alfabeto latino («中井朝一» → Asakazu Nakai),
  // que se guarda así en la caché, de donde leen las listas.
  const latin = await latinizeMovie(tmdb);
  // Si fallan las traducciones: mejor sin títulos nuevos que sin ficha.
  const titles = translations ? titlesFrom(latin, translations) : tituloGuardado;

  // A la caché va la ficha PODADA (solo lo que la web lee: ver slimMovie), sin
  // traducir, con su idioma y las traducciones; la página recibe la completa.
  const guardar = slimMovie({ ...latin, _lang: toTmdbLang(locale), ...(translations ? { _tr: nativeTranslations(translations) } : {}) });
  // Se reescribe la fila solo si hace falta: si no estaba, si cambian los
  // títulos, si tiene más de un día (para que «dónde ver» y la ficha guardada
  // no se queden viejos) o si le faltan el idioma y las traducciones. Si estaba
  // en inglés, la de castellano la sustituye: sirve a cuatro idiomas.
  const previa = cached?.tmdb as TmdbMovie | undefined;
  const mejora = !!translations && (!previa?._lang || !previa._tr || (previa._lang !== guardar._lang && guardar._lang === 'es-ES'));
  if (mejora || hayQueGuardar(cached, { omdbNueva: false, titles })) {
    await db
      .insert(filmsCache)
      .values({ tmdbId, tmdb: guardar, providers, titles, fetchedAt: new Date() })
      .onConflictDoUpdate({
        target: filmsCache.tmdbId,
        // Sin wikidata ni omdb: son cosa de getFilmLocationsFresh y getOmdbFresh,
        // y pisarlas aquí podría borrar lo que acaba de guardar el navegador.
        set: { tmdb: guardar, providers, titles, fetchedAt: new Date() },
      });
  }

  return resto(native ? localizeMovie(latin, translations ?? [], native) : latin, providers, titles);
}

/**
 * ¿Se puede pintar la ficha desde films_cache sin pedirla a TMDB? Si se guardó
 * hace menos de un día, en el idioma base de `locale`, con sus títulos y con
 * las traducciones (que hacen falta en gallego, euskera y catalán). Pura.
 */
export function sirveLaCache(
  cached: { fetchedAt: Date | string; titles?: unknown; tmdb: unknown },
  locale: string,
  ahora = Date.now(),
): boolean {
  const t = cached.tmdb as TmdbMovie | null;
  if (!t || !cached.titles || t._lang !== toTmdbLang(locale) || !Array.isArray(t._tr)) return false;
  return ahora - new Date(cached.fetchedAt).getTime() < REESCRIBIR_MS;
}

/** Más de esto sin reescribir, y la fila se renueva aunque no cambie nada. */
const REESCRIBIR_MS = 24 * 60 * 60 * 1000;

/** Si la carga de una ficha tiene que escribir en films_cache. Pura, para poder probarla. */
export function hayQueGuardar(
  cached: { fetchedAt: Date | string; titles?: unknown } | undefined,
  nuevo: { omdbNueva: boolean; titles: unknown },
  ahora = Date.now(),
): boolean {
  if (!cached) return true;
  if (nuevo.omdbNueva) return true;
  if (JSON.stringify(cached.titles ?? null) !== JSON.stringify(nuevo.titles ?? null)) return true;
  return ahora - new Date(cached.fetchedAt).getTime() > REESCRIBIR_MS;
}

/** Si las notas de OMDb guardadas sirven todavía (menos de 30 días). */
export function omdbAlDia(omdb: OmdbData | null, fetchedAt: Date | string | null, ahora = Date.now()): boolean {
  return omdb !== null && fetchedAt !== null && ahora - new Date(fetchedAt).getTime() < OMDB_TTL_MS;
}

/**
 * Notas de OMDb de una película, pedidas si lo guardado falta o caducó. Solo
 * la llama /api/films/[id]/notes, es decir, el navegador de alguien que ha
 * abierto la ficha. Si OMDb no responde (o se agotó la cuota del día), devuelve
 * lo que hubiera guardado; null si la ficha nunca se ha abierto.
 */
export async function getOmdbFresh(tmdbId: number): Promise<{ omdb: OmdbData | null; voteAverage: number } | null> {
  const [fila] = await db
    .select({ tmdb: filmsCache.tmdb, omdb: filmsCache.omdb, omdbFetchedAt: filmsCache.omdbFetchedAt })
    .from(filmsCache)
    .where(eq(filmsCache.tmdbId, tmdbId))
    .limit(1);
  if (!fila) return null;
  const ficha = fila.tmdb as TmdbMovie;
  const voteAverage = ficha.vote_average ?? 0;
  const guardado = (fila.omdb as OmdbData | null) ?? null;
  if (omdbAlDia(guardado, fila.omdbFetchedAt) || !ficha.imdb_id) return { omdb: guardado, voteAverage };
  const r = await getOmdbByImdbId(ficha.imdb_id);
  // Agotada o caída: se enseña lo que hubiera, sin guardar nada.
  if (r.tipo === 'agotada' || r.tipo === 'fallo') return { omdb: guardado, voteAverage };
  // Si OMDb no la tiene, también se guarda (con fecha): antes no se apuntaba,
  // la ficha seguía «pendiente» y cada visita gastaba otra consulta.
  const nuevas = r.tipo === 'notas' ? r.data : OMDB_SIN_DATOS;
  await db.update(filmsCache).set({ omdb: nuevas, omdbFetchedAt: new Date() }).where(eq(filmsCache.tmdbId, tmdbId));
  for (const l of ['es', 'en', 'gl', 'eu', 'ca']) filmMemo.clear(`${tmdbId}:${l}`);
  return { omdb: nuevas, voteAverage };
}

/** Si las localizaciones guardadas sirven todavía (formato con coordenadas y menos de 60 días). */
export function wikidataAlDia(locations: FilmLocations | null, fetchedAt: Date | string | null, ahora = Date.now()): boolean {
  return locations !== null && fetchedAt !== null && ahora - new Date(fetchedAt).getTime() < WIKIDATA_TTL_MS;
}

/**
 * Localizaciones de una película, pedidas a Wikidata si lo guardado falta o
 * caducó. Solo la llama /api/films/[id]/locations, es decir, el navegador de
 * alguien que ha llegado a esa parte de la ficha. Si Wikidata no responde,
 * devuelve lo que hubiera guardado; null si la ficha nunca se ha abierto.
 */
export async function getFilmLocationsFresh(tmdbId: number): Promise<{ locations: FilmLocations | null; busqueda: string } | null> {
  const [fila] = await db
    .select({ tmdb: filmsCache.tmdb, wikidata: filmsCache.wikidata, wikidataFetchedAt: filmsCache.wikidataFetchedAt })
    .from(filmsCache)
    .where(eq(filmsCache.tmdbId, tmdbId))
    .limit(1);
  // Solo películas cuya ficha ya se ha abierto: así esta ruta no sirve para
  // mandar a Wikidata consultas de cualquier id.
  if (!fila) return null;
  const guardado = esFormatoActual(fila.wikidata as FilmLocations | null) ? (fila.wikidata as FilmLocations) : null;
  const ficha = fila.tmdb as TmdbMovie;
  const imdb = ficha.imdb_id;
  // Lo que busca el enlace «¿Falta algo? Corrígelo en Wikidata».
  const busqueda = imdb ?? ficha.title;
  if (wikidataAlDia(guardado, fila.wikidataFetchedAt) || !imdb) return { locations: guardado, busqueda };
  const nuevas = await getFilmLocations(imdb);
  if (!nuevas) return { locations: guardado, busqueda };
  await db.update(filmsCache).set({ wikidata: nuevas, wikidataFetchedAt: new Date() }).where(eq(filmsCache.tmdbId, tmdbId));
  // La ficha en memoria lleva las localizaciones viejas: fuera, para que la
  // siguiente visita las enseñe ya pintadas.
  for (const l of ['es', 'en', 'gl', 'eu', 'ca']) filmMemo.clear(`${tmdbId}:${l}`);
  return { locations: nuevas, busqueda };
}

export interface FilmBrief {
  tmdbId: number;
  title: string;
  year: string;
  director: string | null;
  poster: string | null;
  /** 1x/2x: las rejillas de perfil pintan estos carteles a 145 px, y en retina w185 se queda corto. */
  posterSrcset: string | null;
  genreIds: number[];
  decade: number | null;
  runtime: number;
  /** Con id, para «tus directores» y enlazar a su ficha. Varios si la codirigieron. */
  directors: { id: number; name: string }[];
  /** Los cinco primeros del reparto: más abajo ya son papeles de una escena. */
  cast: { id: number; name: string }[];
}

/**
 * Los títulos en los cinco idiomas. Una petición a TMDB, recordada un día
 * (las de gallego, euskera y catalán ya la hacen). Null si TMDB falla: mejor
 * sin títulos que sin ficha.
 */
async function titlesOf(m: TmdbMovie): Promise<Titles | null> {
  try {
    return titlesFrom(m, await getTranslations(m.id));
  } catch {
    return null;
  }
}

function briefFromTmdb(m: TmdbMovie, titles: Titles | null, locale: string): FilmBrief {
  const year = m.release_date ? Number(m.release_date.slice(0, 4)) : null;
  return {
    tmdbId: m.id,
    title: titles?.[locale as Lang] ?? m.title,
    year: year ? String(year) : '',
    director: director(m),
    poster: posterUrl(m.poster_path, 'w185'),
    posterSrcset: posterSrcset(m.poster_path),
    genreIds: (m.genres ?? []).map((g) => g.id),
    decade: year ? Math.floor(year / 10) * 10 : null,
    runtime: m.runtime ?? 0,
    directors: (m.credits?.crew ?? []).filter((c) => c.job === 'Director').map((c) => ({ id: c.id, name: c.name })),
    cast: (m.credits?.cast ?? []).slice(0, BRIEF_CAST).map((c) => ({ id: c.id, name: c.name })),
  };
}

const BRIEF_CONCURRENCY = 8;
const BRIEF_CAST = 5;

/**
 * La parte de la ficha guardada que necesita un resumen, recortada en Postgres.
 * Del equipo técnico, solo la dirección; del reparto, los BRIEF_CAST primeros.
 * Si briefFromTmdb o titlesFrom empiezan a usar otro campo, hay que añadirlo
 * aquí (lo comprueba tests/films-brief.test.ts).
 */
export const BRIEF_KEYS = ['id', 'title', 'original_title', 'original_language', 'release_date', 'poster_path', 'genres', 'runtime'] as const;
const BRIEF_FIELDS = sql<TmdbMovie>`jsonb_build_object(
  ${sql.raw(BRIEF_KEYS.map((k) => `'${k}', ${'films_cache.tmdb'}->'${k}'`).join(', '))},
  'credits', jsonb_build_object(
    'crew', coalesce((
      select jsonb_agg(c) from jsonb_array_elements(films_cache.tmdb->'credits'->'crew') c
      where c->>'job' = 'Director'
    ), '[]'::jsonb),
    'cast', coalesce((
      select jsonb_agg(c order by i) from jsonb_array_elements(films_cache.tmdb->'credits'->'cast') with ordinality x(c, i)
      where i <= ${sql.raw(String(BRIEF_CAST))}
    ), '[]'::jsonb)
  )
)`;
const TITLES_NOW = 40;

/** Ejecuta fn sobre la lista con BRIEF_CONCURRENCY a la vez. */
async function runLimited<T>(items: T[], fn: (item: T) => Promise<unknown>): Promise<void> {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(BRIEF_CONCURRENCY, items.length) }, worker));
}

/** Calcula y guarda los títulos de una ficha que ya estaba en caché sin ellos. */
async function fillTitles(m: TmdbMovie): Promise<Titles | null> {
  const titles = await titlesOf(m);
  if (titles) await db.update(filmsCache).set({ titles }).where(eq(filmsCache.tmdbId, m.id));
  return titles;
}

// Como mucho una tanda cada diez minutos: la lanza el sitemap, que los
// rastreadores piden a menudo. 300 por tanda son 300 peticiones a TMDB.
let backfillAt = 0;
const BACKFILL_EVERY_MS = 10 * 60 * 1000;

/**
 * Completa en segundo plano los títulos por idioma de hasta `limit` fichas
 * guardadas sin ellos. El sitemap solo lista las que los tienen (sin ellos no
 * sabe la URL de cada idioma), así que sin esto las fichas viejas que nadie
 * vuelve a abrir no entrarían nunca.
 */
export function backfillTitles(limit = 300): void {
  if (Date.now() - backfillAt < BACKFILL_EVERY_MS) return;
  backfillAt = Date.now();
  void (async () => {
    const rows = await db
      .select({ tmdb: filmsCache.tmdb })
      .from(filmsCache)
      .where(isNull(filmsCache.titles))
      .orderBy(desc(filmsCache.fetchedAt))
      .limit(limit);
    await runLimited(rows.map((r) => r.tmdb as TmdbMovie), fillTitles);
  })().catch(() => {});
}

/**
 * Resúmenes para una lista de IDs. Usa films_cache; para los que falten, los
 * pide a TMDB (y de paso los cachea). Devuelve un mapa id → FilmBrief.
 */
export async function getFilmsBrief(
  tmdbIds: number[],
  locale: string,
): Promise<Map<number, FilmBrief>> {
  const out = new Map<number, FilmBrief>();
  if (tmdbIds.length === 0) return out;

  // Solo los campos que usan briefFromTmdb y titlesFrom, no la ficha entera:
  // unos 16 kB por película que Postgres mandaba y Node parseaba para quedarse
  // con el título, el año y el cartel. Un perfil con mil películas eran 16 MB
  // por visita; el 7-11-2026 la app y la base llevaban 125 GB cruzados.
  const cached = await db
    .select({ tmdbId: filmsCache.tmdbId, titles: filmsCache.titles, tmdb: BRIEF_FIELDS })
    .from(filmsCache)
    .where(inArray(filmsCache.tmdbId, tmdbIds));
  for (const row of cached) out.set(row.tmdbId, briefFromTmdb(row.tmdb as TmdbMovie, row.titles as Titles | null, locale));

  // Las fichas cacheadas antes de que se guardaran los títulos por idioma se
  // completan aquí: unas pocas en el momento y el resto en segundo plano, para
  // que el primer perfil con mil películas no tarde medio minuto en abrir.
  const sinTitulos = cached.filter((r) => !r.titles).map((r) => r.tmdb as TmdbMovie);
  if (sinTitulos.length) {
    const ahora = sinTitulos.slice(0, TITLES_NOW);
    await runLimited(ahora, async (m) => {
      const titles = await fillTitles(m);
      if (titles) out.set(m.id, briefFromTmdb(m, titles, locale));
    });
    const luego = sinTitulos.slice(TITLES_NOW);
    if (luego.length) void runLimited(luego, fillTitles).catch(() => {});
  }

  // Para los que falten pedimos SOLO a TMDB (no OMDb ni Wikidata, que son
  // lentos y aquí no se usan) y en paralelo; se cachea el tmdb para la ficha completa.
  // Con tope de peticiones a la vez: tras importar de Letterboxd, el diario o
  // la lista pueden traer cientos de películas sin cachear, y lanzarlas todas
  // de golpe chocaba con el límite de TMDB y llenaba la memoria del contenedor.
  const missing = tmdbIds.filter((id) => !out.has(id));
  let next = 0;
  const worker = async () => {
    while (next < missing.length) {
      const id = missing[next++];
      try {
        const tmdb = await getMovie(id, locale);
        const titles = await titlesOf(tmdb);
        out.set(id, briefFromTmdb(tmdb, titles, locale));
        // El «dónde ver» viene dentro de la misma respuesta: se extrae y se
        // guarda, así el selector de región funciona aunque la ficha completa
        // nunca se haya visitado. Antes el bloque en bruto (45-90 kB) se
        // guardaba entero dentro de tmdb y la columna providers quedaba vacía.
        const providers = extractWatchProviders(tmdb, WATCH_REGIONS);
        const guardar = slimMovie(tmdb);
        await db
          .insert(filmsCache)
          .values({ tmdbId: id, tmdb: guardar, providers, titles, fetchedAt: new Date() })
          .onConflictDoUpdate({ target: filmsCache.tmdbId, set: { tmdb: guardar, providers, titles, fetchedAt: new Date() } });
      } catch {
        /* ignorar IDs no resolubles */
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(BRIEF_CONCURRENCY, missing.length) }, worker));
  await latinizeBriefs(out);
  return out;
}

/**
 * Nombres latinos en los resúmenes. Las fichas cacheadas antes de que
 * existiera lib/personnames.ts guardan el nombre original; aquí se corrige al
 * leer (las que no se sepan aún, salen bien en la siguiente visita).
 */
async function latinizeBriefs(out: Map<number, FilmBrief>): Promise<void> {
  const people = [...out.values()].flatMap((b) => [...b.directors, ...b.cast]);
  const names = await latinNames(people);
  if (names.size === 0) return;
  const fix = (p: { id: number; name: string }) => (names.has(p.id) ? { ...p, name: names.get(p.id)! } : p);
  for (const [id, b] of out) {
    const directors = b.directors.map(fix);
    out.set(id, { ...b, directors, cast: b.cast.map(fix), director: directors[0]?.name ?? b.director });
  }
}
