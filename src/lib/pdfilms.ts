import data from '../data/pdfilms.json';
import { listaDelDia, publicado, type ConAlta } from './alta';
import { filmSlug } from './slug';

export type PdLicense = 'pd' | 'cc0' | 'cc-by' | 'cc-by-sa' | 'cc-by-nd' | 'cc-by-nc' | 'cc-by-nc-sa' | 'cc-by-nc-nd';

/**
 * Tipos de película con los que se filtra Cine abierto. Pocos y anchos a
 * propósito: con 114 películas, más categorías dejarían filtros de una o dos.
 * El texto de cada uno está en i18n (`cinema.tag.<clave>`).
 */
export const PD_TAGS = [
  'horror',
  'comedy',
  'noir',
  'thriller',
  'scifi',
  'fantasy',
  'adventure',
  'drama',
  'romance',
  'western',
  'documentary',
  'animation',
  'avantgarde',
] as const;
export type PdTag = (typeof PD_TAGS)[number];

/** Por debajo de esto, corto (el umbral habitual de festivales y academias). */
export const PD_SHORT_MAX = 40;

/** Película de dominio público alojada en Internet Archive. */
export interface PdFilm extends ConAlta {
  /** Identificador en Internet Archive (también es la URL de la ficha). */
  id: string;
  /**
   * El vídeo en Internet Archive cuando ya no es `id`: si Archive retira la
   * copia, se apunta aquí otra y la ficha conserva su URL, su imagen y lo que
   * la cita (críticas, sesiones y mensajes del cineclub). Ver pdIaId.
   */
  ia?: string;
  title: string;
  original_title: string;
  director: string;
  year: number;
  country: string;
  runtime: number;
  /**
   * Licencia: dominio público por defecto. Las Creative Commons llevan su
   * variante, porque no es lo mismo poder remezclar (BY) que solo poder ver
   * y compartir (BY-NC-ND), y el visitante tiene derecho a saberlo.
   */
  license?: PdLicense;
  /** idioma del blurb por defecto (para el filtro de idioma): 'es' | 'en' */
  lang: string;
  blurb_es: string;
  blurb_en: string;
  tags: PdTag[];
  /** false = muda. */
  sound: boolean;
  /**
   * Idioma de los rótulos (mudas) o los diálogos (sonoras) de la copia que se
   * ve. Solo cuando se sabe seguro: sin él, la ficha dice «muda» o «sonora» y nada más.
   */
  language?: string;
  /** Subtítulos incrustados en la copia, si los hay. */
  subtitles?: string;
  /** Imprescindible: sale arriba, en «Por dónde empezar». */
  essential?: boolean;
  /** Fecha en que se publicó en Internet Archive (AAAA-MM-DD; la apunta scripts/fetch-pd.mjs). */
  published?: string;
  /** 'ia': la imagen sale de Internet Archive aunque TMDB tenga una (ver scripts/fetch-pd.mjs). */
  image?: 'ia';
  /** Ficha en TMDB (la apunta scripts/resolve-tmdb-ids.mjs --cine). */
  tmdbId?: number;
  /**
   * Título en cada idioma, de TMDB (scripts/fetch-pd-titles.mjs) y revisado a
   * mano. Falta donde TMDB no lo tiene o el que traía era peor: ver pdTitle.
   */
  titles?: Partial<Record<'es' | 'en' | 'gl' | 'eu' | 'ca', string>>;
  /**
   * La copia de Internet Archive que se ve: minutos y altura en píxeles del MP4
   * que sirve el reproductor (scripts/fetch-pd-copias.mjs). Puede durar menos
   * que la película (`runtime`): falta metraje o va a otra velocidad.
   */
  copy?: { minutes: number; height: number };
  /**
   * false = no entra en la rotación del cineclub (lib/cineclub.ts). Lo llevan
   * los largos añadidos después de que se anunciaran sesiones: con ellos
   * cambiaría la película de todas las sesiones no fijadas. Se pueden fijar a
   * mano en src/data/cineclub.json.
   */
  cineclub?: false;
  /** Contexto histórico, escrito a mano (de momento, las del cineclub). */
  context_es?: string;
  context_en?: string;
  context_gl?: string;
  context_eu?: string;
  context_ca?: string;
}

/** Calidad de imagen de la copia, en tres escalones que entiende cualquiera. */
export type PdQuality = 'hd' | 'sd' | 'low';

/**
 * Cómo es la copia: duración, calidad y si es bastante más corta que la
 * película (más de un 10 %: unos minutos de diferencia son normales, por
 * créditos o por la velocidad a la que se pasaba el cine mudo). Pura.
 */
export function pdCopyInfo(f: Pick<PdFilm, 'copy' | 'runtime'>): { minutes: number; quality: PdQuality; shorter: boolean } | null {
  if (!f.copy) return null;
  const { minutes, height } = f.copy;
  const quality: PdQuality = height >= 720 ? 'hd' : height >= 480 ? 'sd' : 'low';
  return { minutes, quality, shorter: f.runtime > 0 && minutes < f.runtime * 0.9 };
}

