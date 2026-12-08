import type { APIRoute } from 'astro';
import { z } from 'zod';
import { followPerson, isFollowingPerson, unfollowPerson } from '../../../lib/personfollow';
import { rateLimit } from '../../../lib/ratelimit';

export const prerender = false;

/**
 * Seguir a una persona desde su ficha (9-12-2026).
 *  GET    ?id=N        → { following }  (sin sesión: { following: false, login: true })
 *  POST   { id, name } → empieza a seguirla
 *  DELETE ?id=N        → deja de seguirla
 * La ficha de persona se cachea para visitantes, así que el estado del botón se
 * pide aquí desde el navegador.
 */
const idParam = (url: URL) => {
  const n = Number(url.searchParams.get('id'));
  return Number.isInteger(n) && n > 0 ? n : null;
};
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export const GET: APIRoute = async ({ locals, url }) => {
  const id = idParam(url);
  if (!id) return json({ error: 'invalid' }, 400);
  if (!locals.user) return json({ following: false, login: true });
  return json({ following: await isFollowingPerson(locals.user.id, id) });
};

const body = z.object({ id: z.number().int().positive(), name: z.string().trim().min(1).max(120) });

export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.user) return json({ error: 'unauthorized' }, 401);
  if (!rateLimit(`person-follow:${locals.user.id}`, 30, 60_000)) return json({ error: 'rate_limited' }, 429);
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'invalid' }, 400);
  const r = await followPerson(locals.user.id, parsed.data.id, parsed.data.name);
  return r === 'full' ? json({ error: 'full' }, 409) : json({ following: true });
};

export const DELETE: APIRoute = async ({ locals, url }) => {
  if (!locals.user) return json({ error: 'unauthorized' }, 401);
  const id = idParam(url);
  if (!id) return json({ error: 'invalid' }, 400);
  await unfollowPerson(locals.user.id, id);
  return json({ following: false });
};
