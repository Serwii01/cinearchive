// Constructores de datos estructurados (JSON-LD, schema.org). Devuelven objetos planos
// que BaseLayout serializa en <script type="application/ld+json">. Todas las URLs deben
// ser absolutas: las páginas las resuelven con new URL(path, Astro.site).

import type { Lang, UIKey } from '../i18n/ui';

type Json = Record<string, unknown>;

const filmLists = new Map<Lang, Intl.ListFormat>();

/** La ficha se identifica por título y año incluso si cambia de plataforma.
 * BaseLayout añade la marca. Se priorizan datos propios de la película antes
 * de las plataformas y se usa la sinopsis si no hay disponibilidad. */
export function filmMeta(opts: {
  lang: Lang;
  t: (key: UIKey) => string;
  title: string;
  year: string;
  director: string | null;
  cast: string[];
  country: string;
  platforms: string[];
  overview?: string | null;
}) {
  const { t, lang, director, country } = opts;
  const title = opts.year ? `${opts.title} (${opts.year})` : opts.title;
  let list = filmLists.get(lang);
  if (!list) {
    list = new Intl.ListFormat(lang, { type: 'conjunction' });
    filmLists.set(lang, list);
  }
  const pair = (names: string[]) => list.format([...new Set(names.map(s => s.trim()).filter(Boolean))].slice(0, 2));
  const actors = pair(opts.cast);
  // Si figuran Netflix y Netflix Standard with Ads, basta con la primera.
  // Si solo está disponible un plan concreto, conservamos su nombre completo.
  const names = opts.platforms.map(name => name.trim()).filter(Boolean);
  const platforms = pair(names.filter(name => !names.some(base => name.startsWith(base + ' '))));
  const description = [
    director ? t('film.seoDirected').replace('{title}', () => title).replace('{director}', () => director) : title + '.',
    actors && t('film.seoCast').replace('{cast}', () => actors),
    platforms
      ? t('film.seoWatch').replace('{country}', () => country).replace('{list}', () => platforms)
      : opts.overview,
  ].filter(Boolean).join(' ');
  return { title, description };
}

/**
 * WebSite + cuadro de búsqueda de sitio (sitelinks searchbox) para la home.
 *
 * Google saca de aquí el nombre del sitio que pone encima de cada resultado.
 * Cuando no se fía de él enseña el dominio, y salía «cinearchive.es» dos veces
 * (nombre y URL). `alternateName` le da las otras formas en que se escribe,
 * que es lo que su guía pide para reconocer el nombre como el de la web.
 */
export function websiteLd(opts: { url: string; name: string; alternateName?: string[]; searchUrl: string }): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: opts.url,
    name: opts.name,
    ...(opts.alternateName?.length ? { alternateName: opts.alternateName } : {}),
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${opts.searchUrl}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/** Organización responsable del sitio (logo para el knowledge panel). */
export function organizationLd(opts: { url: string; name: string; logo: string; sameAs?: string[] }): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    url: opts.url,
    name: opts.name,
    logo: opts.logo,
    // Perfiles oficiales en redes: así los buscadores los asocian a la web.
    ...(opts.sameAs?.length ? { sameAs: opts.sameAs } : {}),
  };
}

/** Una persona con enlace a su ficha, para director y actor. */
export interface LdPerson {
  name: string;
  url?: string | null;
}

function personRef(p: LdPerson): Json {
  return p.url ? { '@type': 'Person', name: p.name, url: p.url } : { '@type': 'Person', name: p.name };
}

/**
 * Ficha de película. Los campos vacíos/nulos se omiten para no emitir datos falsos.
 *
 * La nota es la de Cine Archive (lib/community.ts), en estrellas de 0,5 a 5.
 * Antes se declaraba la de TMDB, y Google no admite estrellas sacadas de otra
 * web: puede quitar los resultados enriquecidos de todo el sitio.
 */