/** Todas, también las programadas: solo para comprobar los datos. */
export const todasPdFilms = data.items as PdFilm[];
/** Las que ya han salido (ver lib/alta.ts): la que usa la web. */
// Las altas de cada jueves se añaden al final del JSON, pero el catálogo
// público mantiene el orden cronológico incluso al cambiar de día.
export const pdFilms = listaDelDia([...todasPdFilms].sort((a, b) => a.year - b.year));

export const pdFilmById = (id: string): PdFilm | undefined => pdFilms.find((f) => f.id === id);

/**
 * Título para enseñar en un idioma. En gallego, euskera y catalán, si TMDB no
 * lo tiene, el castellano: es el título con el que se estrenó aquí y el que se
 * busca. Si tampoco, el de siempre (`title`).
 */
export function pdTitle(f: PdFilm, lang: string): string {
  const t = f.titles ?? {};
  return t[lang as keyof typeof t] ?? (lang === 'gl' || lang === 'eu' || lang === 'ca' ? t.es : undefined) ?? f.title;
}

/** Todos los títulos y el director, para que el buscador encuentre «Potemkin» en cualquier idioma. */
export const pdSearchText = (f: PdFilm): string =>
  [...new Set([f.title, f.original_title, ...Object.values(f.titles ?? {})])].join(' ') + ` ${f.director}`;

// El índice por TMDB es de todas; la comprobación de la fecha va en la búsqueda,
// para que una película programada no aparezca en su ficha de TMDB antes de su día.
const porTmdb = new Map(todasPdFilms.filter((f) => f.tmdbId).map((f) => [f.tmdbId!, f]));
/** La de Cine abierto que corresponde a una ficha de TMDB, si se puede ver entera aquí. */
export const pdFilmByTmdbId = (tmdbId: number): PdFilm | undefined => {
  const f = porTmdb.get(tmdbId);
  return f && publicado(f) ? f : undefined;
};

/**
 * Texto de la insignia de licencia. Dominio público (y CC0, que es su
 * equivalente) usan la etiqueta traducida; las Creative Commons se escriben
 * con su código, que es universal y no se traduce.
 */
export function pdLicenseLabel(license: PdLicense | undefined, t: (k: 'cinema.publicDomain' | 'cinema.ccby') => string): string {
  if (!license || license === 'pd' || license === 'cc0') return t('cinema.publicDomain');
  if (license === 'cc-by') return t('cinema.ccby');
  return `${t('cinema.ccby')} · ${license.slice(3).toUpperCase()}`;
}

export const pdIsShort = (f: PdFilm): boolean => f.runtime > 0 && f.runtime < PD_SHORT_MAX;

export const pdDecade = (f: PdFilm): number => Math.floor(f.year / 10) * 10;

/**
 * Páginas propias por tipo y por década (/cinema/tipo/horror, /cinema/decada/1920).
 *
 * Los filtros del listado guardan su estado en `?tipo=`, y Google no trata eso
 * como páginas distintas: «películas de terror clásicas gratis» o «cine mudo
 * online» no tenían dónde caer. Además de los tipos, «muda» y «corto» tienen
 * página porque son de lo que más se busca. Por debajo de PD_GROUP_MIN no se
 * crea: una página con una o dos películas es contenido pobre para un buscador.
 */
export const PD_GROUP_MIN = 3;
export const PD_EXTRA_KINDS = ['silent', 'short'] as const;
export type PdKind = PdTag | (typeof PD_EXTRA_KINDS)[number];

export function pdByKind(kind: PdKind, all: PdFilm[] = pdFilms): PdFilm[] {
  if (kind === 'silent') return all.filter((f) => !f.sound);
  if (kind === 'short') return all.filter(pdIsShort);
  return all.filter((f) => f.tags.includes(kind));
}

/** Tipos con página propia, en el orden de PD_TAGS y luego muda y corto. */
export const pdKinds = (all: PdFilm[] = pdFilms): PdKind[] =>
  [...PD_TAGS, ...PD_EXTRA_KINDS].filter((k) => pdByKind(k, all).length >= PD_GROUP_MIN);

/** Décadas con página propia, de la más antigua a la más reciente. */
export const pdDecades = (all: PdFilm[] = pdFilms): number[] =>
  [...new Set(all.map(pdDecade))].filter((d) => all.filter((f) => pdDecade(f) === d).length >= PD_GROUP_MIN).sort((a, b) => a - b);

/** Clave de i18n con el nombre del tipo (los tipos de PD_TAGS y los dos extra). */
export const pdKindLabelKey = (kind: PdKind): string =>
  (PD_EXTRA_KINDS as readonly string[]).includes(kind) ? `cinema.kind.${kind}` : `cinema.tag.${kind}`;

export const pdKindPath = (kind: PdKind) => `cinema/tipo/${kind}`;
export const pdDecadePath = (decade: number) => `cinema/decada/${decade}`;

/**
 * Otras de Cine abierto para ver después de esta. Puntúa lo que se suele
 * buscar al acabar una película: el mismo director, el mismo tipo, la misma
 * época. Lo imprescindible desempata.
 */
