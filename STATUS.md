# Estado del proyecto

> Lo mantiene el agente de IA (Claude Code, Gemini CLI u otro) al terminar cada tarea. Es la memoria de trabajo: dónde se quedó y qué viene después.

## Estado actual
En producción en cinearchive.es: Foro con cineclub sincronizado y, desde el 17 nov, respuestas en árbol, citas del archivo como tarjetas, votos, editar, spoilers, menciones, seguir hilos, no leídos, avisos (también por correo), denuncias con /foro/moderacion y conversaciones en las fichas (v1.19 del changelog, migraciones 0030 y 0031; todo comprobado en producción el 17 nov: citas de TMDB, respuestas, votos, avisos, correo del foro y /foro/moderacion); «¿Qué echaban el día que…?», juegos Reparto y ¿En qué año?, 20 colecciones, Cine abierto con 159 películas, diario con una sola regla (vista = visionado con fecha) y correos a usuarios desde /admin (probados por Sergio el 17 nov). Astro 7, despliegue desde GHCR, films_cache con tope.

## Siguientes pasos
- [ ] Altas de los jueves: lo programado (2 películas, 2 libros, 2 revistas) llega hasta el 21-01-2027. Para el 28-01 y siguientes, añadir piezas con `"alta"` (docs/mantenimiento.md, apartado 1). Ideas que quedaron fuera el 12-12: Go West, Salomé (1923), El estudiante de Praga (1913), The Big Parade, The Crowd, Neighbors, Greed; libros: Motion Picture Problems (Seabury, 1929), Modern Photoplay Writing (Dimick, 1922); revistas: Exhibitors Herald 1920-21, Motion Picture News 1927 y 1929, Photoplay 1922 y 1924.
- [ ] Gemini CLI: instalarlo, registrar ProjectHub con `npm run instalar -- --clientes gemini` y probar una tarea pequeña siguiendo docs/trabajar-con-gemini.md.
- [ ] (Opcional) GitHub: proteger `main` para que no acepte cambios con la CI en rojo (Settings → Branches → regla para main → exigir la comprobación «test-y-build»).
- [ ] Juegos con cuenta: tras desplegar (migración 0037), jugar un reto con sesión y mirar «Con tu cuenta» en /games. Antes no se guardaba nada en la cuenta: las cifras empiezan de cero.
- [ ] Postgres: contadores a cero el 11-12-2026 (`consultas.sh reset`); hacia el 14-12 mirar `consultas.sh` y los aciertos de caché a los dos o tres días. Si los sitemaps siguen arriba, columnas generadas en films_cache (adult, vote_count, con sinopsis) para no leer el JSON entero.
- [ ] Foro sembrado el 9-12 (los 10 hilos de @cinearchive): responder desde tu cuenta a quien escriba en ellos los primeros días.
- [ ] Artículos programados: 12 escritos, uno cada jueves del 3-12-2026 al 18-02-2027 (src/data/programados/). Para seguir la serie, añadir archivos con fecha a partir del 25-02-2027. Hechas también 28 películas y 18 números de revista (sesión del 28-11).
- [ ] Cineclub: los 26 largos nuevos llevan `cineclub: false` para no mover la rotación ya anunciada. Para meter alguno, fijarlo en src/data/cineclub.json (fecha, hora, película); quitar el `false` cambia las películas de todas las sesiones no fijadas. Se puede hacer cuando el cineclub pase del 20-12.
- [ ] Lanzar de vez en cuando `node --env-file=.env scripts/fetch-pd.mjs`: avisa de las películas que Internet Archive retira («Ya no son movies»). El 28-11 había 7 rotas en producción; se arreglan con el campo `ia`. Repasado el 10-12 (ver sesión) (otra copia, misma URL de ficha).
- [ ] La crítica de su época, siguiente tanda: quedan unas 31 de 1915-1929. Hechas el 10-12 Ello, El legado tenebroso, Alas, El héroe del río, El cameraman, Los cuatro cocos, El pirata negro, El hermanito y El viento. The Freshman: en Film Daily 1925 (filmdaily3134newy hoja 794) solo sale la recopilación de diarios de Nueva York; buscar su reseña propia (en 1925-26 el formato es «Type of Story», no «Length»). Siguen sin salir The Lodger, El gabinete…, Usher, Berlín, Achmed, Pandora, El hombre de la cámara y las de vanguardia (probar Variety y Close Up); Häxan, Nosferatu y Ballet mécanique con su título y fecha de estreno en EE. UU. Herramienta: scripts/.critica/ (candidatos.md con `node scripts/fetch-critica.mjs`; recorte.tmp.mjs recorta la reseña y la cabecera con la fecha a partir de una búsqueda inside.php; si Node no conecta con archive.org, bajar la página con curl). Después, 1900-1919 y 1930-1950. Prensa en castellano empezada el 11-12 (Cine-Mundial, 8: Amanecer, El navegante, El Golem, El hombre mosca, El circo, Metrópolis, Robin de los bosques y El jorobado de Notre Dame): candidatas en scripts/.critica/candidatas-cinemundial.txt (las reseñas llevan cabecera «TÍTULO (Original) "Productora" — N metros»); Fausto (cinemundial12unse hoja 134) sigue en la p. 143 impresa. Quedan por mirar en Cine-Mundial: La marca del Zorro (06unse hoja 299), El ladrón de Bagdad, El último (11unse 704), Intolerancia, Las dos huérfanas, Una semana (06unse 830 es «One Wild Week», no es esa), El mundo perdido y El fantasma de la ópera (buscar su «Nuestra opinión»: la cabecera de la reseña con «metros»). En Cinelandia de 1931 sale Milestone, pero es un perfil, no una reseña.
- [ ] Search Console: el 28-11 se cambió lo que se ofrece a Google (ver sesión). Tras desplegar: en Search Console enviar sitemap-editorial.xml y volver a enviar sitemap-films.xml y sitemap-people.xml; pedir validación de «Página con redirección» y de «No se ha encontrado (404)». En 2-4 semanas comparar indexadas (9.449 el 23-11) y «rastreadas sin indexar» (38.966). Las de adultos pasarán a 404 y las fichas flojas a «noindex»: es lo buscado. Verificada con public/googlea443dd55fa015b63.html (no borrar).
- [ ] Cine abierto subtitulado por la comunidad (idea 1) y visionado comentado (idea 2): aparcadas hasta que haya comunidad.
- [ ] Difundir la web: lista de sitios en el vault (SEO y difusión).
- [ ] (Aparcado) Más cine con permiso: la NFB de Canadá deja incrustar (nfb.ca/film/<slug>/embed/player/, oEmbed con datos). Probado el 8 nov desde España: 44 de 50 se ven (todas las clásicas de McLaren, Óscar…). Sus condiciones piden uso no comercial y enlace a la NFB; antes, pedirles permiso por escrito. El reproductor carga Google Tag Manager: cargarlo solo al pulsar, frame-src en la CSP y mención en privacidad.
- [ ] Comparar el contador con Umami para saber desde cuándo había visitas falsas (Sergio pasa los números).
- [ ] Copia de las copias fuera del VPS: el CRM 0.4.0 (cinearchiveCRM ff27fed) ya las baja desde la pestaña Servidor; probado. Queda decidir si se hace solo cada semana.
- [ ] Tras desplegar lo del 8 nov (Wikidata al llegar, IP de Oracle fuera, films_cache): repetir «Rastreadores» y la consulta de films_cache por horas y comparar la carga con el 7 nov (1,5, CPU al 100 % a ráfagas).
- [ ] Tras desplegar lo del 12 nov: comparar la CPU del VPS con la de antes (las fichas en gl/eu/ca/es ya no piden TMDB si la fila de films_cache tiene menos de un día y su `_lang`; el inglés sí). Las filas viejas se rehacen solas la primera vez que se abren.
- [ ] Pendiente de decidir: Disallow en robots.txt para /gl/, /eu/ y /ca/ en film/ y person/ (más de la mitad del rastreo, pero Google dejaría de indexar las pocas fichas traducidas). Baidu se deja entrar (decisión de Sergio).
- [ ] Umami a dieta: límite de memoria de su Node, como la app (hoy ~140 MB).
- [ ] Revisar en Umami qué secciones se usan y dónde se va la gente antes de añadir nada nuevo.
- [ ] Productora: que Piensa asocie productora.cinearchive.es al hosting WordPress con SSL (el HSTS de cinearchive.es exige HTTPS), subir el tema 1.3.0 y rellenar «Ese no era».
- [ ] Valorar crear una asociación cultural y pedir ISSN para optar a la subvención de revistas de cultura 2027 y a Claude for Nonprofits.
- [ ] Si crece el tráfico: que Caddy sirva directamente lo prerenderizado y /_astro (sin pasar por Node), o Cloudflare delante.
- [ ] Tras desplegar 44d6c9e y 8ce9483: probar en producción /games (Fotograma actuales y clásicos, Cronología y la nota, diario e ilimitado), el foco con tabulador en la portada, /search?q=kubrick sin saltos y que cerrar sesión siga funcionando.
- [ ] Juegos, siguiente fase: estadísticas en la cuenta con insignias y clasificación entre la gente que sigues (Reparto ya está hecho).
- [ ] Valorar un generador para las crónicas con fotos: de zip + nombres por foto a fotos en tres tamaños y galería escrita en articles.ts.
- [ ] Comprobar en producción con sesión real que la cabecera no salta y que llegan las notas de OMDb (el 8 nov la cuota estaba agotada).
- [ ] Probar el correo por seguidor nuevo en producción (casilla en Preferencias y que otra cuenta te siga): en local no hay Resend.
- [ ] Primera sesión real del cineclub: viernes 20 nov 22:00 («El circo»); comprobar vídeo (media-src en Caddy), sincronía y chat con varias personas.
- [ ] Crónicas con fotos del Festival de Sevilla si Ana Gómez Collado pasa más (campo photos, fotos a 3600/1800/900 px).
- [ ] Probar el correo de estrenos antes del domingo 13-12 (18:00): en /admin, recuadro «Estrenos de los domingos» bajo Correos → «Ver el correo» y «Enviarme una prueba»; revisarlo en Gmail y en el móvil.
- [ ] Revisar en el móvil lo añadido estas semanas (foro, notificaciones, estrenos, atlas)
- [ ] Rejillas `.ruled` con la última fila incompleta dejan una celda vacía cerrada (es a propósito, ver global.css); si molesta, decidir caso por caso (p. ej. /games con 5 juegos en 3 columnas).
- [ ] Jueves 17-12: comprobar en producción que las seis altas salen primero en portada con «Novedad» y en la barra amarilla
- [ ] Repasar con sesión la responsividad de las páginas privadas (cuenta, diario, estadísticas, listas), que no se revisaron

