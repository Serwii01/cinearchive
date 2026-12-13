import { defineMiddleware } from 'astro:middleware';
import { sql } from 'drizzle-orm';
import { auth } from './lib/auth';
import { db } from './db/client';
import { user as userTable } from './db/schema';
import { check, clientIp, tooMany } from './lib/ratelimit';
import { isAdmin } from './lib/admin';
import { cachePolicy, sharedTtl } from './lib/httpcache';
import { servePage, cacheKey, hasSessionCookie } from './lib/htmlcache';
import { backLinkSource } from './lib/backlink';
import { isKnownRoute, legacyDefaultLangRedirect } from './lib/routes';
import { startStreamAlerts } from './lib/streamjob';
import { startEstrenosMail } from './lib/estrenosmail';
import { startPersonAlerts } from './lib/personjob';
import { startCacheCap } from './lib/cachecap';
import { startIndexNow } from './lib/indexnow';
import { languages, defaultLang, localizePath, stripLangPrefix, getLangFromUrl } from './i18n/ui';

const LANGS = Object.keys(languages);

// Rutas que no deben indexarse (API, auth y privadas). Se marca con X-Robots-Tag,
// que cubre incluso respuestas no-HTML y redirecciones (complementa al <meta robots>).
// El prefijo de idioma es OPCIONAL: en castellano estas páginas viven en la raíz
// (/account), y sin `(?:xx/)?` se quedaban sin la cabecera.
const NOINDEX_PATH = new RegExp(
  `^/api/|^/(?:(?:${LANGS.join('|')})/)?(?:account|aprender|activity|watchlist|diary|year|notifications|stats|recommendations|login|register|forgot|reset|admin)(?:/|$)`,
);

/**
 * - Carga la sesión (si existe) en Astro.locals para las rutas SSR.
 * - Protege las páginas privadas redirigiendo a /{lang}/login.
 * - Añade cabeceras de seguridad a todas las respuestas (defensa en profundidad;
 *   en producción Caddy añade además CSP y HSTS).
 */

// '/lists' NO va aquí: el detalle de lista (/lists/[id]) es accesible si la lista
// es pública (con comprobación de permisos dentro de la página). '/lists' (índice)
// redirige a /watchlist, que sí está protegido.
const PROTECTED = ['/account', '/aprender', '/activity', '/watchlist', '/diary', '/year', '/recommendations', '/stats', '/notifications'];

// Recursos baratos (assets, portadas cacheadas): no se cuentan en el límite por IP
// para no penalizar una carga de página normal (que dispara muchas imágenes).
const STATIC_PREFIX = /^\/(_astro\/|fonts\/|cover\/)/;
const STATIC_FILE = /^\/(favicon|theme-init\.js|robots\.txt|sitemap|manifest)/;
const STATIC_EXT = /\.(?:css|js|woff2?|png|jpe?g|svg|webp|ico|xml|txt)$/i;
const isStatic = (p: string) => STATIC_PREFIX.test(p) || STATIC_FILE.test(p) || STATIC_EXT.test(p);

// Límite global por IP y minuto (defensa frente a inundación de peticiones).
// Generoso para un humano real; corta bots que martillean el servidor.
const LIMIT_WEB = 150; // páginas dinámicas
const LIMIT_API = 80; // endpoints /api/*

