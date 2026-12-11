/**
 * La banda sonora de una película: dónde escucharla (Spotify, Apple Music,
 * Deezer, YouTube Music) y la ficha del disco (Discogs, Rate Your Music).
 * SOLO SERVIDOR. TMDB no la tiene; se busca por capas, de la más exacta a la
 * menos (probado el 9-12-2026 con diez películas):
 *
 *  1. Wikidata: el álbum de la película (P406) con sus ids de Spotify (P2205),
 *     Apple Music (P2281), Deezer (P2723), YouTube Music (P4300), Discogs
 *     (P1954) y Rate Your Music (P8392). Curado a mano: lo más fiable. Tenía
 *     álbum en 7 de 10 y Discogs en 6, pero Spotify solo en 3.
 *  2. Lo que falte se busca: Discogs (con DISCOGS_TOKEN; filtra el género
 *     «Stage & Screen» y el estilo «Soundtrack»), Deezer e iTunes (sin clave).
 *     Solo vale un álbum cuyo título nombre la película Y que sea del
 *     compositor o se presente como banda sonora (`coincide`): mejor no poner
 *     enlace que poner el disco de otro («El espíritu de la colmena» es
 *     también un grupo de música).
 *  3. Lo que siga faltando es un enlace de búsqueda, que pinta la ficha sin
 *     esperar a nada (`busquedas`).
 *
 * Ni Rate Your Music (Sonemic) ni Odesli tienen API usable: RYM responde 403 a
 * los programas y sus condiciones prohíben extraer datos; la API pública de
 * Odesli cerró. Spotify exige clave y limita las apps nuevas desde 2025.
 */
import { createMemo } from './memo';
import { registerCache } from './cache-registry';
import { rateLimit } from './ratelimit';

const WIKIDATA = 'https://query.wikidata.org/sparql';
const UA = 'CineArchive/1.0 (film archive; https://cinearchive.es)';

export type Escucha = 'spotify' | 'apple' | 'deezer' | 'youtube';
export type Disco = 'discogs' | 'rym';

export interface BandaSonora {
  /** Título del álbum, si se ha identificado. */
  album: string | null;
  /** Enlaces directos (los que falten los pone la ficha como búsqueda). */
  escuchar: Partial<Record<Escucha, string>>;
  disco: Partial<Record<Disco, string>>;
  /** Ficha del disco (portada, sello, cortes…), si alguna tienda la da. */
  ficha?: FichaDisco | null;
  /** De dónde salen los enlaces directos, para la nota al pie de la ficha. */
  fuentes?: Fuente[];
}

export type Fuente = 'wikidata' | 'deezer' | 'apple' | 'discogs';

export interface Corte {
  n: number;
  titulo: string;
  /** Segundos. */
  dur: number | null;
  /**
   * Fragmento de 30 s para escucharlo en la ficha. De Deezer se guarda el id
   * del corte y no la URL: la suya caduca en horas y la ficha se guarda días;
   * /api/soundtrack/muestra pide una fresca al pulsar. La de Apple no caduca.
   */
  dz?: number;
  muestra?: string;
}