## Última sesión

### 2026-12-12 (preparado para seguir sin Claude Code)
- `AGENTS.md` es ahora el archivo de instrucciones único, válido para cualquier agente: completo y con reglas de trabajo (rama por tarea, cambios pequeños, comprobar siempre, preguntar antes de commit) y zonas peligrosas (migraciones, Docker/Caddy, auth, secretos, CI). `CLAUDE.md` solo lo importa.
- `npm run comprobar` (scripts/comprobar.mjs): tests, build y, además, migraciones existentes modificadas, `.env` versionado y JSON de `src/data/` rotos. `--rapido` sin build.
- `.gemini/settings.json`: Gemini CLI lee `AGENTS.md` y guarda punto de restauración.
- docs/mantenimiento.md (tareas habituales paso a paso) y docs/trabajar-con-gemini.md (cómo pedirle las cosas y cuándo parar).
- Arreglos vistos en producción: la sala del cineclub tenía un `import` fuera del `<script>` (se pintaba como texto y la cuenta atrás no iba en el velo) y la cuenta atrás salía en horas («149:01:31»); ahora cuenta días aparte (lib/cineclubsync.ts `cuentaAtras`, con test). Causa de fondo: los colores con opacidad (`bg-ink/80`, `border-ink/30`, `text-white/80`…) no se generaban porque el color era `var(--c-ink)` a secas; ahora ink, charcoal, on-accent y white van en canales RGB (`--c-*-rgb` en global.css, en los dos temas). Efecto en toda la web: esas líneas finas ya no salen en negro pleno y el modal de borrar reseña tiene velo. Portada: la cabecera mide 38rem (antes 32) para que la foto de la película del día salga casi en 16:9 y en móvil va en 16:9.
- Altas del 31-12 al 21-01 (6 por jueves): películas Las tres edades, Ménilmontant, Cabiria, Charlot en la calle de la Paz, Within Our Gates (copia hallada en la Filmoteca Española), La sonriente Madame Beudet, El hombre sin piernas y Lonesome (las largas con `cineclub: false`); libros de Chaplin (1916), Fairbanks, Louella Parsons, Rob Wagner, The Truth About the Movies, The Sins of Hollywood, Star-Dust in Hollywood y Hands of Hollywood; revistas Photoplay 1923 y 1917, Cinéa 1922 y 1923 (las primeras en francés: filtro «Français» en /archive), Moving Picture World 1914, Motion Picture Magazine 1923, Picture-Play 1920-21 y Motion Picture News 1928. Textos de las revistas sacados de su OCR (cada blurb cita lo que de verdad trae el volumen). Portadas de tapa lisa cambiadas a mano por la del primer número o la portadilla. Comprobado en local adelantando la tanda del 31 a hoy (portada, barra amarilla, ficha en euskera, filtro) y devuelta a su fecha.
- Tipos: arreglados los 18 errores antiguos de `tsc`; ahora `npm run tipos` va en la CI (después del build, que genera `.astro/`) y en `comprobar`. Los `.astro` no los mira tsc (haría falta @astrojs/check).

