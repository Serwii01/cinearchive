# Estado del proyecto

> Lo mantiene Claude al terminar cada tarea, sin esperar a `/cerrar`. Es la memoria de trabajo: dónde se quedó y qué viene después.

## Estado actual
En producción en cinearchive.es: Foro con cineclub sincronizado y, desde el 17 nov, respuestas en árbol, citas del archivo como tarjetas, votos, editar, spoilers, menciones, seguir hilos, no leídos, avisos (también por correo), denuncias con /foro/moderacion y conversaciones en las fichas (v1.19 del changelog, migraciones 0030 y 0031; todo comprobado en producción el 17 nov: citas de TMDB, respuestas, votos, avisos, correo del foro y /foro/moderacion); «¿Qué echaban el día que…?», juegos Reparto y ¿En qué año?, 20 colecciones, Cine abierto con 159 películas, diario con una sola regla (vista = visionado con fecha) y correos a usuarios desde /admin (probados por Sergio el 17 nov). Astro 7, despliegue desde GHCR, films_cache con tope.

## Siguientes pasos
- [ ] Foro sembrado el 9-12 (los 10 hilos de @cinearchive): responder desde tu cuenta a quien escriba en ellos los primeros días.
- [ ] Banda sonora, más adelante: fragmentos de 30 s de Deezer/iTunes en un `<audio>` (habría que añadir sus dominios a `media-src`). Sin reproductores incrustados de Spotify/Deezer (cookies de terceros, CSP).
- [ ] Artículos programados: 12 escritos, uno cada jueves del 3-12-2026 al 18-02-2027 (src/data/programados/). Para seguir la serie, añadir archivos con fecha a partir del 25-02-2027. Hechas también 28 películas y 18 números de revista (sesión del 28-11).
- [ ] Cineclub: los 26 largos nuevos llevan `cineclub: false` para no mover la rotación ya anunciada. Para meter alguno, fijarlo en src/data/cineclub.json (fecha, hora, película); quitar el `false` cambia las películas de todas las sesiones no fijadas. Se puede hacer cuando el cineclub pase del 20-12.
- [ ] Lanzar de vez en cuando `node --env-file=.env scripts/fetch-pd.mjs`: avisa de las películas que Internet Archive retira («Ya no son movies»). El 28-11 había 7 rotas en producción; se arreglan con el campo `ia` (otra copia, misma URL de ficha).
- [ ] La crítica de su época, siguiente tanda: hay 30, todas las de los años 20 con reseña en Photoplay, Film Daily, Motion Picture News o el National Board of Review (v1.19). De los 20 faltan Steamboat Bill Jr., The Cameraman, The Lodger, El gabinete… de Usher, Berlín, Achmed, Pandora, El hombre de la cámara, The Cocoanuts y las de vanguardia: en estas revistas solo salen en listados o recopilaciones de prensa; probar Variety (lenta) y Close Up. Herramienta: scripts/.critica/candidatos.md (se rehace con `node scripts/fetch-critica.mjs`, caché en scripts/.critica/). Häxan, Nosferatu y Ballet mécanique no salen: se estrenaron en EE. UU. años después (Nosferatu en 1929, Häxan como «Witchcraft Through the Ages»); buscarlas con --desde/--hasta y su título de allí. Después, 1900-1919 y 1930-1950, y prensa en castellano (Cine-Mundial, Cinelandia).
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
- [ ] Probar el correo de estrenos antes del domingo 13-12 (18:00): enviar una prueba al admin y revisarlo en Gmail y en el móvil
- [ ] Revisar en el móvil lo añadido estas semanas (foro, notificaciones, estrenos, atlas)
- [ ] Persona: el lugar de nacimiento viene de TMDB en inglés («Rimini, Emilia-Romagna, Italy»); valorar traducir al menos el país.
- [ ] Rejillas `.ruled` con la última fila incompleta dejan una celda vacía cerrada (es a propósito, ver global.css); si molesta, decidir caso por caso (p. ej. /games con 5 juegos en 3 columnas).
- [ ] La crítica de su época, años 30-40 que no salieron: Sin novedad en el frente, Marruecos, El ángel azul, Al servicio de las damas, Detour, Barba Azul (la búsqueda no dio reseña: probar Variety y Motion Picture Daily con --desde/--hasta).
- [ ] Programar también películas, libros y revistas los jueves. (1) Campo opcional `alta` (YYYY-MM-DD) en pdfilms.json, library.json y en el JSON de revistas. (2) Filtro por fecha como `publishedArticles` en listado, ficha (404 antes de su día), portada, buscador, sitemap y cineclub. (3) Pasar cinema/library/archive de `prerender = true` a servidor con caché corta (mirar la carga en el VPS). (4) Tests y calendario. Antes, preguntar a Sergio cuántas piezas de cada tipo salen por jueves.

## Última sesión

