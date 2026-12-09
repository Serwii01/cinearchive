/**
 * IndexNow: avisa a Bing (y, a través de él, a DuckDuckGo, Yahoo, Ecosia y la
 * búsqueda de ChatGPT, que usan su índice) de que hay una página nueva, en vez
 * de esperar a que la encuentre rastreando. Entre todos traen más visitas de
 * buscador que Google (panel de Visitas, diciembre de 2026). Google no usa
 * IndexNow: a él le basta el sitemap.
 *
 * La clave no es secreta (se publica en /indexnow-key.txt para demostrar que la
 * web es nuestra). Si no hay INDEXNOW_KEY, sale de un hash del secreto de
 * Better Auth: así funciona sin tocar el .env del VPS, y el hash no deja
 * adivinar el secreto.
 */
import { createHash } from 'node:crypto';
import { articles } from '../data/articles';
import { languages, localizePath, type Lang } from '../i18n/ui';
import { hoyMadrid } from './hoy';
import { threadPath } from './forumpaths';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
export const KEY_PATH = '/indexnow-key.txt';

/** La clave, o null si no hay con qué hacerla (en local sin .env). */
export function indexNowKey(env: Record<string, string | undefined> = process.env): string | null {
  const propia = env.INDEXNOW_KEY?.trim();
  if (propia && /^[a-zA-Z0-9-]{8,128}$/.test(propia)) return propia;
  const secreto = env.BETTER_AUTH_SECRET;
  if (!secreto) return null;
  return createHash('sha256').update(`indexnow:${secreto}`).digest('hex').slice(0, 32);
}

/** Cuerpo del POST: solo URLs absolutas de nuestro dominio, sin repetir. */
export function indexNowBody(site: string, key: string, urls: string[]): { host: string; key: string; keyLocation: string; urlList: string[] } | null {
  const origen = new URL(site);
  const urlList = [...new Set(urls)].filter((u) => {
    try {
      return new URL(u).host === origen.host;
    } catch {
      return false;
    }
  });
  if (!urlList.length) return null;
  return { host: origen.host, key, keyLocation: new URL(KEY_PATH, origen).href, urlList: urlList.slice(0, 10_000) };
}

/**
 * Manda las URLs. Nunca lanza ni hace esperar a quien llama: si IndexNow falla,
 * la página se encontrará igual rastreando. En local no hace nada (SITE_URL
 * apunta a localhost y Bing no podría comprobar la clave).
 */
export async function avisaIndexNow(urls: string[], env: Record<string, string | undefined> = process.env): Promise<void> {
  const site = env.SITE_URL ?? 'https://cinearchive.es';
  if (/localhost|127\.0\.0\.1/.test(site) || env.INDEXNOW === 'off') return;
  const key = indexNowKey(env);
  const body = key ? indexNowBody(site, key, urls) : null;
  if (!body) return;
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    // 200 y 202 son éxito; 422/403 suelen ser la clave aún no comprobada.
    if (!res.ok) console.warn(`[indexnow] ${res.status} al avisar de ${body.urlList.length} URL`);
  } catch (e) {
    console.warn('[indexnow] sin respuesta:', e instanceof Error ? e.message : e);
  }
}

/** Las URLs de un artículo en los cinco idiomas (existe en todos). */
export function articleUrls(site: string, slug: string): string[] {
  return (Object.keys(languages) as Lang[]).map((l) => new URL(localizePath(l, `articles/${slug}`), site).href);
}

/** Un hilo nuevo del foro: solo su URL en castellano, que es la canónica. */
export function threadUrl(site: string, id: number, title: string): string {
  return new URL(`/${threadPath(id, title)}`, site).href;
}

/** Artículos que salen hoy o salieron ayer (hora de Madrid). */
export function articlesJustOut(now = Date.now()): string[] {
  const hoy = hoyMadrid(now);
  const ayer = hoyMadrid(now - 86_400_000);
  return articles.filter((a) => a.date === hoy || a.date === ayer).map((a) => a.slug);
}

// Los artículos se programan por fecha y salen solos, sin despliegue: una
// vuelta cada 6 horas avisa de los del día. `avisados` evita repetir mientras
// el proceso vive; tras un reinicio se repite como mucho una vez, y no pasa nada.
const avisados = new Set<string>();
let started = false;

export function startIndexNow(): void {
  if (started || process.env.INDEXNOW === 'off') return;
  started = true;
  const tick = () => {
    const site = process.env.SITE_URL ?? 'https://cinearchive.es';
    const nuevos = articlesJustOut().filter((s) => !avisados.has(s));
    if (!nuevos.length) return;
    nuevos.forEach((s) => avisados.add(s));
    void avisaIndexNow(nuevos.flatMap((s) => articleUrls(site, s)));
  };
  setTimeout(tick, 60_000).unref();
  setInterval(tick, 6 * 3_600_000).unref();
}
