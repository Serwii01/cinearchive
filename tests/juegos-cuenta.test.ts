import { expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { inArray } from 'drizzle-orm';
import { db } from '../src/db/client';
import { follows, profile, user } from '../src/db/schema';
import { GET, POST } from '../src/pages/api/me/games';
import { todayNumber } from '../src/lib/games';
import { repartoFilmId } from '../src/lib/gamepool';

// Prueba de integración optativa, exclusivamente en PostgreSQL local de pruebas.
const local = process.env.TEST_JUEGOS_DB === '1' && new URL(process.env.DATABASE_URL!).hostname === '127.0.0.1';
it.runIf(local)('reanuda, evita sobrescrituras y limita la tabla a seguimientos aceptados', async () => {
  const ids = [randomUUID(), randomUUID(), randomUUID()];
  const [yo, amigo, pendiente] = ids;
  const day = todayNumber();
  const game = 'reparto';
  const route = 'http://localhost/api/me/games';
  const ctx = (id?: string) => ({ user: id ? { id } : null });
  const read = async (id?: string, summary = false) => (await GET({
    locals: ctx(id), url: new URL(route + (summary ? '' : '?game=' + game)),
  } as unknown as Parameters<typeof GET>[0])).json();
  const write = (id: string, revision: number, done: boolean, owner = id) => POST({
    locals: ctx(id), request: new Request(route, { method: 'POST', body: JSON.stringify({
      game, day, userId: owner, revision, lang: 'es', state: { guesses: [null], winner: done ? repartoFilmId({ day }) : undefined },
    }) }),
  } as unknown as Parameters<typeof POST>[0]);
  try {
    await db.insert(user).values(ids.map(id => ({ id, name: id, email: id + '@example.invalid' })));
    await db.insert(profile).values(ids.map(userId => ({ userId, username: userId.slice(0, 10) })));
    await db.insert(follows).values([{ followerId: yo, followingId: amigo, status: 'accepted' }, { followerId: yo, followingId: pendiente, status: 'pending' }]);
    expect(await read()).toEqual({ authenticated: false });
    expect((await write(yo, 0, false)).status).toBe(200);
    expect(await read(yo)).toMatchObject({ revision: 1, state: { guesses: [null], done: false } });
    expect((await read(amigo)).state).toBeUndefined();
    expect((await write(amigo, 1, true, yo)).status).toBe(409);
    expect((await write(yo, 0, false)).status).toBe(409);
    expect((await write(yo, 1, true)).status).toBe(200);
    expect((await write(yo, 2, false)).status).toBe(409);
    for (const id of [amigo, pendiente]) expect((await write(id, 0, true)).status).toBe(200);
    const summary = await read(yo, true);
    expect(summary.cifras.reparto).toMatchObject({ jugadas: 1, aciertos: 1 });
    expect(summary.clasificacion.map((row: { username: string }) => row.username).sort()).toEqual([yo, amigo].map(id => id.slice(0, 10)).sort());
    expect(summary.clasificacion[0].puntos).toBe(90);
  } finally {
    await db.delete(user).where(inArray(user.id, ids));
  }
});
