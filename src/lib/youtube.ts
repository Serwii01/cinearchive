import data from '../data/youtube.json';
import { listaDelDia, type ConAlta } from './alta';
import type { Lang } from '../i18n/ui';

/**
 * Películas completas en YouTube (src/data/youtube.json). Solo las que sube
 * quien tiene los derechos (el estudio, una filmoteca, el propio autor) o las
 * de dominio público: incrustar una subida pirata sabiendo que lo es también
 * cuenta como infracción en la UE (sentencia GS Media), y además desaparecen
 * sin avisar. Lo de dominio público alojado en Internet Archive va en Cine
 * abierto (pdfilms.json), no aquí.
 */
export interface PeliYoutube extends ConAlta {
  tmdbId: number;
  /** Solo para quien lee el JSON; la ficha usa el título de TMDB. */
  titulo?: string;
  /** El código de once caracteres de `watch?v=`. */
  video: string;
  /** Quién la subió, tal como se enseña («Mosfilm», «NFB»). */
  canal: string;
  /**
   * Idiomas de los subtítulos (ISO 639-1). Los de Mosfilm van grabados en la
   * imagen, una subida por idioma: por eso se apunta la versión elegida.
   */
  subtitulos: string[];
  /** Muda o sin diálogos: no hacen falta subtítulos. */
  sinDialogos?: boolean;
  // De aquí abajo lo rellena scripts/fetch-youtube.mjs desde TMDB, para que
  // el listado de Cine abierto no pida más de cien fichas al rehacerse.
  title_en?: string;
  original?: string;
  year?: number | null;
  director?: string | null;
  runtime?: number | null;
  backdrop?: string | null;
  poster?: string | null;
}

/** Un id de vídeo de YouTube: once caracteres de base64 para URL. */
export const videoValido = (v: string): boolean => /^[A-Za-z0-9_-]{11}$/.test(v);

// Las altas programadas, como en Cine abierto: el proceso vive días entre despliegues.
export const pelisYoutube: PeliYoutube[] = listaDelDia((data.items as PeliYoutube[]).filter((p) => videoValido(p.video)));

export function youtubeDe(tmdbId: number): PeliYoutube | undefined {
  return pelisYoutube.find((p) => p.tmdbId === tmdbId);
}

const cirilico = (s: string) => /[Ѐ-ӿ]/.test(s);

/**
 * El título para la tarjeta: el inglés en /en y, en el resto, el castellano.
 * TMDB no tiene título en castellano de muchas soviéticas y da el original en
 * cirílico: entonces va el inglés, que se puede leer.
 */
export function ytTitulo(p: PeliYoutube, lang: Lang): string {
  const es = p.titulo ?? '';
  const en = p.title_en ?? '';
  if (lang === 'en') return en || es;
  return es && !(cirilico(es) && en && !cirilico(en)) ? es : en || es;
}

/** Con subtítulos en castellano: lo primero que busca quien llega a la web. */
export const enCastellano = (p: PeliYoutube): boolean => p.subtitulos.includes('es');

/**
 * «castellano e inglés» en el idioma de la página. Los nombres salen de Intl,
 * que ya los trae en los cinco idiomas: así un idioma nuevo de subtítulos no
 * pide tocar el diccionario.
 */
export function idiomasTexto(codigos: string[], lang: Lang): string {
  const nombres = new Intl.DisplayNames([lang], { type: 'language' });
  return new Intl.ListFormat(lang).format(codigos.map((c) => nombres.of(c) ?? c));
}
