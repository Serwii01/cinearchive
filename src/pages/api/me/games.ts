import type { APIRoute } from 'astro';
import { z } from 'zod';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../../db/client';
import { gameProgress, gameResults } from '../../../db/schema';
import { normalizeLang } from '../../../i18n/ui';
import { todayNumber } from '../../../lib/games';
import { JUEGOS, apuntaPartida, cifras, resumenJuegos, type Partida } from '../../../lib/partidas';
import { comprobarEstado } from '../../../lib/progreso-juegos';
import { rateLimit } from '../../../lib/ratelimit';

export const prerender = false;
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const juego = z.enum(JUEGOS);

export const GET: APIRoute = async ({ locals, url }) => {
  const userId = locals.user?.id;
  if (!userId) return reply({ authenticated: false }, url.searchParams.has('game') ? 200 : 401);
  const day = todayNumber();
  if (!url.searchParams.has('game')) return reply(await resumenJuegos(userId, day));
  const parsed = juego.safeParse(url.searchParams.get('game'));
  if (!parsed.success) return reply({ error: 'invalid' }, 400);
  const game = parsed.data;
  const [progress] = await db.select().from(gameProgress).where(and(eq(gameProgress.userId, userId),
    eq(gameProgress.game, game), eq(gameProgress.day, day)));
  const rows = await db.select({ game: gameResults.game, score: gameResults.score, solved: gameResults.solved, day: gameResults.day })
    .from(gameResults).where(and(eq(gameResults.userId, userId), eq(gameResults.game, game))) as Partida[];
  const c = cifras(rows, day)[game];
  const stats = { played: c.jugadas, wins: c.aciertos, streak: c.racha, best: c.mejor ?? c.mejorRacha,
    last: rows.reduce((last, r) => Math.max(last, r.day), 0), total: rows.reduce((sum, r) => sum + r.score, 0) };
  return reply({ authenticated: true, userId, stats, day, revision: progress?.revision ?? 0, state: progress?.state });
};

const schema = z.object({ userId: z.string(), game: juego, day: z.number().int(),
  revision: z.number().int().nonnegative().max(1_000_000), lang: z.string().max(5), state: z.unknown() });

export const POST: APIRoute = async ({ locals, request }) => {
  const userId = locals.user?.id;
  if (!userId) return reply({ error: 'unauthorized' }, 401);
  if (!rateLimit(`games:apunta:${userId}`, 120, 60_000)) return reply({ error: 'rate_limited' }, 429);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ error: 'invalid' }, 400);
  const { game, day, revision, lang } = parsed.data;
  const today = todayNumber();
  if (parsed.data.userId !== userId || day < today - 1 || day > today) return reply({ error: 'conflict' }, 409);
  let progress;
  try {
    progress = comprobarEstado(game, day, parsed.data.state, normalizeLang(lang));
  } catch {
    return reply({ error: 'invalid' }, 400);
  }
  const { state, done, solved, score } = progress;
  // Una pestaña antigua no puede borrar avances ni modificar una partida cerrada.
  const saved = await db.transaction(async tx => {
    const updated = await tx.insert(gameProgress).values({ userId, game, day, state, done, revision: revision + 1 })
      .onConflictDoUpdate({
        target: [gameProgress.userId, gameProgress.game],
        set: { day, state, done, revision: revision + 1 },
        setWhere: sql`${gameProgress.day} < ${day} or (${gameProgress.day} = ${day} and not ${gameProgress.done} and ${gameProgress.revision} = ${revision})`,
      }).returning({ revision: gameProgress.revision });
    if (!updated.length) return false;
    if (done) await apuntaPartida(userId, { game, day, solved, score }, tx);
    return true;
  });
  return saved ? reply({ ok: true }) : reply({ error: 'conflict' }, 409);
};