export function pdRelated(film: PdFilm, n = 4, all: PdFilm[] = pdFilms): PdFilm[] {
  const directores = new Set(film.director.split(',').map((d) => d.trim()));
  const puntos = (o: PdFilm): number => {
    let p = 0;
    if (o.director.split(',').some((d) => directores.has(d.trim()))) p += 5;
    p += o.tags.filter((t) => film.tags.includes(t)).length * 2;
    const distancia = Math.abs(o.year - film.year);
    if (distancia <= 5) p += 2;
    else if (distancia <= 15) p += 1;
    if (o.country === film.country) p += 0.5;
    if (o.sound === film.sound) p += 0.5;
    if (o.essential) p += 0.25;
    return p;
  };
  return all
    .filter((o) => o.id !== film.id)
    .map((o) => ({ o, p: puntos(o) }))
    .sort((a, b) => b.p - a.p || Math.abs(a.o.year - film.year) - Math.abs(b.o.year - film.year))
    .slice(0, n)
    .map((x) => x.o);
}

/** Duración en ISO 8601 (la que piden los datos estructurados): 94 → PT1H34M. */
export function pdIsoDuration(min: number): string {
  if (!min || min < 0) return 'PT0M';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `PT${h ? `${h}H` : ''}${m || !h ? `${m}M` : ''}`;
}

/**
 * Datos estructurados para buscadores: la película (Movie) con el vídeo que se
 * puede ver entero aquí (VideoObject). Con esto, Google puede enseñar la ficha
 * como vídeo en los resultados, y es lo que más gente nueva puede traer a la
 * sección con más tráfico de la web.
 */
export function pdVideoLd(film: PdFilm, opts: { pageUrl: string; thumbUrl: string; description: string; inLanguage?: string; title?: string }): object {
  const nombre = opts.title ?? film.title;
  const directores = film.director.split(',').map((name) => ({ '@type': 'Person', name: name.trim() }));
  const video: Record<string, unknown> = {
    '@type': 'VideoObject',
    '@id': `${opts.pageUrl}#video`,
    name: nombre,
    description: opts.description,
    thumbnailUrl: [opts.thumbUrl],
    duration: pdIsoDuration(film.runtime),
    embedUrl: pdEmbedUrl(pdIaId(film)),
    url: opts.pageUrl,
    isFamilyFriendly: true,
  };
  // uploadDate es obligatorio para Google; sin fecha, mejor no prometer el vídeo.
  if (film.published) video.uploadDate = film.published;
  if (film.language) video.inLanguage = film.language;
  return {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: nombre,
    ...(film.original_title && film.original_title !== nombre ? { alternateName: film.original_title } : {}),
    description: opts.description,
    image: opts.thumbUrl,
    url: opts.pageUrl,
    dateCreated: String(film.year),
    duration: pdIsoDuration(film.runtime),
    director: directores.length === 1 ? directores[0] : directores,
    countryOfOrigin: film.country,
    genre: film.tags,
    isAccessibleForFree: true,
    ...(pdLicenseUrl(film.license) ? { license: pdLicenseUrl(film.license) } : {}),
    ...(film.published ? { video } : {}),
  };
}

/**
 * El vídeo de pdVideoLd como bloque propio. Dentro de Movie, Google no siempre
 * lo toma por el vídeo de la página y la película no sale en la pestaña de
 * vídeos; suelto (con el mismo @id, para que se sepa que es el mismo) sí.
 */
export function pdVideoObjectLd(movie: object): object | null {
  const video = (movie as { video?: Record<string, unknown> }).video;
  return video ? { '@context': 'https://schema.org', ...video } : null;
}

/**
 * URL de la licencia, solo para dominio público y CC0. De las Creative Commons
 * no sabemos la versión exacta de cada copia (3.0, 4.0…), y una URL de licencia
 * equivocada es peor que ninguna.
 */
export function pdLicenseUrl(license?: PdLicense): string | null {
  if (!license || license === 'pd') return 'https://creativecommons.org/publicdomain/mark/1.0/';
  if (license === 'cc0') return 'https://creativecommons.org/publicdomain/zero/1.0/';
  return null;
}

/** Ruta de la ficha completa (TMDB), donde se puede guardar y puntuar. Null si no hay. */
export const pdFilmPath = (f: PdFilm): string | null => (f.tmdbId ? `film/${filmSlug(f.tmdbId, f.title)}` : null);

/** Imagen local (fotograma a 800 px, de scripts/fetch-pd.mjs); no toca TMDB ni archive.org en runtime. */
export const pdThumbUrl = (id: string) => `/cinema/${id}.webp`;
/** Reproductor incrustable de Internet Archive. */
/** El ítem de Internet Archive que se ve (ver `ia` en PdFilm). */
export const pdIaId = (f: Pick<PdFilm, 'id' | 'ia'>): string => f.ia ?? f.id;

export const pdEmbedUrl = (id: string) => `https://archive.org/embed/${id}`;
/** Página pública del ítem en Internet Archive. */
export const pdIaUrl = (id: string) => `https://archive.org/details/${id}`;
