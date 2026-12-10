import type { APIRoute } from 'astro';
import { z } from 'zod';
import { isAdmin } from '../../../lib/admin';
import { emailConfigured } from '../../../lib/email';
import { pruebaEstrenos, vistaPreviaEstrenos } from '../../../lib/estrenosmail';
import { normalizeLang } from '../../../i18n/ui';

export const prerender = false;

const forbidden = () => new Response(JSON.stringify({ error: 'forbidden' }), { status: 403 });

/**
 * GET `?preview=<idioma>` — el correo de estrenos del próximo domingo tal como
 * le llegará al administrador (HTML), para revisarlo antes de que salga solo.
 */
export const GET: APIRoute = async ({ locals, url }) => {
  if (!isAdmin(locals.user)) return forbidden();
  const correo = await vistaPreviaEstrenos(normalizeLang(url.searchParams.get('preview') ?? undefined), locals.user!.id);
  if (!correo) return new Response('Esa semana no hay estrenos: no se mandará.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  return new Response(correo.html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
};

const schema = z.object({ action: z.literal('test'), lang: z.string().max(5).optional() });

/** POST — la prueba, solo al propio administrador (nunca a una dirección que venga en la petición). */
export const POST: APIRoute = async ({ locals, request }) => {
  if (!isAdmin(locals.user) || !locals.user?.email) return forbidden();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid' }, { status: 400 });
  if (!emailConfigured()) return Response.json({ ok: false, error: 'sin-clave' }, { status: 409 });
  const r = await pruebaEstrenos({ id: locals.user.id, email: locals.user.email }, normalizeLang(parsed.data.lang));
  if (r === 'vacio') return Response.json({ ok: false, error: 'vacio' }, { status: 409 });
  return Response.json({ ok: r === 'ok', to: locals.user.email }, { status: r === 'ok' ? 200 : 502 });
};
