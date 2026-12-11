import type { APIRoute } from 'astro';
import { z } from 'zod';
import { todayNumber } from '../../../lib/games';
import { JUEGOS, apuntaPartida, partidaValida, resumenJuegos } from '../../../lib/partidas';
import { rateLimit } from '../../../lib/ratelimit';

export const prerender = false;

const unauthorized = () => Response.json({ error: 'unauthorized' }, { status: 401 });

/** GET — cifras, insignias y clasificación de la semana (lib/partidas.ts). */
export const GET: APIRoute = async ({ locals }) => {
  if (!locals.user) return unauthorized();
  const datos = await resumenJuegos(locals.user.id, todayNumber());
  return Response.json(datos, { headers: { 'Cache-Control': 'private, no-store' } });
};

const schema = z.object({
  game: z.enum(JUEGOS),
  // Nota no tiene reto del día: el día lo pone el servidor.
  day: z.number().int().optional(),
  solved: z.boolean(),
  score: z.number().int(),
});

/**
 * POST — apunta el resultado de un reto al terminarlo. Los juegos son páginas
 * estáticas que no saben si hay sesión: sin cuenta, 204 y nada que apuntar (un
 * 401 saldría como error en la consola de cada partida anónima).
 */
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.user) return new Response(null, { status: 204 });
  if (!rateLimit(`games:apunta:${locals.user.id}`, 60, 60_000)) return Response.json({ error: 'rate_limited' }, { status: 429 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid' }, { status: 400 });
  const hoy = todayNumber();
  const p = { ...parsed.data, day: parsed.data.game === 'nota' ? hoy : (parsed.data.day ?? -1) };
  if (!partidaValida(p, hoy)) return Response.json({ error: 'invalid' }, { status: 400 });
  await apuntaPartida(locals.user.id, p);
  return Response.json({ ok: true });
};
