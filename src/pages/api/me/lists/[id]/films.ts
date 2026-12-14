import type { APIRoute } from 'astro';
import { z } from 'zod';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../../../../db/client';
import { userLists, userListFilms } from '../../../../../db/schema';

export const prerender = false;

const unauthorized = () => new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 });
const notFound = () => new Response(JSON.stringify({ error: 'not_found' }), { status: 404 });

async function ownsList(userId: string, id: string): Promise<boolean> {
  const [list] = await db
    .select({ id: userLists.id })
    .from(userLists)
    .where(and(eq(userLists.id, id), eq(userLists.userId, userId)))
    .limit(1);
  return !!list;
}

const filmSchema = z.object({ tmdbId: z.number().int().positive() });

/** POST — añadir una película a la lista. */
export const POST: APIRoute = async ({ locals, request, params }) => {
  if (!locals.user) return unauthorized();
  const id = params.id!;
  if (!(await ownsList(locals.user.id, id))) return notFound();
  const parsed = filmSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(JSON.stringify({ error: 'invalid' }), { status: 400 });
  await db
    .insert(userListFilms)
    .values({ listId: id, tmdbId: parsed.data.tmdbId })
    .onConflictDoNothing();
  return Response.json({ ok: true });
};

/** DELETE — quitar una película de la lista. */
export const DELETE: APIRoute = async ({ locals, request, params }) => {
  if (!locals.user) return unauthorized();
  const id = params.id!;
  if (!(await ownsList(locals.user.id, id))) return notFound();
  const parsed = filmSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(JSON.stringify({ error: 'invalid' }), { status: 400 });
  await db
    .delete(userListFilms)
    .where(and(eq(userListFilms.listId, id), eq(userListFilms.tmdbId, parsed.data.tmdbId)));
  return Response.json({ ok: true });
};

/** Mover una película sin cambiar las fechas ni aceptar identificadores de otras listas. */
export const PATCH: APIRoute = async ({ locals, request, params }) => {
  if (!locals.user) return unauthorized();
  const id = params.id!;
  const parsed = filmSchema.extend({ position: z.number().int().positive() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid' }, {status:400});
  const userId = locals.user.id;
  return db.transaction(async tx => {
    const [owned] = await tx.select({id:userLists.id}).from(userLists)
      .where(and(eq(userLists.id, id), eq(userLists.userId, userId))).for('update');
    if (!owned) return notFound();
    const rows = await tx.select({id:userListFilms.tmdbId}).from(userListFilms)
      .where(eq(userListFilms.listId,id))
      .orderBy(userListFilms.position,userListFilms.addedAt,userListFilms.tmdbId).for('update');
    const ids = rows.map(r => r.id);
    const {tmdbId, position} = parsed.data;
    const from = ids.indexOf(tmdbId);
    if (from < 0 || position > ids.length) return Response.json({error:'changed'}, {status:409});
    ids.splice(from,1);
    ids.splice(position-1,0,tmdbId);
    await tx.execute(sql`update user_list_films f set position = ranked.pos::int
      from unnest(${'{' + ids.join(',') + '}'}::int[]) with ordinality as ranked(film, pos)
      where f.list_id = ${id} and f.tmdb_id = ranked.film and f.position is distinct from ranked.pos`);
    return Response.json({ok:true});
  });
};
