# Cine Archive

Archivo de cine abierto y multilingüe (ES/EN/GL/EU/CA): cine, prensa y libros de dominio público,
filmoteca sobre TMDB, palmarés, cuentas de usuario y recomendaciones. Producción: https://cinearchive.es
(VPS propio con Docker). El README tiene la descripción completa para humanos.

## Cómo trabajar (obligatorio para cualquier agente)
La web está en producción y tiene usuarios. Romperla es peor que tardar más.

1. **Antes de tocar nada**: lee `STATUS.md` (estado y pendientes) y, enteros, los archivos que vayas a cambiar. Busca cómo se hace ya algo parecido en el repo y cópialo; no inventes otra forma.
2. **Una tarea cada vez, en su propia rama**: `git switch -c <tarea-corta>`. En `main` solo cambios de contenido (JSON de `src/data/`, `STATUS.md`), y también con `npm run comprobar` en verde.
3. **Cambios pequeños.** Si una tarea pide tocar más de ~8 archivos, para y propón un plan por partes antes de seguir.
4. **Comprueba siempre**: `npm run comprobar` (tests, build, tipos, migraciones, JSON y secretos) tiene que acabar en «Todo bien» antes de cada commit. Si falla, arréglalo; nunca desactives ni borres un test para que pase.
5. **No des por hecho que algo funciona**: si cambias una página, ábrela con `npm run dev` y mírala.
6. **Commit, push y despliegue los decide Sergio**: pregunta antes. Al terminar, actualiza `STATUS.md` y, si es una versión, `src/data/changelog.json`.
7. **Si no estás seguro, pregunta.** Mejor una pregunta que un arreglo a ciegas.

### Zonas peligrosas: para y pregunta antes de tocarlas
- `drizzle/*.sql` ya existentes: **nunca** se editan ni se borran (ya están aplicadas en producción). Para cambiar la base: `src/db/schema.ts` y `npm run db:generate`, que crea una migración nueva.
- `docker-compose.yml`, `Dockerfile*`, `Caddyfile`: un error deja la web caída. La memoria del VPS es justa (1,8 GB) y la CSP del Caddyfile protege a los usuarios: no la relajes (`unsafe-inline`, dominios nuevos) sin motivo.
- `src/middleware.ts`, autenticación (`src/lib/auth*`, `src/pages/api/auth/`) y `src/pages/api/admin/`: sesiones y permisos.
- `.env`, claves y secretos: nunca se muestran, se copian a otro archivo ni se versionan.
- `.github/workflows/ci.yml`: es lo que impide que un commit roto llegue al VPS.
- Nada de `git push --force`, `git reset --hard`, `DROP`/`DELETE` en la base de producción ni borrar datos de usuarios.

Tareas habituales paso a paso: `docs/mantenimiento.md`. **Añadir contenido** (películas de dominio público, YouTube, libros, revistas, artículos, colecciones, dosieres, juegos): `docs/anadir-contenido.md`; si la tarea es solo de contenido, no se toca código.

## Stack
- **Astro 7 en modo SSR** (`@astrojs/node` 11 standalone). El contenido editorial se prerenderiza; lo dinámico va por servidor.
- **PostgreSQL 16 + Drizzle ORM** (`src/db/schema.ts`, migraciones en `drizzle/`).
- **Better Auth**: email+contraseña, Google/GitHub opcionales y confirmación de correo vía Resend.
- **Tailwind 3**, por PostCSS (`postcss.config.mjs`; la integración @astrojs/tailwind no admite Astro 7): el design system (paleta, tipografía) vive en `tailwind.config.mjs`. La estética es *Cinematic Archival Brutalism*.
- **Caddy + Docker Compose** en el VPS: `db`, `app`, `umami` (analítica propia sin cookies, en `analitica.<dominio>`) y `caddy`.
- **Vitest** para los tests (`tests/*.test.ts`).
- Fuentes de datos, siempre desde el servidor y cacheadas: TMDB (incluye "dónde ver" de JustWatch), OMDb, Wikidata/Wikipedia e Internet Archive.

