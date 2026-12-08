/**
 * Seguir a una persona (director, actriz…) — SOLO SERVIDOR. Los avisos que
 * genera los escribe personjob.ts.
 */
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../db/client';
import { personFollows } from '../db/schema';

/** Tope por cuenta: con más, los avisos dejan de ser «de la gente que me importa». */
export const MAX_SEGUIDAS = 100;

export async function isFollowingPerson(userId: string, personId: number): Promise<boolean> {
  const [r] = await db
    .select({ id: personFollows.personId })
    .from(personFollows)
    .where(and(eq(personFollows.userId, userId), eq(personFollows.personId, personId)))
    .limit(1);
  return !!r;
}

/** Empieza a seguir. 'full' si ya sigue al máximo de personas. */
export async function followPerson(userId: string, personId: number, name: string): Promise<'ok' | 'full'> {
  const ya = await db.select({ id: personFollows.personId }).from(personFollows).where(eq(personFollows.userId, userId));
  if (ya.length >= MAX_SEGUIDAS && !ya.some((r) => r.id === personId)) return 'full';
  await db.insert(personFollows).values({ userId, personId, name: name.trim().slice(0, 120) }).onConflictDoNothing();
  return 'ok';
}

export async function unfollowPerson(userId: string, personId: number): Promise<void> {
  await db.delete(personFollows).where(and(eq(personFollows.userId, userId), eq(personFollows.personId, personId)));
}

export async function followedPeople(userId: string): Promise<{ personId: number; name: string }[]> {
  return db
    .select({ personId: personFollows.personId, name: personFollows.name })
    .from(personFollows)
    .where(eq(personFollows.userId, userId))
    .orderBy(desc(personFollows.createdAt));
}