/** Solo fragmentos de los servidores que admite la CSP (media-src del Caddyfile). */
export const MUESTRA_APPLE = /^https:\/\/audio-ssl\.itunes\.apple\.com\/[^\s"'<>]+\.m4a$/;
export const MUESTRA_DEEZER = /^https:\/\/cdn[st]-preview(-[a-z0-9])?\.dzcdn\.net\/[^\s"'<>]+$/;

/**
 * Lo que se sabe del disco, para la web de archivo: portada, fecha, sello,
 * intérpretes y la lista de cortes. Sale de la primera tienda que lo tenga
 * (Deezer, que lo da todo sin clave; si no, Apple; si no, Discogs).
 */
export interface FichaDisco {
  portada: string | null;
  /** «2010-07-09» o solo «2010». */
  fecha: string | null;
  sello: string | null;
  artistas: string[];
  cortes: Corte[];
  /** Segundos en total. */
  duracion: number | null;
  fuente: Exclude<Fuente, 'wikidata'>;
}

export interface PeliculaBso {
  imdb: string | null;
  /** Título original y el de la web (el de búsqueda va primero). */
  titulos: string[];
  year: number | null;
  compositores: string[];
}

// ------------------------------------------------------------------ puras

/** Minúsculas, sin tildes ni signos: «Amélie» y «AMELIE!» son lo mismo. Pura. */
export function normaliza(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’'`´]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Sin espacios: «Jung Jae-il» y «Jung Jaeil» coinciden. */
const junto = (s: string) => normaliza(s).replace(/ /g, '');

/** ¿Está la frase entera (palabras completas) dentro del texto? */
function contieneFrase(texto: string, frase: string): boolean {
  if (!frase) return false;
  return ` ${texto} `.includes(` ${frase} `);
}

const PALABRAS_BSO =
  /\b(soundtrack|score|ost|motion picture|music from|musique du film|bande originale|banda sonora|banda original|colonna sonora|filmmusik|original music|trilha sonora)\b/;
/** Versiones que no son la banda sonora: remezclas, homenajes, piano… */
const NO_ES =
  /\b(remix|remixes|cover|covers|tribute|homenaje|karaoke|lullaby|lullabies|piano versions?|8 bit|medley|inspired by|reimagined|epic version|cello|for piano)\b/;
const GENERO_BSO = /^(soundtrack|soundtracks|banda sonora|bandas sonoras|stage screen|bande originale de film|filmmusik)$/;

export interface Candidato {
  title: string;
  artist: string;
  year?: number | null;
  /** Género que da la fuente (iTunes: «Banda sonora»; Discogs: filtrado ya). */
  genero?: string | null;
}

/**
 * ¿Es este álbum la banda sonora de la película? Pura (tiene tests).
 *  - El título del álbum nombra la película (frase entera, no «Starlight
 *    Inception» por «Inception»: el título tiene que ir al principio o
 *    después de un separador).
 *  - Y además es del compositor, o se presenta como banda sonora (palabras del
 *    título o género de la fuente).
 *  - No es una remezcla, versión o recopilatorio de otro artista.
 *  - Si sabemos los dos años, el disco no es anterior a la película.
 */
export function coincide(c: Candidato, p: PeliculaBso): boolean {
  const album = normaliza(c.title);
  if (!album) return false;
  const titulos = p.titulos.map(normaliza).filter(Boolean);
  const nombra = titulos.some((t) => {
    if (album === t || album.startsWith(`${t} `)) return true;
    // «The Lord of the Rings: The Fellowship…» o «Music from “Amélie”».
    return contieneFrase(album, t) && (PALABRAS_BSO.test(album.replace(` ${t} `, ' ')) || t.split(' ').length >= 3);
  });
  if (!nombra) return false;
  if (NO_ES.test(album) && !titulos.some((t) => NO_ES.test(t))) return false;

  const artista = junto(c.artist);
  const delCompositor =
    !!artista &&
    p.compositores.some((nombre) => {
      const n = junto(nombre);
      if (n && (artista.includes(n) || n.includes(artista))) return true;
      // «Hans Zimmer & James Newton Howard» → basta el apellido si es largo.
      const apellido = normaliza(nombre).split(' ').pop() ?? '';
      return apellido.length >= 4 && contieneFrase(normaliza(c.artist), apellido);
    });
  const esBso = PALABRAS_BSO.test(album) || (!!c.genero && GENERO_BSO.test(normaliza(c.genero)));
  // Un título de una o dos letras («Up», «It») solo con el compositor.
  const corto = titulos.every((t) => t.replace(/ /g, '').length < 4);
  if (corto ? !delCompositor : !(delCompositor || esBso)) return false;

  if (c.year && p.year && c.year < p.year - 1) return false;
  return true;
}

/**
 * ¿Tiene sentido buscarle banda sonora? Sí si TMDB da compositor (también las
 * mudas restauradas con partitura nueva); sin compositor, solo desde el sonoro
 * (1930): una muda sin música apuntada no tiene disco que buscar. Pura.
 */
export function quiereBandaSonora(year: number | null, compositores: number): boolean {
  return compositores > 0 || (year != null && year >= 1930);
}

/** Lo que se escribe en los buscadores: título + «soundtrack». Pura. */
export function textoBusqueda(p: Pick<PeliculaBso, 'titulos'>): string {
  return `${p.titulos[0] ?? ''} soundtrack`.trim();
}

/** Enlaces de búsqueda en cada sitio, para lo que no tenga enlace directo. Pura. */
export function busquedas(p: Pick<PeliculaBso, 'titulos'>): Record<Escucha | Disco, string> {
  const q = textoBusqueda(p);
  const solo = p.titulos[0] ?? '';
  const e = encodeURIComponent;
  return {
    spotify: `https://open.spotify.com/search/${e(q)}/albums`,
    apple: `https://music.apple.com/es/search?term=${e(q)}`,
    deezer: `https://www.deezer.com/search/${e(q)}/album`,
    youtube: `https://music.youtube.com/search?q=${e(q)}`,
    // Discogs ya filtra por género: con el título basta.
    discogs: `https://www.discogs.com/search/?q=${e(solo)}&type=master&genre_exact=Stage+%26+Screen`,
    rym: `https://rateyourmusic.com/search?searchterm=${e(solo)}&searchtype=l`,
  };
}

/**
 * Títulos para buscar, por orden: el original si va en alfabeto latino (es como
 * sale en las tiendas de música; «Origen» no encuentra nada, «Inception» sí),
 * luego el inglés («Parasite», «Pan's Labyrinth»: así se venden fuera), el de
 * la web y, al final, un original en otra escritura. Todos valen para
 * `coincide`; las tiendas se consultan con los dos primeros. Pura.
 */
export function titulosDeBusqueda(
  original: string | null | undefined,
  local: string | null | undefined,
  ingles?: string | null,
): string[] {
  const latino = (s: string) => !/[^\p{Script=Latin}\p{N}\p{P}\p{S}\s]/u.test(s);
  const o = original?.trim() ?? '';
  const orden = [o && latino(o) ? o : '', ingles?.trim() ?? '', local?.trim() ?? '', o];
  const vistos = new Set<string>();
  return orden.filter((t) => {
    const n = normaliza(t);
    if (!n || vistos.has(n)) return false;
    vistos.add(n);
    return true;
  });
}

/** Las dos primeras formas del título: no más de dos consultas por sitio. */
const dosTitulos = (p: PeliculaBso) => p.titulos.slice(0, 2);

export interface FilaWikidata {
  album?: { value: string };
  albumLabel?: { value: string };
  spotify?: { value: string };
  apple?: { value: string };
  deezer?: { value: string };
  ytpl?: { value: string };
  discogs?: { value: string };
  rym?: { value: string };
}

/**
 * Las filas de Wikidata (una por combinación de ids) → enlaces. Pura.
 *
 * Una película puede tener varios discos en P406: el álbum y algún single (en
 * «Regreso al futuro», «The Power of Love»). Mezclar sus ids daba un enlace de
 * Rate Your Music al single junto a los del álbum. Así que se agrupa por disco
 * y solo se usan los ids del que tiene más enlaces; los de un single en Rate
 * Your Music no se toman nunca, porque la ficha habla del disco.
 */
export function deWikidata(filas: FilaWikidata[]): BandaSonora {
  const out: BandaSonora = { album: null, escuchar: {}, disco: {} };
  const grupos = new Map<string, FilaWikidata[]>();
  for (const f of filas) {
    const clave = f.album?.value ?? '';
    grupos.set(clave, [...(grupos.get(clave) ?? []), f]);
  }
  const campos = ['spotify', 'apple', 'deezer', 'ytpl', 'discogs', 'rym'] as const;
  const enlaces = (g: FilaWikidata[]) => campos.filter((c) => g.some((f) => f[c]?.value)).length;
  let elegido: FilaWikidata[] = [];
  for (const g of grupos.values()) if (enlaces(g) > enlaces(elegido)) elegido = g;
  if (!elegido.length) elegido = [...grupos.values()][0] ?? [];
  for (const f of elegido) {
    const label = f.albumLabel?.value;
    if (!out.album && label && !/^Q\d+$/.test(label)) out.album = label;
    const v = (x?: { value: string }) => x?.value?.trim() || null;
    const sp = v(f.spotify), ap = v(f.apple), dz = v(f.deezer), yt = v(f.ytpl), dc = v(f.discogs), ry = v(f.rym);
    if (sp && !out.escuchar.spotify && /^[A-Za-z0-9]{22}$/.test(sp)) out.escuchar.spotify = `https://open.spotify.com/album/${sp}`;
    if (ap && !out.escuchar.apple && /^\d+$/.test(ap)) out.escuchar.apple = `https://music.apple.com/es/album/${ap}`;
    if (dz && !out.escuchar.deezer && /^\d+$/.test(dz)) out.escuchar.deezer = `https://www.deezer.com/album/${dz}`;
    if (yt && !out.escuchar.youtube && /^[\w-]+$/.test(yt)) out.escuchar.youtube = `https://music.youtube.com/playlist?list=${yt}`;
    if (dc && !out.disco.discogs && /^\d+$/.test(dc)) out.disco.discogs = `https://www.discogs.com/master/${dc}`;
    if (ry && !out.disco.rym && !/^single\//.test(ry) && /^[\w\-/%.]+$/u.test(ry)) out.disco.rym = `https://rateyourmusic.com/release/${ry.replace(/^\/+|\/+$/g, '')}/`;
  }
  return out;
}

/** Discogs da los resultados como «Artista - Título». Pura. */
export function partirDiscogs(titulo: string): { artist: string; title: string } {
  const i = titulo.indexOf(' - ');
  return i < 0 ? { artist: '', title: titulo } : { artist: titulo.slice(0, i), title: titulo.slice(i + 3) };
}

// ------------------------------------------------- ficha del disco (puras)

/** Solo portadas de estos servidores: la CSP de Caddy los admite y nada más. */
const HOST_PORTADA = /^https:\/\/(cdn-images\.dzcdn\.net|e-cdns-images\.dzcdn\.net|is\d+-ssl\.mzstatic\.com|i\.discogs\.com)\//;
export const portadaValida = (url: unknown): url is string => typeof url === 'string' && HOST_PORTADA.test(url);

const MAX_CORTES = 80;
const texto = (s: unknown) => (typeof s === 'string' && s.trim() ? s.trim() : null);
const fechaValida = (s: unknown) => {
  const f = texto(s)?.slice(0, 10) ?? null;
  return f && /^\d{4}(-\d{2}-\d{2})?$/.test(f) && !f.startsWith('0000') ? f : null;
};
const sinRepetir = (xs: (string | null)[]) => [...new Set(xs.filter((x): x is string => !!x))];

/** «2:34» o «1:02:03» (Discogs) → segundos. Pura. */
export function segundos(dur: unknown): number | null {
  const m = typeof dur === 'string' ? /^(?:(\d+):)?(\d{1,2}):(\d{2})$/.exec(dur.trim()) : null;
  if (!m) return null;
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

export interface AlbumDeezer {
  cover_medium?: string;
  release_date?: string;
  label?: string;
  duration?: number;
  contributors?: { name?: string; role?: string }[];
  artist?: { name?: string };
  tracks?: { data?: { id?: number; title?: string; duration?: number; preview?: string }[] };
}

/** Respuesta de api.deezer.com/album/<id> → ficha. Pura. */
export function deDeezer(a: AlbumDeezer): FichaDisco {
  const cortes = (a.tracks?.data ?? [])
    .filter((t) => texto(t.title))
    .slice(0, MAX_CORTES)
    .map((t, i) => ({
      n: i + 1,
      titulo: texto(t.title)!,
      dur: typeof t.duration === 'number' && t.duration > 0 ? t.duration : null,
      // Sin fragmento (preview vacío), sin botón: Deezer no lo da de todo.
      ...(Number.isSafeInteger(t.id) && t.id! > 0 && t.preview ? { dz: t.id } : {}),
    }));
  const principales = (a.contributors ?? []).filter((c) => c.role === 'Main').map((c) => texto(c.name));
  return {
    portada: portadaValida(a.cover_medium) ? a.cover_medium : null,
    fecha: fechaValida(a.release_date),
    sello: texto(a.label),
    artistas: sinRepetir(principales.length ? principales : [texto(a.artist?.name)]),
    cortes,
    duracion: typeof a.duration === 'number' && a.duration > 0 ? a.duration : null,
    fuente: 'deezer',
  };
}

export interface FilaItunes {
  wrapperType?: string;
  artistName?: string;
  artworkUrl100?: string;
  releaseDate?: string;
  trackName?: string;
  trackNumber?: number;
  discNumber?: number;
  trackTimeMillis?: number;
  previewUrl?: string;
}

/**
 * Respuesta de itunes.apple.com/lookup?entity=song → ficha. El primer
 * resultado es el álbum y el resto, sus canciones. Apple no da el sello aparte
 * (solo una línea de «℗» con la licencia), así que se queda sin él. Pura.
 */
export function deItunes(filas: FilaItunes[]): FichaDisco | null {
  const album = filas.find((f) => f.wrapperType === 'collection');
  if (!album) return null;
  const canciones = filas
    .filter((f) => f.wrapperType === 'track' && texto(f.trackName))
    .sort((a, b) => (a.discNumber ?? 1) - (b.discNumber ?? 1) || (a.trackNumber ?? 0) - (b.trackNumber ?? 0))
    .slice(0, MAX_CORTES);
  const cortes = canciones.map((c, i) => ({
    n: i + 1,
    titulo: texto(c.trackName)!,
    dur: c.trackTimeMillis ? Math.round(c.trackTimeMillis / 1000) : null,
    ...(c.previewUrl && MUESTRA_APPLE.test(c.previewUrl) ? { muestra: c.previewUrl } : {}),
  }));
  // La portada a 300 px (Apple la sirve al tamaño que se pida en la URL).
  const portada = album.artworkUrl100?.replace(/\/100x100bb\.(jpg|png)$/, '/300x300bb.$1');
  const total = cortes.reduce((s, c) => s + (c.dur ?? 0), 0);
  return {
    portada: portadaValida(portada) ? portada : null,
    fecha: fechaValida(album.releaseDate),
    sello: null,
    artistas: sinRepetir([texto(album.artistName)]),
    cortes,
    duracion: total > 0 ? total : null,
    fuente: 'apple',
  };
}

export interface MasterDiscogs {
  year?: number;
  artists?: { name?: string }[];
  images?: { type?: string; uri?: string; uri150?: string }[];
  tracklist?: { type_?: string; title?: string; duration?: string }[];
}

/** Respuesta de api.discogs.com/masters/<id> → ficha (sin sello: está en cada edición). Pura. */
export function deDiscogs(m: MasterDiscogs): FichaDisco {
  const cortes = (m.tracklist ?? [])
    .filter((t) => (t.type_ ?? 'track') === 'track' && texto(t.title))
    .slice(0, MAX_CORTES)
    .map((t, i) => ({ n: i + 1, titulo: texto(t.title)!, dur: segundos(t.duration) }));
  const img = m.images?.find((i) => i.type === 'primary') ?? m.images?.[0];
  const portada = img?.uri150 ?? img?.uri;
  const total = cortes.reduce((s, c) => s + (c.dur ?? 0), 0);
  return {
    portada: portadaValida(portada) ? portada : null,
    fecha: m.year && m.year > 1800 ? String(m.year) : null,
    sello: null,
    // Discogs numera a los homónimos: «John Williams (4)».
    artistas: sinRepetir((m.artists ?? []).map((a) => texto(a.name)?.replace(/\s*\(\d+\)$/, '') ?? null)),
    cortes,
    duracion: total > 0 ? total : null,
    fuente: 'discogs',
  };
}

/** El número del final de un enlace de tienda («…/album/601778» → «601778»). Pura. */
export const idDe = (url: string | undefined, tramo: string): string | null =>
  url ? (new RegExp(`/${tramo}/(\\d+)(?:[/?#]|$)`).exec(url)?.[1] ?? null) : null;

// ------------------------------------------------------------- consultas

async function getJson<T>(url: string, headers: Record<string, string> = {}, ms = 10_000): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json', ...headers }, signal: AbortSignal.timeout(ms) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

async function wikidata(imdb: string): Promise<BandaSonora | null> {
  const query = `SELECT ?album ?albumLabel ?spotify ?apple ?deezer ?ytpl ?discogs ?rym WHERE {
    ?film wdt:P345 "${imdb}"; wdt:P406 ?album.
    OPTIONAL { ?album wdt:P2205 ?spotify. }
    OPTIONAL { ?album wdt:P2281 ?apple. }
    OPTIONAL { ?album wdt:P2723 ?deezer. }
    OPTIONAL { ?album wdt:P4300 ?ytpl. }
    OPTIONAL { ?album wdt:P1954 ?discogs. }
    OPTIONAL { ?album wdt:P8392 ?rym. }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
  } LIMIT 40`;
  const d = await getJson<{ results: { bindings: FilaWikidata[] } }>(
    `${WIKIDATA}?format=json&query=${encodeURIComponent(query)}`,
    { accept: 'application/sparql-results+json' },
    20_000,
  );
  return d ? deWikidata(d.results.bindings) : null;
}

/** ¿Hay token de Discogs? Sin él no se busca allí (su API lo exige para todo). */
export const discogsConfigurado = () => !!process.env.DISCOGS_TOKEN;

/** Álbum encontrado; null si no hay; undefined si la fuente no respondió o no había cupo. */
type Hallazgo = { url: string; album: string } | null | undefined;

async function discogs(p: PeliculaBso): Promise<Hallazgo> {
  const token = process.env.DISCOGS_TOKEN;
  if (!token) return null; // sin token no se busca: no es un fallo
  // 60 consultas por minuto por token: nos quedamos por debajo.
  if (!rateLimit('bso:discogs', 50, 60_000)) return undefined;
  for (const titulo of dosTitulos(p)) {
    const qs = new URLSearchParams({ type: 'master', genre: 'Stage & Screen', style: 'Soundtrack', q: titulo, per_page: '10' });
    const d = await getJson<{ results?: { title: string; year?: string; id: number }[] }>(
      `https://api.discogs.com/database/search?${qs}`,
      { authorization: `Discogs token=${token}` },
    );
    if (!d) return undefined;
    for (const r of d.results ?? []) {
      const { artist, title } = partirDiscogs(r.title);
      if (coincide({ title, artist, year: Number(r.year) || null, genero: 'Soundtrack' }, p)) {
        return { url: `https://www.discogs.com/master/${r.id}`, album: title };
      }
    }
  }
  return null;
}

async function deezer(p: PeliculaBso): Promise<Hallazgo> {
  if (!rateLimit('bso:deezer', 40, 5_000)) return undefined;
  for (const titulo of dosTitulos(p)) {
    const q = `${titulo} ${p.compositores[0] ?? 'soundtrack'}`;
    const d = await getJson<{ data?: { id: number; title: string; artist: { name: string } }[] }>(
      `https://api.deezer.com/search/album?limit=10&q=${encodeURIComponent(q)}`,
    );
    if (!d) return undefined;
    for (const a of d.data ?? []) {
      if (coincide({ title: a.title, artist: a.artist?.name ?? '' }, p)) return { url: `https://www.deezer.com/album/${a.id}`, album: a.title };
    }
  }
  return null;
}

async function itunes(p: PeliculaBso): Promise<Hallazgo> {
  // Apple admite unas 20 consultas por minuto en total (y aquí van hasta dos).
  if (!rateLimit('bso:itunes', 9, 60_000)) return undefined;
  for (const titulo of dosTitulos(p)) {
    const qs = new URLSearchParams({ term: `${titulo} ${p.compositores[0] ?? 'soundtrack'}`, entity: 'album', country: 'ES', limit: '10' });
    const d = await getJson<{ results?: { collectionId: number; collectionName: string; artistName: string; primaryGenreName?: string; releaseDate?: string }[] }>(
      `https://itunes.apple.com/search?${qs}`,
    );
    if (!d) return undefined;
    for (const a of d.results ?? []) {
      const c = { title: a.collectionName, artist: a.artistName, genero: a.primaryGenreName, year: Number(a.releaseDate?.slice(0, 4)) || null };
      if (coincide(c, p)) return { url: `https://music.apple.com/es/album/${a.collectionId}`, album: a.collectionName };
    }
  }
  return null;
}

// Una semana: los álbumes no cambian. Si falla una fuente, no se guarda (memo
// retira las promesas que fallan) y se reintenta en la siguiente visita.
const TTL = 7 * 24 * 3600_000;
const memo = createMemo<BandaSonora>(TTL, 2000);
registerCache({ id: 'soundtrack', label: 'Bandas sonoras', ttlMs: TTL, maxKeys: 2000, size: () => memo.size, clear: () => memo.clear() });

/** Alguna fuente no respondió (o no había cupo): se sirve, pero no se guarda una semana. */
class Incompleta extends Error {
  constructor(readonly bso: BandaSonora) {
    super('bso_incompleta');
  }
}

export function getBandaSonora(tmdbId: number, p: PeliculaBso): Promise<BandaSonora> {
  return memo
    .get(String(tmdbId), async () => {
      const wd = p.imdb ? await wikidata(p.imdb) : null;
      const base = wd ?? { album: null, escuchar: {}, disco: {} };
      const fuentes: Fuente[] = wd && (wd.album || Object.keys(wd.escuchar).length || Object.keys(wd.disco).length) ? ['wikidata'] : [];
      const { bso, entera } = await completa(base, p, fuentes);
      const ficha = await fichaDisco(bso);
      bso.ficha = ficha ?? null;
      bso.fuentes = fuentes;
      if ((p.imdb && !wd) || !entera || ficha === undefined) throw new Incompleta(bso);
      return bso;
    })
    .catch((e) => (e instanceof Incompleta ? e.bso : Promise.reject(e)));
}

/** Capa 2: lo que Wikidata no tenga, se busca en Discogs, Deezer e iTunes a la vez. */
async function completa(out: BandaSonora, p: PeliculaBso, fuentes: Fuente[]): Promise<{ bso: BandaSonora; entera: boolean }> {
  const [dc, dz, it] = await Promise.all([
    out.disco.discogs ? null : discogs(p),
    out.escuchar.deezer ? null : deezer(p),
    out.escuchar.apple ? null : itunes(p),
  ]);
  if (dc) (out.disco.discogs = dc.url), fuentes.push('discogs');
  if (dz) (out.escuchar.deezer = dz.url), fuentes.push('deezer');
  if (it) (out.escuchar.apple = it.url), fuentes.push('apple');
  out.album ??= dc?.album ?? it?.album ?? dz?.album ?? null;
  return { bso: out, entera: dc !== undefined && dz !== undefined && it !== undefined };
}

/**
 * Capa 3: la ficha del disco ya identificado, de la primera tienda que lo
 * tenga. Deezer va primero porque lo da todo (sello, fecha, portada, cortes)
 * sin clave; Apple no tiene sello; Discogs pide token. null si no hay disco;
 * undefined si la tienda no respondió (y entonces no se guarda una semana).
 */
async function fichaDisco(b: BandaSonora): Promise<FichaDisco | null | undefined> {
  const dz = idDe(b.escuchar.deezer, 'album');
  if (dz) {
    if (!rateLimit('bso:deezer', 40, 5_000)) return undefined;
    const a = await getJson<AlbumDeezer & { error?: unknown }>(`https://api.deezer.com/album/${dz}`);
    if (!a || a.error) return undefined;
    return deDeezer(a);
  }
  const ap = idDe(b.escuchar.apple, 'album');
  if (ap) {
    if (!rateLimit('bso:itunes', 9, 60_000)) return undefined;
    const d = await getJson<{ results?: FilaItunes[] }>(`https://itunes.apple.com/lookup?id=${ap}&entity=song&country=ES&limit=200`);
    if (!d) return undefined;
    return deItunes(d.results ?? []);
  }
  const dc = idDe(b.disco.discogs, 'master');
  const token = process.env.DISCOGS_TOKEN;
  if (dc && token) {
    if (!rateLimit('bso:discogs', 50, 60_000)) return undefined;
    const m = await getJson<MasterDiscogs>(`https://api.discogs.com/masters/${dc}`, { authorization: `Discogs token=${token}` });
    if (!m) return undefined;
    return deDiscogs(m);
  }
  return null;
}

/**
 * La URL del fragmento de un corte de Deezer, recién pedida (caduca en horas).
 * null si Deezer no responde, no lo tiene o no es de su servidor de fragmentos.
 */
export async function muestraDeezer(id: number): Promise<string | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  if (!rateLimit('bso:deezer', 40, 5_000)) return null;
  const t = await getJson<{ preview?: string }>(`https://api.deezer.com/track/${id}`);
  return t?.preview && MUESTRA_DEEZER.test(t.preview) ? t.preview : null;
}