### 2026-12-11 (responsividad y cuadrículas)
- Revisión de 50 páginas a 375, 768, 1024 y 1440 px (desbordes, textos que se salen, últimas filas a medias). Ninguna desbordaba en horizontal.
- Ficha de película y de persona: eran 12 columnas con huecos de 48 px; a 768 px «Dónde ver» se quedaba en 190 px y se montaba sobre la ficha, y la foto de persona en 130 px. Ahora dos columnas con mínimo (15rem / 13rem).
- Cuadrículas (global.css): el hueco de una última fila a medias se ve rayado (casilla vacía), las celdas parten palabras largas y los títulos de revistas y libros siguen al ancho de su tarjeta (`.ajusta-titulo`, cqi). Columnas que dividen bien: estanterías de Cine abierto a 12, filmografías de 30 en 30, Descubrir y búsqueda a 2/4/5, colecciones según su número, hemeroteca de portada a 4, y el último elemento se estira en juegos, glosario, «Qué hay» y menciones.
- Ojo: un comentario {/* */} dentro de un ternario del marcado rompe la página (Descubrir dio 404 un rato en local).
- Altas de los jueves a 2 películas + 2 libros + 2 revistas y artículo; tandas del 17-12 y 24-12 preparadas; marca «Novedad» en portada y barra amarilla (lib/novedades.ts, lib/teletipo.ts, /api/teletipo)
- Revisión de responsividad en ~50 páginas a 375/768/1024/1440: fichas de película y persona a dos columnas con mínimo (antes «Dónde ver» se montaba sobre la ficha en tableta)
- Cuadrículas sin huecos: estanterías de 12, filmografías de 30, Descubrir/búsqueda 2/4/5, colecciones según número; última fila a medias rayada; títulos de tarjeta ajustados con cqi (.ajusta-titulo)
- Commit be5936f subido, CI en verde y desplegado por SSH; comprobado en producción (teletipo, ficha nueva, Descubrir, alta del 17 aún oculta)