function harden(response: Response, path?: string): Response {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set(
    'Permissions-Policy',
    // geolocation=(self): "Encuentra tu cine" necesita la ubicación del
    // dispositivo. Con la lista vacía —geolocation=()— el navegador bloquea la
    // API sin llegar a preguntar, y el botón fallaba siempre con "permiso
    // denegado". (self) la habilita solo para nuestro propio origen: ningún
    // iframe de terceros puede pedirla, y el usuario sigue teniendo la última
    // palabra en el diálogo del navegador.
    'camera=(), microphone=(), geolocation=(self), payment=(), usb=(), interest-cohort=()',
  );
  if (path && NOINDEX_PATH.test(path)) response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const path = url.pathname;

  // Los avisos de «ya está en tu plataforma» y de personas seguidas, el correo
  // de estrenos de los domingos y la poda de la caché de películas corren en
  // este mismo proceso. Se arrancan con la primera petición de verdad
  // y solo en producción: el build también carga el middleware al prerenderizar,
  // y ahí no deben arrancar. En local, los avisos se lanzan a mano desde
  // /api/admin/stream-alerts.
  if (import.meta.env.PROD && !context.isPrerendered) {
    startStreamAlerts();
    startPersonAlerts();
    startEstrenosMail();
    startCacheCap();
    startIndexNow();
  }

  // Límite global por IP: primera barrera de la app contra inundación de
  // peticiones. Los assets estáticos no se cuentan (los amortigua Caddy).
  // En build (prerender) no aplica: esas páginas no pasan por aquí en runtime.
  if (!context.isPrerendered && !isStatic(path)) {
    const isApi = path.startsWith('/api/');
    const { ok, retryAfter } = check(
      `${isApi ? 'api' : 'web'}:${clientIp(request)}`,
      isApi ? LIMIT_API : LIMIT_WEB,
      60_000,
    );
    if (!ok) return harden(tooMany(retryAfter), path);
  }

  // ---------------------------------------------------------------------
  // Enrutado por idioma: el castellano vive en la raíz (/cines) y los demás
  // idiomas llevan prefijo (/en/cines).
  //
  // Este bloque va aquí arriba, ANTES del retorno anticipado de las páginas
  // prerenderizadas: si no, las editoriales (/es/about y compañía) se saltarían
  // el 301 y la comprobación de sección.
  // ---------------------------------------------------------------------

  // Las URLs viejas con /es dejaron de ser canónicas: 301 permanente para que
  // los buscadores trasladen la señal en vez de repartirla entre dos URLs.
  //
  // No se exime a `isStatic`: bajo /es no hay ningún recurso estático, y esa
  // comprobación (pensada para el límite por IP) perdona todo lo acabado en
  // .xml, con lo que /es/rss.xml se quedaba sirviendo el feed en la URL vieja
  // en vez de redirigir.
  const legacy = legacyDefaultLangRedirect(path, url.search, defaultLang);
  if (legacy) return harden(context.redirect(legacy, 301), path);

  // `[...lang]` casa con cualquier cosa —incluido /api/loquesea—, así que sin
  // esto /pepe renderizaría la portada en español, y /api/inventado también.
  const notFound = async () => {
    if (path.startsWith('/api/')) {
      return harden(
        new Response(JSON.stringify({ error: 'not_found' }), {
          status: 404,
          headers: { 'content-type': 'application/json' },
        }),
        path,
      );
    }
    // Se pinta la página 404 de verdad (con su ilustración), pero forzando el
    // estado: la reescritura de Astro devuelve 200 y un 404 que dice "200" es
    // justo lo que hace que Google indexe basura.
    const res = await context.rewrite('/404');
    return harden(new Response(res.body, { status: 404, headers: res.headers }), path);
  };
  if (!isKnownRoute(path, LANGS)) return notFound();

  // isKnownRoute solo mira el primer segmento, y `[...lang]` casa con
  // cualquier cosa: /about/xyz, /film/234/extra, /api/me/inventada o
  // /cinema/noexiste (una ficha prerenderizada que no existe) pintaban la
  // portada con un 200, y /api/search o /about/films pintaban el buscador o la
  // filmoteca tomando «api» o «about» por idioma. Para Google eran copias, y
  // además llenaban la caché de páginas. El segmento de idioma solo puede ir
  // vacío o ser un idioma de verdad.
  if (context.routePattern.startsWith('/[...lang]')) {
    const param = context.params.lang;
    if (param && !LANGS.includes(param)) return notFound();
  }

  // CSRF (defensa en profundidad): en escrituras a la API, si llega cabecera
  // Origin y no es del propio sitio, se rechaza. Las cookies son SameSite=Lax
  // (que ya impide su envío entre sitios en POST/fetch); esto es una capa extra.
  // Se excluye /api/auth/* porque Better Auth valida sus propios orígenes.
  const method = request.method;
  const isWrite = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';
  if (isWrite && path.startsWith('/api/') && !path.startsWith('/api/auth/')) {
    const origin = request.headers.get('origin');
    if (origin) {
      let originHost = '';
      try {
        originHost = new URL(origin).host;
      } catch {
        originHost = '\0'; // origin ilegible → nunca coincide
      }
      // Hosts admitidos como "propios". Detrás del proxy (Caddy) el host que ve
      // Astro (url.host) puede no ser el público, así que aceptamos también la
      // cabecera Host de la propia petición y el dominio configurado (SITE).
      const allowed = new Set<string>([url.host]);
      const hostHeader = request.headers.get('host');
      if (hostHeader) allowed.add(hostHeader);
      const siteUrl = import.meta.env.SITE as string | undefined;
      if (siteUrl) {
        try {
          allowed.add(new URL(siteUrl).host);
        } catch {
          /* SITE mal formado: se ignora */
        }
      }
      if (!allowed.has(originHost)) {
        return harden(
          new Response(JSON.stringify({ error: 'bad_origin' }), {
            status: 403,
            headers: { 'content-type': 'application/json' },
          }),
          path,
        );
      }
    }
  }

  // Las visitas no se cuentan aquí sino con el aviso del navegador a /api/visits:
  // contando aquí, los rastreadores sin JavaScript inflaban el total (ver
  // src/lib/visits.ts).

  // Las páginas prerenderizadas (editoriales) no tienen sesión de servidor: su
  // cabecera resuelve el estado de login en el cliente vía /api/auth/get-session.
  if (context.isPrerendered) {
    context.locals.user = null;
    context.locals.session = null;
    return harden(await next(), path);
  }

  // Recuperar la sesión a partir de las cookies de la petición. Sin cookie de
  // sesión no hay nada que buscar: la mayoría de visitas (y todos los bots) se
  // ahorran la llamada.
  const sessionCookie = hasSessionCookie(request.headers.get('cookie'));
  const session = sessionCookie
    ? await auth.api.getSession({ headers: request.headers }).catch(() => null)
    : null;

  context.locals.user = session?.user ?? null;
  context.locals.session = session?.session ?? null;

  // "Última vez visto": en cada navegación autenticada (no API, no assets) se
  // sella la marca, pero con throttle en la propia consulta (a lo sumo cada 10
  // min) para no escribir en cada petición. Fire-and-forget: no añade latencia.
  if (context.locals.user && method === 'GET' && !path.startsWith('/api/')) {
    const uid = context.locals.user.id;
    db.update(userTable)
      .set({ lastSeenAt: sql`now()` })
      .where(
        sql`${userTable.id} = ${uid} and (${userTable.lastSeenAt} is null or ${userTable.lastSeenAt} < now() - interval '10 minutes')`,
      )
      .catch(() => {});
  }

  // Protección de rutas privadas (solo páginas, no assets ni API).
  const lang = getLangFromUrl(url);
  const stripped = stripLangPrefix(path);
  const isProtected = PROTECTED.some((p) => stripped === p || stripped.startsWith(p + '/'));

  if (isProtected && !context.locals.user) {
    const back = encodeURIComponent(path + url.search);
    return harden(context.redirect(`${localizePath(lang, 'login')}?next=${back}`), path);
  }

  // Panel de administración: solo cuentas de ADMIN_EMAILS (la API responde 403; las
  // páginas redirigen). Aunque se adivine la URL, sin ser admin no se entra.
  const isApiAdmin = path.startsWith('/api/admin/');
  const isAdminPage = stripped === '/admin' || stripped.startsWith('/admin/');
  if (isApiAdmin || isAdminPage) {
    if (!isAdmin(context.locals.user)) {
      if (isApiAdmin) {
        return harden(
          new Response(JSON.stringify({ error: 'forbidden' }), {
            status: 403,
            headers: { 'content-type': 'application/json' },
          }),
          path,
        );
      }
      if (!context.locals.user) {
        return harden(
          context.redirect(`${localizePath(lang, 'login')}?next=${encodeURIComponent(path)}`),
          path,
        );
      }
      return harden(context.redirect(localizePath(lang)), path); // logueado pero no admin → fuera
    }
  }

  const render = async () => {
    const res = await next();
    // Una página que no encuentra lo que se pide (película, persona,
    // artículo…) marca locals.notFound y reescribe a /404; aquí se le pone el
    // estado que le toca, porque la reescritura sale con 200.
    if (context.locals.notFound) return harden(new Response(res.body, { status: 404, headers: res.headers }), path);
    return cachePolicy(harden(res, path), stripped, !!context.locals.user);
  };

  // Visitante sin sesión en una página pública: se sirve de memoria (ver
  // lib/htmlcache.ts). Con cookie de sesión, aunque esté caducada, se renderiza:
  // la página podría salir con datos personales o fijar cookies.
  const ttl = method === 'GET' && !sessionCookie ? sharedTtl(stripped) : null;
  let key = ttl !== null ? cacheKey(url) : null;
  // Las fichas pintan «← volver» según de dónde se venga (cabecera Referer):
  // el origen entra en la clave para no dar a nadie el botón de otra visita.
  if (key !== null && (stripped.startsWith('/film/') || stripped.startsWith('/person/'))) {
    const siteHost = import.meta.env.SITE ? new URL(import.meta.env.SITE as string).hostname : undefined;
    const source = backLinkSource(request.headers.get('referer'), [url.hostname, siteHost]);
    if (source) key += `|${source.href}`;
  }
  if (ttl !== null && key !== null) return servePage(key, ttl * 1000, render);
  return render();
});
