import type { APIRoute } from 'astro';
import data from '../../../data/atlascountries.json';
import { languages, normalizeLang, localizePath, type Lang } from '../../../i18n/ui';
import { curatedFilms, type RawCuratedFilm } from '../../../lib/curated';
import { regionName } from '../../../lib/countrynames';
import { posterUrl } from '../../../lib/tmdb';

// Estático: se genera en el build, uno por idioma. El atlas lo pide la primera
// vez que se pasa por un país sin movimiento; así la página no carga 175
// tarjetas que casi nadie abre.
export const prerender = true;

export function getStaticPaths() {
  return (Object.keys(languages) as Lang[]).map((lang) => ({ params: { lang } }));
}

const RAW = (data as { countries: Record<string, { n: number; films: RawCuratedFilm[] }> }).countries;

export const GET: APIRoute = ({ params }) => {
  const lang = normalizeLang(params.lang);
  const out: Record<string, { name: string; n: number; films: { title: string; year: number; poster: string | null; href: string }[] }> = {};
  for (const [iso, c] of Object.entries(RAW)) {
    out[iso] = {
      name: regionName(iso, lang),
      n: c.n,
      films: curatedFilms(c.films, lang).map((f) => ({
        title: f.title,
        year: f.year,
        poster: posterUrl(f.poster, 'w185'),
        href: localizePath(lang, f.path),
      })),
    };
  }
  return Response.json(out);
};
