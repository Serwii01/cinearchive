import type { APIRoute } from 'astro';
import { muestraDeezer } from '../../../lib/soundtrack';
import { rateLimit, clientIp, tooMany } from '../../../lib/ratelimit';

export const prerender = false;

/**
 * GET /api/soundtrack/muestra?dz=3135556 — el fragmento de 30 s de un corte de
 * Deezer. La ficha lo pone tal cual en el src de su <audio>: esto redirige a la
 * URL del fragmento, que Deezer firma y hace caducar en horas (por eso no se
 * guarda con la ficha del disco). Sin cookies ni reproductor de Deezer: solo el
 * archivo de audio, desde su servidor de fragmentos (media-src del Caddyfile).
 */
export const GET: APIRoute = async ({ url, request }) => {
  if (!rateLimit(`bso-muestra:${clientIp(request)}`, 30, 60_000)) return tooMany(20);
  const id = Number(url.searchParams.get('dz'));
  if (!Number.isSafeInteger(id) || id <= 0) return new Response(null, { status: 400 });
  const destino = await muestraDeezer(id);
  if (!destino) return new Response(null, { status: 404 });
  // no-store: la redirección vale lo que dura la firma; que nadie la guarde.
  return new Response(null, { status: 302, headers: { Location: destino, 'Cache-Control': 'no-store' } });
};
