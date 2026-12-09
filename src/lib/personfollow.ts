/**
 * Seguir a una persona (director, actriz…) — SOLO SERVIDOR. Los avisos que
 * genera los escribe personjob.ts.
 */
import { and, count, desc, eq } from 'drizzle-orm';
import { db } from '../db/client';
import { personFollows } from '../db/schema';
import { getPersonCached } from './people';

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
  // Foto y oficio para la lista «Figuras» del perfil. Quien pulsa «Seguir»
  // acaba de abrir la ficha, así que casi siempre sale de la caché; si TMDB
  // falla se sigue igual y personjob.ts los rellena en su próxima vuelta.
  const p = await getPersonCached(personId, 'es').catch(() => null);
  await db
    .insert(personFollows)
    .values({
      userId,
      personId,
      name: name.trim().slice(0, 120),
      profilePath: p?.profile_path ?? null,
      department: p?.known_for_department ?? null,
    })
    .onConflictDoNothing();
  return 'ok';
}

export async function unfollowPerson(userId: string, personId: number): Promise<void> {
  await db.delete(personFollows).where(and(eq(personFollows.userId, userId), eq(personFollows.personId, personId)));
}

export interface FollowedPerson {
  personId: number;
  name: string;
  profilePath: string | null;
  department: string | null;
}

export async function followedPeople(userId: string): Promise<FollowedPerson[]> {
  return db
    .select({
      personId: personFollows.personId,
      name: personFollows.name,
      profilePath: personFollows.profilePath,
      department: personFollows.department,
    })
    .from(personFollows)
    .where(eq(personFollows.userId, userId))
    .orderBy(desc(personFollows.createdAt));
}

export async function countFollowedPeople(userId: string): Promise<number> {
  const [r] = await db.select({ c: count() }).from(personFollows).where(eq(personFollows.userId, userId));
  return r?.c ?? 0;
}

/** Oficio de TMDB → clave de ui.ts (las mismas etiquetas que el buscador). */
export function deptLabelKey(
  department: string | null,
): 'search.dept.acting' | 'search.dept.directing' | 'search.dept.writing' | 'search.dept.production' | 'search.dept.other' | null {
  switch (department) {
    case null:
    case '':
      return null;
    case 'Acting':
      return 'search.dept.acting';
    case 'Directing':
      return 'search.dept.directing';
    case 'Writing':
      return 'search.dept.writing';
    case 'Production':
      return 'search.dept.production';
    default:
      return 'search.dept.other';
  }
}