export function movieLd(opts: {
  url: string;
  name: string;
  alternateName?: string | null;
  image?: string | null;
  description?: string | null;
  datePublished?: string | null;
  genres?: string[];
  directors?: LdPerson[];
  actors?: LdPerson[];
  runtimeMin?: number | null;
  ratingValue?: number | null;
  ratingCount?: number | null;
  inLanguage?: string;
}): Json {
  const ld: Json = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    url: opts.url,
    name: opts.name,
  };
  if (opts.alternateName && opts.alternateName !== opts.name) ld.alternateName = opts.alternateName;
  if (opts.image) ld.image = opts.image;
  if (opts.description) ld.description = opts.description;
  if (opts.datePublished) ld.datePublished = opts.datePublished;
  if (opts.genres && opts.genres.length) ld.genre = opts.genres;
  if (opts.directors?.length) ld.director = opts.directors.map(personRef);
  if (opts.actors?.length) ld.actor = opts.actors.map(personRef);
  if (opts.runtimeMin && opts.runtimeMin > 0) ld.duration = `PT${opts.runtimeMin}M`;
  if (opts.inLanguage) ld.inLanguage = opts.inLanguage;
  if (opts.ratingValue && opts.ratingCount && opts.ratingCount > 0) {
    ld.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(opts.ratingValue.toFixed(1)),
      ratingCount: opts.ratingCount,
      bestRating: 5,
      worstRating: 0.5,
    };
  }
  return ld;
}

/** Ficha de persona (director, intérprete). */
export function personLd(opts: {
  url: string;
  name: string;
  alternateName?: string | null;
  image?: string | null;
  description?: string | null;
  birthDate?: string | null;
  deathDate?: string | null;
  birthPlace?: string | null;
}): Json {
  const ld: Json = { '@context': 'https://schema.org', '@type': 'Person', url: opts.url, name: opts.name };
  if (opts.alternateName && opts.alternateName !== opts.name) ld.alternateName = opts.alternateName;
  if (opts.image) ld.image = opts.image;
  if (opts.description) ld.description = opts.description;
  if (opts.birthDate) ld.birthDate = opts.birthDate;
  if (opts.deathDate) ld.deathDate = opts.deathDate;
  if (opts.birthPlace) ld.birthPlace = { '@type': 'Place', name: opts.birthPlace };
  return ld;
}

/**
 * Reseña de una persona registrada sobre una película. Sin nota ni texto no
 * hay reseña que declarar (null).
 */
export function reviewLd(opts: {
  url: string;
  author: { name: string; url: string };
  film: { name: string; url: string; image?: string | null; datePublished?: string | null; directors?: LdPerson[] };
  rating?: number | null;
  body?: string | null;
  datePublished?: string | null;
  inLanguage?: string;
}): Json | null {
  if (opts.rating == null && !opts.body) return null;
  const movie: Json = { '@type': 'Movie', name: opts.film.name, url: opts.film.url };
  if (opts.film.image) movie.image = opts.film.image;
  if (opts.film.datePublished) movie.datePublished = opts.film.datePublished;
  if (opts.film.directors?.length) movie.director = opts.film.directors.map(personRef);
  const ld: Json = {
    '@context': 'https://schema.org',
    '@type': 'Review',
    url: opts.url,
    itemReviewed: movie,
    author: { '@type': 'Person', name: opts.author.name, url: opts.author.url },
  };
  if (opts.rating != null) ld.reviewRating = { '@type': 'Rating', ratingValue: opts.rating, bestRating: 5, worstRating: 0.5 };
  if (opts.body) ld.reviewBody = opts.body;
  if (opts.datePublished) ld.datePublished = opts.datePublished;
  if (opts.inLanguage) ld.inLanguage = opts.inLanguage;
  return ld;
}

/** Lista ordenada de películas (la cartelera de estrenos). */
export function itemListLd(opts: { name: string; items: { name: string; url: string }[] }): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: opts.name,
    itemListElement: opts.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: it.url })),
  };
}

