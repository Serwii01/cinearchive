import type { APIRoute } from 'astro';
import { getFilm } from '../../../lib/films';
import { getBandaSonora, quiereBandaSonora, titulosDeBusqueda } from '../../../lib/soundtrack';
import { rateLimit, clientIp, tooMany } from '../../../lib/ratelimit';

export const prerender = false;

/**
 * GET /api/soundtrack?tmdb=27205 — enlaces a la banda sonora (lib/soundtrack.ts).
 * Lo pide la ficha al llegar a «Datos curiosos»: la ficha ya pinta enlaces de
 * búsqueda y esto los cambia por los directos que se encuentren. Solo se pasa
 * el id: título, compositor e IMDb salen de nuestra caché de TMDB, no del
 * navegador.
 */
export const GET: APIRoute = async ({ url, request }) => {
  if (!rateLimit(`soundtrack:${clientIp(request)}`, 30, 60_000)) return tooMany(20);
  const tmdbId = Number(url.searchParams.get('tmdb'));
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) return Response.json({ error: 'invalid' }, { status: 400 });
  try {
    const { tmdb, titles } = await getFilm(tmdbId, 'es');
    const compositores = (tmdb.credits?.crew ?? []).filter((c) => c.job === 'Original Music Composer').map((c) => c.name).slice(0, 3);
    const year = Number(tmdb.release_date?.slice(0, 4)) || null;
    if (!quiereBandaSonora(year, compositores.length)) return Response.json({ album: null, escuchar: {}, disco: {} });
    const bso = await getBandaSonora(tmdbId, {
      imdb: tmdb.imdb_id ?? null,
      titulos: titulosDeBusqueda(tmdb.original_title, tmdb.title, titles?.en),
      year,
      compositores,
    });
    return Response.json(bso, { headers: { 'Cache-Control': 'public, max-age=86400' } });
  } catch (e) {
    // Una película que TMDB no conoce no es un fallo nuestro: 404, y que el
    // navegador lo recuerde un día en vez de volver a preguntar a TMDB.
    if (e instanceof Error && e.message.includes('TMDB 404')) {
      return Response.json({ error: 'not_found' }, { status: 404, headers: { 'Cache-Control': 'public, max-age=86400' } });
    }
    return Response.json({ error: 'unavailable' }, { status: 502 });
  }
};
