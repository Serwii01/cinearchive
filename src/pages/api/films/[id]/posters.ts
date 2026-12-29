import type { APIRoute } from 'astro';
import { getFilmPosters } from '../../../../lib/tmdb';
import { rateLimit, clientIp, tooMany } from '../../../../lib/ratelimit';

export const prerender = false;

export const GET: APIRoute = async ({ params, request }) => {
  if (!rateLimit(`posters:${clientIp(request)}`, 30, 60_000)) return tooMany(20);
  const tmdbId = Number(params.id);
  if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) return Response.json({ error: 'invalid' }, { status: 400 });
  try {
    const posters = await getFilmPosters(tmdbId);
    return Response.json(posters, { headers: { 'Cache-Control': 'public, max-age=21600' } });
  } catch {
    return Response.json({ error: 'tmdb_unavailable' }, { status: 502 });
  }
};
