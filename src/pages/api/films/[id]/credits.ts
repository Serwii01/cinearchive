import type { APIRoute } from 'astro';
import { getFullCredits } from '../../../../lib/credits';
import { rateLimit, clientIp, tooMany } from '../../../../lib/ratelimit';

export const prerender = false;

/**
 * GET /api/films/:id/credits — reparto y equipo completos, para «Ver todo el
 * reparto» de la ficha (lib/credits.ts). Se pide al abrirlo, no al cargar la
 * ficha: la mayoría de visitas no lo miran y algunas películas tienen cientos.
 */
export const GET: APIRoute = async ({ params, request }) => {
  if (!rateLimit(`credits:${clientIp(request)}`, 30, 60_000)) return tooMany(20);
  const tmdbId = Number(params.id);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) return Response.json({ error: 'invalid' }, { status: 400 });
  try {
    const credits = await getFullCredits(tmdbId);
    return Response.json(credits, { headers: { 'Cache-Control': 'public, max-age=21600' } });
  } catch {
    return Response.json({ error: 'tmdb_unavailable' }, { status: 502 });
  }
};
