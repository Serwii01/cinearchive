import type { APIRoute } from 'astro';
import { sql } from 'drizzle-orm';
import { db } from '../../../db/client';
import { learningProgress } from '../../../db/schema';
import { evaluarCurso } from '../../../lib/cursos';
import { clientIp, rateLimit } from '../../../lib/ratelimit';

export const prerender = false;
export const POST: APIRoute = async ({ request, locals }) => {
  if (!request.headers.get('origin')) return new Response(null, { status: 403 });
  if (!rateLimit('cursos:' + (locals.user?.id ?? clientIp(request)), 45, 60000)) return new Response(null, { status: 429 });
  const body = await request.json().catch(() => null);
  const result = evaluarCurso(body?.slug, body?.index, body?.answer);
  if (!result) return new Response(null, { status: 400 });
  if (locals.user) {
    await db.insert(learningProgress).values({ userId: locals.user.id, ...result })
      .onConflictDoUpdate({ target: [learningProgress.userId, learningProgress.lesson],
        set: { updatedAt: sql`now()`, ...(result.completed ? { completed: true } : {}) } });
  }
  return Response.json({ correct: result.completed, account: !!locals.user }, { headers: { 'Cache-Control': 'private, no-store' } });
};
