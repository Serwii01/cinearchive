import type { APIRoute } from 'astro';
import { sql } from 'drizzle-orm';
import { db } from '../../../db/client';
import { learningProgress } from '../../../db/schema';
import { localizePath } from '../../../i18n/ui';
import { cambioCurso, claveEvaluada, corregir } from '../../../lib/aprendizaje';
import { rateLimit } from '../../../lib/ratelimit';

export const prerender = false;

// El cliente envía opciones, nunca el resultado ni la identidad del alumno.
export const POST: APIRoute = async ({ locals, request, redirect, cookies }) => {
  if (!locals.user) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const userId = locals.user.id;
  if (!rateLimit('aprender:' + userId, 45, 60_000)) return new Response(null, { status: 429 });
  if (!request.headers.get('origin')) return new Response(null, { status: 403 });
  const form = await request.formData().catch(() => null);
  const cambio = cambioCurso.safeParse(form && Object.fromEntries(form));
  if (!cambio.success) return Response.json({ error: 'invalid' }, { status: 400 });
  const { lesson, lang } = cambio.data;
  const datos = cambio.data;
  const respuestas = datos.action === 'grade'
    ? [datos.q0, datos.q1, datos.q2, datos.q3, datos.q4, datos.q5].join('')
    : '';
  const completed = corregir(lesson, respuestas)?.aprobado ?? false;
  const base = localizePath(lang, 'aprender');
  try {
    await db
      .insert(learningProgress)
      .values({ userId, lesson: claveEvaluada(lesson), completed })
      .onConflictDoUpdate({
        target: [learningProgress.userId, learningProgress.lesson],
        // Un repaso o un segundo intento nunca anulan un aprobado previo.
        set: { updatedAt: sql`now()`, ...(completed ? { completed: true } : {}) },
      });
  } catch {
    return redirect(base + '?error=save#campus', 303);
  }
  // Solo para mostrar la corrección tras el redirect. No se usa para calificar.
  if (respuestas)
    cookies.set('curso-' + lesson, respuestas, {
      path: base,
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60,
      secure: import.meta.env.PROD,
    });
  return redirect(base + '?leccion=' + lesson + (respuestas ? '#prueba' : ''), 303);
};
