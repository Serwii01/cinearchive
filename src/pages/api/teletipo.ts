import type { APIRoute } from 'astro';
import { normalizeLang } from '../../i18n/ui';
import { teletipo } from '../../lib/teletipo';

export const prerender = false;

/**
 * El teletipo de hoy, para las páginas prerenderizadas: su barra se generó al
 * compilar y, sin esto, no vería las altas del jueves hasta el siguiente
 * despliegue (lib/ui/teletipo.ts la cambia en el navegador). Diez minutos de
 * caché, como la portada: el contenido solo cambia una vez por semana.
 */
export const GET: APIRoute = ({ url }) => {
  const lang = normalizeLang(url.searchParams.get('lang') ?? undefined);
  return Response.json(teletipo(lang), { headers: { 'Cache-Control': 'public, max-age=600' } });
};