### 2026-12-10 madrugada (Search Console y recorte de fichas para buscadores)
- Search Console (la propiedad es la de prefijo `https://cinearchive.es/`, no la de dominio): 28 días con 63 impresiones y 25 clics, todos de «cine archive»/«cinearchive». Indexación del 4-12: 9.272 indexadas sin impresiones (fichas raras, muchas gl/eu/ca de antes del noindex), 39.102 «rastreadas: sin indexar», 1.842 bloqueadas por robots, 1.767 redirecciones, 994 noindex. *El viaje a la Luna* en Cine abierto no está en Google: canónica con barra (lo arregla 8becee5) y ningún sitemap la listaba. Enviado `sitemap-index.xml` el 9-12 (al principio «No se ha podido obtener»; desde fuera responde 200, revisar el jueves).
- Recorte (lib/indexable.ts): una ficha de película se ofrece si es curada, si tiene sinopsis y reseñas públicas o hilos del foro, o si tiene sinopsis y `MIN_VOTOS` = 1.000 votos (era 50). Una persona, si es Figura o tiene biografía y dirige o encabeza (puesto ≤ `MAX_PUESTO`) una película curada o con 1.000 votos (`personaConPeso`; antes bastaban 5 películas). Los sitemaps usan el mismo corte. En local: Matrix y Tarantino indexables; Flores en el ático, El concierto, Alexander Fu Sheng con noindex; sitemap de películas 3.742 URLs.
- 10-12, desplegado y comprobado en producción (hubo que desplegar dos veces: la primera bajó la imagen anterior). Pedida la indexación a mano de 10 páginas, ninguna estaba en Google: /cinema, /cinema/le-voyage-dans-la-lune-1902, /atlas, /dossiers, /archive, /collections, /library y los artículos de Buster Keaton, Segundo de Chomón y el expresionismo alemán (/atlas, /collections y los tres artículos, «Google no reconoce esta URL»). Otro día: más de Cine abierto y más artículos (cupo de ~10 al día).
- Pendiente de Sergio: Bing Webmaster Tools.
- Ojo: el sitemap de personas sigue topando en 3.000 (6.000 URLs) y no puede mirar la biografía, así que algunas listadas llevan noindex.
- Cierre del relevo del 9-12 14:44: banda sonora y figuras del perfil se probaron y publicaron en casa esa noche (8ea0a3f y siguientes, ya en main). Lo demás de esa noche está en las entradas del 9-12 y 10-12. En A25-PC14: main al día y ramas locales musica/banda-sonora y perfil/figuras-seguidas borradas.
- Changelog: versiones del mismo día unificadas, en los 5 idiomas, y numeración seguida sin huecos (de 1.0 a 1.20): 1.6+1.7 → v1.6 (8-9), 1.8.1+1.9+1.10 → v1.8 (15-9), 1.11.1+1.12+1.12.1 → v1.10 (1-10), 1.21–1.24 → v1.19 (17-11); la antigua 1.25 (móvil, dónde ver, banda sonora) es ahora la v1.20. Títulos nuevos que juntan los de cada grupo; cambios en orden (lo principal primero). Tests 846 y build OK.
- Revisión de maquetación en producción (1440, 820 y 375 px; ~25 páginas) con un script que busca desbordes, filas de rejilla desiguales, carruseles con tarjetas de distinta altura e imágenes rotas. Arreglado: (1) carruseles `.ruled` del móvil (portada, reparto y parecidas en la ficha): al deslizar perdían el filete de arriba/abajo (el ::after no sigue al scroll) y `h-full` dejaba cada tarjeta a una altura; ahora el marco es el borde de la caja (global.css, @media para max-md/max-sm:overflow-x-auto); (2) /games: «Jugar» y las barras de modos alineados en cada fila con subgrid; (3) ficha: «Datos curiosos» con número impar, el último ocupa la fila entera; (4) ficha: el país salía en inglés («United States»), ahora countryName por código (y countryName ya no devuelve el código en es/en para países fuera de la tabla: usa Intl); (5) persona: el oficio salía en inglés («Directing»), ahora deptLabelKey. Tests 846 y build OK.
- Segunda pasada visual (Sergio: «la portada en móvil está rota en los scrolls horizontales»). Revisadas a 375, 700, 820 y 1440 px: portada, ficha, persona, Cine abierto, hemeroteca, foro e hilo, artículo, dosier, colección, estrenos, cines, buscador, juegos. Añadido: las media queries de los carruseles usan el mismo corte que Tailwind (`not all and (min-width: 768px/640px)`), así no tocan tableta ni escritorio; IssueCard: el enlace llena la tarjeta (flex-1) para que estirar la tarjeta no deje zona muerta; portada móvil: títulos de la biblioteca a 3 líneas y texto de colecciones a 4 (las tarjetas medían 500 px); FilmScores: con un número impar de notas, en móvil la última ocupa la fila (antes, «TMDB 7.8» + casilla vacía). Probado inyectando el CSS en producción (alturas iguales en los 6 carruseles a 375 y 700 px). Nada de esto está desplegado: Sergio no puede desplegar desde el instituto.
- Atlas: texto propio (3 párrafos, 5 idiomas) en src/data/atlastextos.json para 9 movimientos: expresionismo alemán, montaje soviético, realismo poético, neorrealismo, nouvelle vague, nuevo cine español, Cinema Novo, Nuevo Hollywood y Dogma 95. lib/movements.ts → `essay`; la página del movimiento lo pinta bajo la cabecera. Las fichas de película enlazan a su movimiento en «En Cine Archive» (lib/mentions.ts, kind 'movement', primero de la lista; tests/mentions.test.ts).
- La crítica de su época: 7 nuevas (37 en total), de 1930 a 1945, todas leídas en el escaneo: La gran jornada (Film Daily 5-10-1930, portada), La reina de Nueva York (Motion Picture Herald 27-11-1937), Los viajes de Gulliver (Film Daily 18-12-1939), Luna nueva (Photoplay abril 1940), Juan Nadie (Film Daily 13-3-1941), Superman: The Mechanical Monsters (Film Daily 19-12-1941) y Perversidad (Film Daily 21-12-1945). Método: la lista de candidatos del script casi nunca trae la reseña; se busca con inside.php en los números de Film Daily/Photoplay/MPH que da Lantern y se filtran fragmentos con «Director», «Cast», «Reviewed»…
- Sinopsis gl/eu/ca: se miró en producción qué fichas de Cine abierto llevan noindex en gl/eu/ca (= TMDB sin sinopsis en ese idioma): 38 películas, 89 sinopsis escritas solo en el idioma que falta (sinopsis.json pasa de 42 a 80 entradas; el test ya admite entradas con un solo idioma).
- Banda sonora: el enlace de Rate Your Music ya no lleva a un single (b969dae, subido). Discogs ya responde en producción (9 de 10 películas probadas).
- Atlas: los 41 movimientos ya tienen su texto propio (3 párrafos, 5 idiomas, src/data/atlastextos.json). Hoy se escribieron los 32 que faltaban. El test exige ahora texto en todos: un movimiento nuevo en movements.json debe llevar el suyo.
- Changelog v1.21 (10-12-2026): textos del atlas y enlace desde las fichas, 7 críticas de época, sinopsis gl/eu/ca, carruseles del móvil y enlace de Rate Your Music.
- Prueba registrada (ok): npm test
- Prueba registrada (ok): npm run build
- Programar el jueves: hoy solo se programan artículos (src/data/programados, filtro por fecha en cada petición). Las películas, los libros y las revistas no tienen fecha de salida y sus páginas se generan en el build, así que aparecen en cuanto se despliegan. Propuesta a Sergio: campo `alta` opcional y páginas en servidor con caché corta. Falta que diga qué sale cada jueves aparte del artículo.