## Estructura
- `src/pages/[...lang]/`: todas las páginas, con prefijo de idioma. El castellano va sin prefijo (URL canónica `cinearchive.es/...`).
- `src/pages/api/`: rutas de servidor (proxys a TMDB/OMDb, `me/*`, `admin/*`, `auth/[...all]`, `visits`, `health`).
- `src/lib/`: lógica (tmdb, omdb, wikidata, recs, stats, ratelimit, caches, visits, routes…), una pieza por archivo.
- `src/data/`: contenido curado en JSON/TS (catálogo, dosieres, glosario, palmarés, artículos, `changelog.json`).
- `src/i18n/ui.ts`: diccionario de la interfaz en los 5 idiomas.
- `src/middleware.ts`: carga la sesión y protege las rutas privadas.
- `scripts/`: generadores que se ejecutan a mano, no en runtime (`fetch-*`, `build-*`, `migrate.mjs`).
- Juegos (`/games`): páginas estáticas que piden el reto a `/api/games/*`; lógica en `src/lib/games.ts` y `src/lib/gamepool.ts`. Datos en `src/data/games/`: `pool.json` (de `scripts/build-game-pool.mjs`; regenerarlo cambia los retos de los días siguientes; con `--refrescar` solo se ponen al día títulos, sagas y reparto, sin cambiar retos, y `scripts/vps/refrescar-juegos.sh` lo hace en el VPS con su .env) y `clasicos.json` (de `scripts/build-game-frames.mjs`, revisar la hoja de contactos; los fotogramas llevan nombres al azar para no delatar la solución). Con sesión, al acabar el reto diario cada juego manda el resultado a `/api/me/games` (tabla `game_results`, lib/partidas.ts: cifras, insignias calculadas y clasificación de 7 días con la gente que se sigue; se ve en «Con tu cuenta» de /games).
- Foro (`/foro`, también en portada): hilos (`forum_threads`/`forum_posts`, lib/forum.ts; escribir pide perfil, ocultar el autor o un admin) y cineclub: sesiones de Cine abierto a la vez para todos, los viernes 22:00 y domingos 18:00 de Madrid con película por turno (lib/cineclub.ts, sin base de datos; `src/data/cineclub.json` fija película y presentación para una fecha). La sala (`/foro/cineclub/<fecha-hhmm>`) sincroniza un `<video>` con el MP4 de Internet Archive (lib/iavideo.ts; `media-src` en el Caddyfile) y el chat pregunta cada 4 s (`cineclub_messages`, sin WebSockets).
- Correos (lib/newsletter.ts): números fijos en `src/data/newsletter.ts` y los que se escriben en /admin (tabla `newsletter_issues`, castellano obligatorio, el resto cae en él; enlaces = ruta de la web o https://; uno ya enviado no se edita ni se borra): a cuentas con correo confirmado y `news_email` encendido (por defecto sí; sin fila de preferencias cuenta como sí). Se envía desde /admin (vista previa, prueba al propio admin, «enviar a todos» con doble clic), un correo por segundo en segundo plano, y `newsletter_sends` evita repetir. Baja firmada sin sesión (`/newsletter/baja`, POST a `/api/news/unsubscribe`, también la de un clic de RFC 8058); nada de baja por GET. Cada número nuevo: añadirlo a `src/data/newsletter.ts` y cambiar `CURRENT_ISSUE`.
- Altas programadas: `"alta": "AAAA-MM-DD"` en pdfilms.json, library.json o periodicals.json esconde la pieza hasta ese día de Madrid (lib/alta.ts, `listaDelDia`: el catálogo sigue siendo un array y se recalcula al cambiar el día). Por eso Cine abierto, biblioteca y hemeroteca van por servidor con caché de 1 h y en `sitemap-editorial.xml`, no prerenderizadas. Los artículos programados van aparte (`src/data/programados/`). Cada jueves: 2 películas, 2 libros y 2 revistas (decisión de Sergio, 11-12-2026), además del artículo. Lo que entró en los últimos 7 días es «novedad» (lib/novedades.ts): va delante en la portada con su marca y abre la barra amarilla (lib/teletipo.ts). En las páginas prerenderizadas esa barra se pone al día en el navegador con `/api/teletipo` (lib/ui/teletipo.ts). Películas nuevas: comprobar antes que su tmdbId no esté ya (hay títulos en castellano distintos) y, si son largos, `cineclub: false`.
- Banda sonora (lib/soundtrack.ts): fragmentos de 30 s en un `<audio>` propio. De Deezer se guarda el id del corte y `/api/soundtrack/muestra` redirige a una URL fresca (caduca en horas); la de Apple va directa. Servidores nuevos de audio: añadirlos a `media-src` del Caddyfile y a los filtros `MUESTRA_*`.
- Completas en YouTube (`src/data/youtube.json`, lib/youtube.ts): bloque «Película completa en YouTube» en la ficha, el iframe solo al pulsar. **Regla**: solo lo subido por quien tiene los derechos (estudio, filmoteca, el propio autor: Mosfilm `@Mosfilm_eng`, NFB…) o dominio público; nunca subidas de terceros de películas con derechos. En Mosfilm los subtítulos van grabados, una subida por idioma: mirar el título original del vídeo (oEmbed) para saber cuál es. Nada que ya esté en Cine abierto. `node scripts/comprobar-youtube.mjs` dice qué vídeos han caído. Tras añadir entradas, `node --env-file=.env scripts/fetch-youtube.mjs` rellena título, año, director e imagen para la sección «En YouTube» de Cine abierto.
- La crítica de su época (src/data/critica.json, lib/critica.ts): fragmentos leídos en el escaneo, nunca del OCR sin revisar; también prensa en castellano (Cine-Mundial). Herramientas y candidatas en `scripts/.critica/` (no se versiona).
- Diario: UNA regla. Si una película queda vista (marcarla, puntuarla, reseñarla, favorita) tiene un visionado con fecha (`ensureFirstViewing` en POST /api/me/films: «Cuándo la viste» u hoy), y con él sale en diario, «Últimos visionados» y resumen del año; la nota va al último visionado apuntado; «Vista otra vez» añade revisionados; «Quitar» borra también los visionados. Migración 0028 completó los que faltaban (`source = 'auto'`).
- `integrations/sw-version.mjs`: en cada build calcula la versión de caché del service worker (PWA) a partir del contenido.

## Comandos
```bash
npm install
npm run dev           # http://localhost:4321 (lee .env si existe)
npm run build && npm start
npm test              # vitest run
npm run comprobar     # antes de cada commit: tests, build, tipos y comprobaciones de seguridad
npm run tipos         # solo los tipos (tsc; necesita haber hecho un build antes)
npm run db:generate   # tras tocar src/db/schema.ts (commitea drizzle/)
npm run db:migrate
node --env-file=.env scripts/<script>.mjs   # generadores que usan TMDB
```
Para la BD en local: `docker run -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=cine -p 5432:5432 postgres:16-alpine`.

## Convenciones
- **Ninguna clave llega al navegador.** Nada de variables `PUBLIC_` para secretos: el cliente solo habla con `/api/*`.
- CSP estricta, sin `unsafe-inline` en scripts. Los scripts del cliente no pueden ir en línea.
- Todo texto visible pasa por `src/i18n/ui.ts` y se traduce a **los 5 idiomas** (hay test de i18n). El contenido editorial (artículos, dosieres) también existe en los 5 idiomas.
- Los commits van en castellano y describen el efecto para el usuario, no el cambio técnico (p. ej. «Info: el contador ya no enseña 30.800 mientras carga»).
- Los comentarios del código, en castellano, explican el **porqué** (ver `docker-compose.yml` o `integrations/sw-version.mjs`).
- Cada versión publicada se anota en `src/data/changelog.json` (5 idiomas, lenguaje llano) y se muestra en `/changelog`. El CRM (`adminscinearchive`) también edita ese archivo.
- El VPS tiene 1,8 GB de RAM: hay techos de memoria por contenedor y Postgres admite 25 conexiones (app 10, Umami 4). Cuidado al añadir servicios o pools.
- Lo nuevo en `src/lib/` lleva su test en `tests/`.
- Cuadrículas (`.ruled`): columnas que dividan el número de elementos cuando es fijo (si no, el hueco sale rayado), y nada de `md:grid-cols-12` con huecos grandes: a 768 px la columna lateral se queda en nada. Mejor dos columnas con mínimo (`md:grid-cols-[minmax(15rem,1fr)_minmax(0,2fr)]`).

## Despliegue
- GitHub Actions pasa los tests y construye las imágenes `app` y `caddy` en GHCR (`.github/workflows/ci.yml`). El VPS no compila: `git pull && docker compose up -d --build` solo descarga la última imagen (`pull_policy: always`). Hay que esperar a que la CI salga en verde, o bajará la imagen anterior. Las migraciones se aplican al arrancar `app`.
- Reserva si GitHub o GHCR fallan: `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build --no-deps app`. Evita compilar Caddy en el VPS: ahoga la web.
- Sergio despliega a mano (`git pull && docker compose up -d` en el VPS) cuando la CI de `main` sale en verde: el VPS va al día con `main`. Por eso a `main` solo llega lo que ha pasado `npm run comprobar`.
- Volver atrás: `scripts/vps/volver.sh <commit>` pone la imagen de ese commit (`APP_TAG`); el siguiente Autodeploy vuelve a latest.
- Rastreadores: Caddy corta los que no respetan robots.txt y registra las peticiones (un par de días); `scripts/vps/rastreadores.sh` las resume. La CI valida el Caddyfile: si sale en rojo, no despliegues.
- CPU: `scripts/vps/consultas.sh` lista las consultas que más tiempo de Postgres gastan (pg_stat_statements).
- Logs: `docker compose logs -f app`. Copias: `scripts/vps/backup.sh` cada noche (cron de `scripts/vps/instalar-cron.sh`), 7 días en `backups/` del VPS, sin los datos de `films_cache`; se restauran con `scripts/vps/restaurar.sh`. El mismo cron limpia Docker los domingos.
- Disco: `films_cache` se poda sola cada día (`src/lib/cachecap.ts`, tope de 20.000 películas sin dueño) y `/api/health` avisa si queda menos del 15 % libre.
- Postgres solo escucha en `127.0.0.1:5432` del VPS. El CRM entra por túnel SSH.
- Variables de entorno: ver `.env.example`. El `.env` nunca se versiona.

> El estado del trabajo (qué se hizo, qué falta) está en `STATUS.md`. Hay que actualizarlo al terminar cada tarea: siempre refleja lo último que se ha hecho.