/** Página de preguntas frecuentes. */
export function faqLd(items: { question: string; answer: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.question,
      acceptedAnswer: { '@type': 'Answer', text: it.answer },
    })),
  };
}

/** Migas de pan para el SERP. `items` en orden raíz → actual. */
export function breadcrumbLd(items: { name: string; url: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** Artículo/dosier editorial. */
export function articleLd(opts: {
  url: string;
  headline: string;
  description?: string | null;
  image?: string | null;
  inLanguage?: string;
}): Json {
  const ld: Json = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: opts.url,
    headline: opts.headline,
  };
  if (opts.description) ld.description = opts.description;
  if (opts.image) ld.image = opts.image;
  if (opts.inLanguage) ld.inLanguage = opts.inLanguage;
  return ld;
}

/**
 * Libro de la Biblioteca: se lee entero aquí, gratis, porque es de dominio
 * público. `bookFormat: EBook` y el acceso libre son lo que distingue esta
 * página de una ficha de librería.
 */
export function bookLd(opts: {
  url: string;
  name: string;
  author: string;
  year: number;
  inLanguage: string;
  description: string;
  image: string;
  sameAs: string;
}): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    url: opts.url,
    name: opts.name,
    author: { '@type': 'Person', name: opts.author },
    datePublished: String(opts.year),
    inLanguage: opts.inLanguage,
    description: opts.description,
    image: opts.image,
    bookFormat: 'https://schema.org/EBook',
    isAccessibleForFree: true,
    license: 'https://creativecommons.org/publicdomain/mark/1.0/',
    // El ítem original en Internet Archive: dice a los buscadores que es la
    // misma obra, no una copia que compite con él.
    sameAs: opts.sameAs,
  };
}

/** Número de una revista o un periódico de la Hemeroteca, con la cabecera a la que pertenece. */
export function publicationIssueLd(opts: {
  url: string;
  title: string;
  issue: string;
  year: number;
  periodical: 'magazine' | 'newspaper';
  publisher?: string;
  inLanguage: string;
  description: string;
  image: string;
  sameAs: string;
}): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'PublicationIssue',
    url: opts.url,
    name: `${opts.title} — ${opts.issue}`,
    issueNumber: opts.issue,
    datePublished: String(opts.year),
    inLanguage: opts.inLanguage,
    description: opts.description,
    image: opts.image,
    isAccessibleForFree: true,
    sameAs: opts.sameAs,
    isPartOf: {
      '@type': opts.periodical === 'newspaper' ? 'Newspaper' : 'Periodical',
      name: opts.title,
      ...(opts.publisher ? { publisher: { '@type': 'Organization', name: opts.publisher } } : {}),
    },
  };
}

/** Glosario: un conjunto de términos con su definición. */
export function definedTermSetLd(opts: {
  url: string;
  name: string;
  description: string;
  inLanguage: string;
  terms: { name: string; description: string }[];
}): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': opts.url,
    url: opts.url,
    name: opts.name,
    description: opts.description,
    inLanguage: opts.inLanguage,
    hasDefinedTerm: opts.terms.map((term) => ({
      '@type': 'DefinedTerm',
      name: term.name,
      description: term.description,
      inDefinedTermSet: opts.url,
    })),
  };
}

/**
 * Descripción para la meta description: espacios limpios, sin « ,» y como
 * mucho ~160 caracteres, cortada en una palabra y con «…». Google corta hacia
 * los 155–160 y lo que pasa de ahí no se ve: mejor que el corte sea nuestro.
 */
export function metaDescription(text: string, max = 160): string {
  const limpio = text.replace(/\s+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max - 1);
  const espacio = corte.lastIndexOf(' ');
  return `${(espacio > max * 0.6 ? corte.slice(0, espacio) : corte).replace(/[\s,.;:·—-]+$/, '')}…`;
}