### 2026-12-09 noche, más tarde (SEO)
- Visitas (panel del CRM): el 99 % «directo» es casi todo robots (/foro igual en los cinco idiomas; EE. UU. y China por delante de España). De buscadores, el índice de Bing (bing, duckduckgo, yahoo, ecosia) trae más que Google, y chatgpt.com es la primera web que enlaza.
- Hecho: el VideoObject de Cine abierto sale también suelto (`pdVideoObjectLd`, mismo `@id`); `max-image-preview:large` en todas las páginas indexables; las descripciones se limpian y recortan a ~160 en BaseLayout (`metaDescription` en lib/seo.ts); `countryName` da el país en gallego/euskera/catalán (antes «en ES»); personas con título «Nombre: películas, biografía y dónde verlas»; fichas y personas solo anuncian hreflang es/en (gl/eu/ca ya llevaban noindex sin texto propio, como el sitemap); IndexNow (lib/indexnow.ts): clave en /indexnow-key.txt (INDEXNOW_KEY o hash de BETTER_AUTH_SECRET), aviso al abrir un hilo y una vuelta cada 6 h por los artículos del día.
- Pendiente de Sergio: Bing Webmaster Tools (importar desde Search Console), filtrar robots en Umami y entrar en Google en el panel del navegador para mirar Search Console (rendimiento, páginas no indexadas, sitemaps).
- Ideas para después: hemeroteca y biblioteca con resumen y enlaces (hoy cada número tiene un solo enlace interno); paginar /cinema.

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

## Problemas conocidos
- Margen de RAM y conexiones muy justo en el VPS: cualquier servicio nuevo tiene que caber en lo que queda.
- Si no hay `RESEND_API_KEY`, la confirmación de correo se desactiva sola (se avisa en el log).
- Toda la web (incluido lo estático) pasa por un único proceso de Node en el VPS.
- El arrastre de Cronología solo se ha probado con eventos de puntero simulados (y con los botones de subir y bajar); falta probarlo con el dedo en un móvil real.
- No se han visto los errores de producción: hay que mirarlos en el VPS (docker compose logs --since 168h app | grep -ci error).