### 2026-12-11 (altas de los jueves)
- Lo nuevo de la semana va primero: lib/novedades.ts (lo que entró en los últimos 7 días, por `alta` o `added`) ordena la portada (películas, libros, hemeroteca) con la marca «Novedad», y lib/teletipo.ts abre la barra amarilla con el artículo y la tanda del jueves. En las páginas prerenderizadas la barra se pone al día en el navegador con /api/teletipo.
- Preparadas las altas del 17-12 y el 24-12 (2 películas, 2 libros y 2 revistas cada una), con portadas revisadas a mano (Cine-Mundial 1923 y 1927 y Chaplin llevaban tapa de tela). Comprobado en local adelantando tres al día de hoy y devolviéndolas a su fecha.
- Kansas City Confidential y The Big Combo ya estaban como «El cuarto hombre» y «Agente especial»: buscar por tmdbId, no por título.

## Decisiones
- **films_cache con tope** (7 nov): 20.000 películas sin dueño como mucho; las de usuarios no se borran nunca. Las copias de seguridad no llevan sus datos.
- **Visitas solo con JavaScript** (7 nov): el contador cuenta el aviso del navegador, no las peticiones al servidor, para que los rastreadores no lo inflen. Lo inflado hasta entonces se queda.
- **SSR y claves solo en el servidor**: ninguna API key se expone al navegador; todo pasa por `/api/*`.
- **"Dónde ver" desde TMDB (JustWatch)** en lugar de Watchmode, porque su plan gratuito se agotaba.
- **Umami dentro del Postgres existente** (base propia, no servidor propio) para no gastar 150 MB más de RAM. Versión clavada en 3.4.0.
- **Versión del service worker calculada del build** (`integrations/sw-version.mjs`) para que la caché no crezca sin límite.
- **Castellano sin prefijo** en la URL canónica (`cinearchive.es/...`).
- Techos de memoria por contenedor y Postgres ajustado a un VPS de 1,8 GB.
- Importación de Letterboxd: lo que ya hay en Cine Archive gana; Letterboxd solo rellena huecos y reimportar no duplica.
- Fichas en gallego, euskera y catalán sin sinopsis traducida se sirven con noindex para no anunciar copias en castellano como traducciones.
- Las secciones bajo /u/<usuario>/ no pueden llamarse como una página de primer nivel (diary, watchlist…): el comodín de idioma [...lang] las captura. Por eso son viewings/favorites/pending.
- `typescript` va declarado en devDependencies a propósito: better-auth 1.7 se instala con `--legacy-peer-deps` por peers opcionales de frameworks que no usamos, y sin esa línea typescript se cae del lockfile y `npm ci` falla en Docker.
- Antes de añadir secciones nuevas, mirar qué se usa: la Fonoteca se publicó y se retiró en tres días.
- Una nota sin texto no es una reseña: en el perfil sale como estrellas en los visionados, no como tarjeta.
- «Volver» usa history.back() solo si el enlace apunta exactamente a la página anterior (mismo origen, ruta y consulta); si no, navega al href. Así no hay bucles y se conserva el scroll.
- Todo ?next= pasa por safeNext(): solo rutas que empiezan por / en el propio sitio, sin // ni /\ ni /login.
- Juegos con imágenes de TMDB (fondos sin texto) aunque sean de películas con derechos: Sergio asume el riesgo; crédito «Imágenes: TMDB» y retirada por contacto@cinearchive.es. Los clásicos usan fotogramas propios de Cine abierto (dominio público).
- Juegos sin cuenta: progreso y rachas solo en localStorage; las soluciones nunca viajan al navegador antes de terminar. El ilimitado elige la película con un HMAC de la semilla y BETTER_AUTH_SECRET.
- Los retos diarios salen de la bolsa src/data/games/pool.json: regenerarla cambia los retos de los días siguientes.
- Nada de emojis en la web: iconos en SVG y ▶/↗/✕ con el selector de texto U+FE0E.
- Boletín encendido por defecto para cuentas existentes (art. 21.2 LSSI, decisión de Sergio) con baja en un clic; nunca baja por GET.
- Cineclub sin WebSockets (sondeo cada 4 s) por la RAM del VPS; calendario sin base de datos, fijadas en src/data/cineclub.json.
- Ideas 1 y 2 (subtítulos de la comunidad, visionado comentado) aparcadas hasta que haya comunidad.
- **Foro: citas como referencia** (17 nov): `[[tipo:id]]` en el texto, no el título copiado; se pinta en el idioma de quien lee y se guarda en forum_cites para «En el foro» de cada ficha.
- **Avisos del foro en tabla** (17 nov): forum_notifications se llena al publicar (reply > mention > follow, uno por persona y mensaje). El correo del foro está apagado por defecto y manda como mucho uno por hilo cada media hora.
- **Probar en local en este equipo** (17 nov): Node 22.12 no vale para Astro 7 ni hay Docker; se usa Node 22.23.5 portátil (npm node-win-x64) y Postgres 16 portátil (embedded-postgres, puerto 5433, base en UTC), ambos fuera del repo.
- El atlas sigue las fronteras de la ONU, no las de hecho: Palestina y el Sáhara Occidental tienen forma propia y el Sáhara se ve entero (decisión de Sergio, 9-12-2026)
- Changelog renumerado seguido (Sergio no quiere huecos): la versión actual pasa de 1.25 a 1.20. Las versiones de HISTORY.md anteriores al 10-12 usan la numeración vieja. Los lectores del RSS verán una vez como nuevas las entradas renumeradas (el guid lleva el número).
- Cuadrículas: columnas que dividan el número fijo de elementos; nada de md:grid-cols-12 con huecos grandes (anotado en CLAUDE.md)

