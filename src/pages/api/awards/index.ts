import type { APIRoute } from 'astro';
import { normalizeLang } from '../../../i18n/ui';
import { getPremios } from '../../../lib/premios';
import { rateLimit, clientIp, tooMany } from '../../../lib/ratelimit';

export const prerender = false;

/**
 * GET /api/awards?imdb=tt0111161 | ?person=138, &lang= — premios y candidaturas
 * de Wikidata (lib/premios.ts). Lo pide la ficha al llegar a la sección.
 */
export const GET: APIRoute = async ({ url, request }) => {
  if (!rateLimit(`awards:${clientIp(request)}`, 30, 60_000)) return tooMany(20);
  const lang = normalizeLang(url.searchParams.get('lang') ?? undefined);
  const imdb = url.searchParams.get('imdb') ?? '';
  const person = Number(url.searchParams.get('person'));
  const sujeto = /^tt\d{5,10}$/.test(imdb) ? { imdb } : Number.isInteger(person) && person > 0 ? { person } : null;
  if (!sujeto) return Response.json({ error: 'invalid' }, { status: 400 });
  try {
    return Response.json(await getPremios(sujeto, lang), { headers: { 'Cache-Control': 'public, max-age=86400' } });
  } catch {
    return Response.json({ error: 'wikidata_unavailable' }, { status: 502 });
  }
};
