import type { APIRoute } from 'astro';

// Muchas herramientas (y algún buscador) prueban primero /sitemap.xml sin leer
// robots.txt; aquí daba 404. Lleva al índice, que enumera todos los sitemaps.
export const prerender = false;

export const GET: APIRoute = () =>
  new Response(null, { status: 301, headers: { Location: '/sitemap-index.xml' } });
