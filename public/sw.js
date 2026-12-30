/**
 * Service worker de Cine Archive.
 *
 * Existe por dos motivos: para que Android ofrezca instalar la web (Chrome no
 * enseña el botón sin un service worker con manejador de `fetch`) y para que,
 * sin conexión, salga una página del sitio en vez del dinosaurio.
 *
 * REGLA QUE NO SE TOCA: **no se guarda HTML**. La web es SSR y las páginas
 * cambian según quién las pida —si hay sesión, el menú, la cuenta y las listas
 * son de esa persona—. Una página guardada en caché podría enseñarse luego a
 * otra persona en el mismo dispositivo, o enseñar datos viejos como si fueran
 * de ahora. Las navegaciones van SIEMPRE a la red; si la red falla, se sirve
 * /offline, que es una página estática sin nada personal.
 *
 * Lo único que se guarda es lo inmutable: los recursos con hash de Astro, las
 * fuentes y los iconos. Esos no caducan nunca porque cambian de nombre cuando
 * cambian de contenido.
 */

// Al cambiar esta versión se tira la caché anterior entera. NO se toca a mano:
// el build la sustituye por una huella del contenido publicado
// (integrations/sw-version.mjs), así que cada despliegue estrena caché y no se
// acumulan en el móvil los recursos de despliegues anteriores.
const VERSION = 'dev';
const CACHE = `cine-archive-${VERSION}`;
const OFFLINE = '/offline';

/** Lo mínimo para poder enseñar algo sin conexión. */
const PRECARGA = [OFFLINE, '/icons/icon-192.png', '/favicon.svg'];

/** Rutas cuyo contenido no cambia sin cambiar de nombre: caché primero. */
const INMUTABLE = /^\/(?:_astro|fonts|icons|covers)\//;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // addAll falla entero si un solo recurso falla; aquí se añaden de uno en
      // uno para que un icono que falte no deje al service worker sin instalar.
      .then((cache) =>
        Promise.allSettled(PRECARGA.map((url) => cache.add(url))).then(() => precargarRecursos(cache, OFFLINE)),
      )
      .then(() => self.skipWaiting()),
  );
});

/**
 * Guarda los /_astro/* (CSS y JS) que pide una página ya guardada. Sin esto,
 * /offline salía sin su script —ni idioma ni botón de reintentar— a menos que
 * la persona la hubiera visitado antes con red, que es justo lo que no pasa.
 */
function precargarRecursos(cache, pagina) {
  return cache
    .match(pagina)
    .then((r) => (r ? r.text() : ''))
    .then((html) => {
      const urls = new Set(Array.from(html.matchAll(/(?:src|href)="(\/_astro\/[^"]+)"/g), (m) => m[1]));
      return Promise.allSettled(Array.from(urls, (url) => cache.add(url)));
    });
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => k.startsWith('cine-archive-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Solo lecturas y solo de este dominio. Las peticiones a TMDB o a Internet
  // Archive se dejan pasar sin tocarlas.
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // La API nunca se guarda: son datos vivos (sesión, visitas, búsquedas).
  if (url.pathname.startsWith('/api/')) return;

  // Navegaciones: red siempre. Si no hay red, la página de cortesía.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE).then((r) => r ?? Response.error())));
    return;
  }

  // Recursos inmutables: caché primero y, si no está, red (y se guarda).
  if (INMUTABLE.test(url.pathname)) {
    event.respondWith(
      caches.match(request).catch(() => undefined).then(
        (guardado) =>
          guardado ??
          fetch(request).then((respuesta) => {
            // Solo se guardan respuestas completas y correctas: un 206 o un
            // error cacheado sería peor que no tener nada.
            if (respuesta.ok && respuesta.status === 200) {
              const copia = respuesta.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copia)).catch(() => {});
            }
            return respuesta;
          }),
      ),
    );
  }

  // Todo lo demás (imágenes de portada servidas por la app, og.png, etc.) pasa
  // a la red sin intervención.
});