## Problemas conocidos
- Margen de RAM y conexiones muy justo en el VPS: cualquier servicio nuevo tiene que caber en lo que queda.
- Si no hay `RESEND_API_KEY`, la confirmación de correo se desactiva sola (se avisa en el log).
- Toda la web (incluido lo estático) pasa por un único proceso de Node en el VPS.
- El arrastre de Cronología solo se ha probado con eventos de puntero simulados (y con los botones de subir y bajar); falta probarlo con el dedo en un móvil real.
- No se han visto los errores de producción: hay que mirarlos en el VPS (docker compose logs --since 168h app | grep -ci error).
- Persona: el país del lugar de nacimiento sale en el idioma de la página («Rimini, Emilia-Romagna, Italia»; lib/birthplace.ts con tests). Ciudad y región, como vienen de TMDB. Del nombre inglés al código con Intl (más alias: USA, UK, Czech Republic, Turkey…) y de ahí a `countryName`; los países históricos (Unión Soviética, Imperio ruso, Alemania Occidental, Checoslovaquia, Inglaterra, Escocia…) llevan su nombre en los 5 idiomas y no se cambian por el de hoy. Lo que no se reconoce queda como venía. Comprobado en local: Fellini (es y eu) y Tarantino. Tests 860.
- Cine abierto, repaso de Internet Archive (10-12): `fetch-pd.mjs` sin avisos (las 159 siguen siendo «movies»), y además, para cada una, restricciones y el MP4 que usaría el cineclub. Arreglada *Santa Claus Conquers the Martians*: su ítem pasó a pedir sesión en archive.org (`loggedin`), así que nadie sin cuenta allí la veía; ahora `ia: SantaClausConquerstheMartians1964` (feature_films, 81 min, 480p; `published` y `copy` de esa copia). *Viaje a la Luna* solo tiene WebM: el reproductor incrustado lo reproduce (probado) y, con 13 min, no entra en el cineclub, así que se deja. Häxan y Our Hospitality dan 500 a HEAD pero descargan bien (206). Script de comprobación usado: HEAD/GET con rango al MP4 que elegiría lib/iavideo; si se repite, convendría meterlo en fetch-pd.
- La crítica de su época: las seis de los años 30-40 que faltaban, leídas en el escaneo (43 en total): Sin novedad en el frente (Harrison's Reports, 10-5-1930), Marruecos y El ángel azul (The Film Daily, 16-11-1930, pp. 10 y 11, el mismo domingo), Al servicio de las damas (Film Daily, 16-6-1936, preestreno), Barba Azul (Harrison's, 14-10-1944) y Detour (Harrison's, 10-11-1945). Truco para encontrar la reseña y no los anuncios: Lantern con el título y vocabulario de la ficha técnica (`"Morocco" AND Sternberg AND Cameraman`; en Harrison's, `AND Running` o el estudio). fetch-critica se queda con 12 páginas por película y casi todas eran anuncios. Notas con el título de la web en cada idioma (pdTitle: gl/eu caen en el castellano).
- La crítica de su época, años 20: seis más (49 en total), todas de The Film Daily y leídas en el escaneo: Ello (13-2-1927, p. 8), El legado tenebroso (15-5-1927, p. 7), Alas (21-8-1927, p. 8), El héroe del río (20-5-1928, p. 5), El cameraman (23-9-1928, p. 9) y Los cuatro cocos (2-6-1929, p. 9). Después, tres más (52 en total): El pirata negro (21-3-1926, p. 6), El hermanito (30-1-1927, p. 6) y El viento (11-11-1928, p. 4). Búsqueda: `"<título>" AND <director o estrella> AND Length`; la fecha sale de la cabecera de la página, no de los metadatos del volumen.
- Sin comprobar en producción tras el despliegue: «Con tu cuenta» en /games (migración 0037), fragmentos de 30 s de la banda sonora (CSP media-src de Caddy) y las reseñas de Cine-Mundial en Cine abierto
