import data from '../data/library.json';
import { listaDelDia, type ConAlta } from './alta';

/** Texto de cine en dominio público alojado en Internet Archive. */
export interface Book extends ConAlta {
  id: string;
  title: string;
  author: string;
  year: number;
  lang: string;
  blurb_es: string;
  blurb_en: string;
  /** 'title': la imagen es la portadilla, no la tapa (ver scripts/fetch-library.mjs). */
  cover?: 'title';
}

export const books = listaDelDia(data.items as Book[]);

export const bookById = (id: string): Book | undefined => books.find((b) => b.id === id);

/** Portada local a 600 px (de scripts/fetch-library.mjs); no toca archive.org en runtime. */
export const bookCoverUrl = (id: string) => `/library/${id}.webp`;
/** Visor BookReader incrustable de Internet Archive. */
export const bookEmbedUrl = (id: string) => `https://archive.org/embed/${id}`;
/** Página pública del ítem en Internet Archive. */
export const bookIaUrl = (id: string) => `https://archive.org/details/${id}`;
