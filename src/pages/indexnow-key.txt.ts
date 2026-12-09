import type { APIRoute } from 'astro';
import { indexNowKey } from '../lib/indexnow';

// La clave de IndexNow (lib/indexnow.ts): Bing la lee aquí para comprobar que
// los avisos de páginas nuevas vienen de esta web. En el servidor, porque sale
// de una variable de entorno del VPS, no del build.
export const prerender = false;

export const GET: APIRoute = () => {
  const key = indexNowKey();
  if (!key) return new Response('Not found', { status: 404 });
  return new Response(key, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
};
