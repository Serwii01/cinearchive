import type { APIRoute } from 'astro';
import { getFilmArchive } from '../../../../lib/tmdb';
import { rateLimit, clientIp, tooMany } from '../../../../lib/ratelimit';

export const prerender = false;

export const GET: APIRoute = async ({ params, request }) => {
  if (!rateLimit(`archive:${clientIp(request)}`, 30, 60_000)) return tooMany(20);
  const tmdbId = Number(params.id);
  if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) return Response.json({ error: 'invalid' }, { status: 400 });
  try {
    const archive = await getFilmArchive(tmdbId);
    return Response.json(archive, { headers: { 'Cache-Control': 'public, max-age=21600' } });
  } catch {
    return Response.json({ error: 'tmdb_unavailable' }, { status: 502 });
  }
};
