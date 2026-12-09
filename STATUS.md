# Estado del proyecto

> Lo mantiene Claude al terminar cada tarea, sin esperar a `/cerrar`. Es la memoria de trabajo: dónde se quedó y qué viene después.

## Estado actual
En producción en cinearchive.es: Foro con cineclub sincronizado y, desde el 17 nov, respuestas en árbol, citas del archivo como tarjetas, votos, editar, spoilers, menciones, seguir hilos, no leídos, avisos (también por correo), denuncias con /foro/moderacion y conversaciones en las fichas (v1.21 del changelog, migraciones 0030 y 0031; todo comprobado en producción el 17 nov: citas de TMDB, respuestas, votos, avisos, correo del foro y /foro/moderacion); «¿Qué echaban el día que…?», juegos Reparto y ¿En qué año?, 20 colecciones, Cine abierto con 159 películas, diario con una sola regla (vista = visionado con fecha) y correos a usuarios desde /admin (probados por Sergio el 17 nov). Astro 7, despliegue desde GHCR, films_cache con tope.

## Siguientes pasos
- [ ] Foro sembrado el 9-12 (los 10 hilos de @cinearchive): responder desde tu cuenta a quien escriba en ellos los primeros días.
- [ ] Banda sonora: poner `DISCOGS_TOKEN` en el `.env` del VPS (token personal en discogs.com/settings/developers) y reiniciar `app`. Sin él funciona todo menos la búsqueda en Discogs (capa 2).
- [ ] Banda sonora, más adelante: fragmentos de 30 s de Deezer/iTunes en un `<audio>` (habría que añadir sus dominios a `media-src`). Sin reproductores incrustados de Spotify/Deezer (cookies de terceros, CSP).
- [ ] Artículos programados: 12 escritos, uno cada jueves del 3-12-2026 al 18-02-2027 (src/data/programados/). Para seguir la serie, añadir archivos con fecha a partir del 25-02-2027. Hechas también 28 películas y 18 números de revista (sesión del 28-11).
- [ ] Cineclub: los 26 largos nuevos llevan `cineclub: false` para no mover la rotación ya anunciada. Para meter alguno, fijarlo en src/data/cineclub.json (fecha, hora, película); quitar el `false` cambia las películas de todas las sesiones no fijadas. Se puede hacer cuando el cineclub pase del 20-12.
- [ ] Lanzar de vez en cuando `node --env-file=.env scripts/fetch-pd.mjs`: avisa de las películas que Internet Archive retira («Ya no son movies»). El 28-11 había 7 rotas en producción; se arreglan con el campo `ia` (otra copia, misma URL de ficha).
- [ ] Contexto y sinopsis gl/eu/ca para el resto de Cine abierto (hechas: las 10 del cineclub hasta el 20-12 y las 34 con crítica o en el cineclub). Cuando el cineclub pase del 20-12, documentar las siguientes (lib/cineclub upcomingSessions).
- [ ] La crítica de su época, siguiente tanda: hay 30, todas las de los años 20 con reseña en Photoplay, Film Daily, Motion Picture News o el National Board of Review (v1.22). De los 20 faltan Steamboat Bill Jr., The Cameraman, The Lodger, El gabinete… de Usher, Berlín, Achmed, Pandora, El hombre de la cámara, The Cocoanuts y las de vanguardia: en estas revistas solo salen en listados o recopilaciones de prensa; probar Variety (lenta) y Close Up. Herramienta: scripts/.critica/candidatos.md (se rehace con `node scripts/fetch-critica.mjs`, caché en scripts/.critica/). Häxan, Nosferatu y Ballet mécanique no salen: se estrenaron en EE. UU. años después (Nosferatu en 1929, Häxan como «Witchcraft Through the Ages»); buscarlas con --desde/--hasta y su título de allí. Después, 1900-1919 y 1930-1950, y prensa en castellano (Cine-Mundial, Cinelandia).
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
- [ ] Atlas: texto largo propio (2-3 párrafos, 5 idiomas) para cada movimiento, empezando por los más buscados; ahora la página usa la entradilla
- [ ] Fichas de película: enlazar al movimiento del atlas al que pertenecen («Forma parte de…»)
- [ ] Revisar en el móvil lo añadido estas semanas (foro, notificaciones, estrenos, atlas)

## Última sesión

### 2026-12-10 madrugada (Search Console y recorte de fichas para buscadores)
- Search Console (la propiedad es la de prefijo `https://cinearchive.es/`, no la de dominio): 28 días con 63 impresiones y 25 clics, todos de «cine archive»/«cinearchive». Indexación del 4-12: 9.272 indexadas sin impresiones (fichas raras, muchas gl/eu/ca de antes del noindex), 39.102 «rastreadas: sin indexar», 1.842 bloqueadas por robots, 1.767 redirecciones, 994 noindex. *El viaje a la Luna* en Cine abierto no está en Google: canónica con barra (lo arregla 8becee5) y ningún sitemap la listaba. Enviado `sitemap-index.xml` el 9-12 (al principio «No se ha podido obtener»; desde fuera responde 200, revisar el jueves).
- Recorte (lib/indexable.ts): una ficha de película se ofrece si es curada, si tiene sinopsis y reseñas públicas o hilos del foro, o si tiene sinopsis y `MIN_VOTOS` = 1.000 votos (era 50). Una persona, si es Figura o tiene biografía y dirige o encabeza (puesto ≤ `MAX_PUESTO`) una película curada o con 1.000 votos (`personaConPeso`; antes bastaban 5 películas). Los sitemaps usan el mismo corte. En local: Matrix y Tarantino indexables; Flores en el ático, El concierto, Alexander Fu Sheng con noindex; sitemap de películas 3.742 URLs.
- Pendiente de Sergio: pedir indexación a mano (Inspeccionar URL) de /cinema, algunas de Cine abierto, artículos, /atlas y dosieres; Bing Webmaster Tools.
- Ojo: el sitemap de personas sigue topando en 3.000 (6.000 URLs) y no puede mirar la biografía, así que algunas listadas llevan noindex.

### 2026-12-09 noche, más tarde (SEO)
- Visitas (panel del CRM): el 99 % «directo» es casi todo robots (/foro igual en los cinco idiomas; EE. UU. y China por delante de España). De buscadores, el índice de Bing (bing, duckduckgo, yahoo, ecosia) trae más que Google, y chatgpt.com es la primera web que enlaza.
- Hecho: el VideoObject de Cine abierto sale también suelto (`pdVideoObjectLd`, mismo `@id`); `max-image-preview:large` en todas las páginas indexables; las descripciones se limpian y recortan a ~160 en BaseLayout (`metaDescription` en lib/seo.ts); `countryName` da el país en gallego/euskera/catalán (antes «en ES»); personas con título «Nombre: películas, biografía y dónde verlas»; fichas y personas solo anuncian hreflang es/en (gl/eu/ca ya llevaban noindex sin texto propio, como el sitemap); IndexNow (lib/indexnow.ts): clave en /indexnow-key.txt (INDEXNOW_KEY o hash de BETTER_AUTH_SECRET), aviso al abrir un hilo y una vuelta cada 6 h por los artículos del día.
- Pendiente de Sergio: Bing Webmaster Tools (importar desde Search Console), filtrar robots en Umami y entrar en Google en el panel del navegador para mirar Search Console (rendimiento, páginas no indexadas, sitemaps).
- Ideas para después: hemeroteca y biblioteca con resumen y enlaces (hoy cada número tiene un solo enlace interno); paginar /cinema.

### 2026-12-09 noche, tarde (revisión de la web en producción y cinco arreglos)
- Revisadas en producción ~70 páginas (5 idiomas), 800 imágenes, 1.200 enlaces, móvil, accesibilidad, cabeceras, sitemaps y APIs: nada roto. Ojo al repetirlo: un rastreo rápido agota el tope de Caddy (240/min por IP, cuenta también las imágenes) y salen 429 que no son fallos.
- Arreglado: `/dossiers/` entra en la caché compartida (httpcache.ts; antes 2,5–3 s en frío); `/search` lleva noindex; canónica, hreflang y sitemap-0 sin barra final y Caddy redirige `/x/` → `/x` (301, GET/HEAD, fuera /api, conserva la consulta); `/api/soundtrack` da 404 (cacheado un día) si TMDB no conoce la película (getFilm añade el motivo de TMDB a su error); `/sitemap.xml` redirige a `sitemap-index.xml`, que ahora lista también editorial, films y people (`customSitemaps`).
- Quedan de la revisión (no hechas): `/cinema` carga 196 portadas (~5,6 MB al bajar entera) y el HTML de /atlas, /archive y /cinema pesa 300–430 KB: paginar o cargar por tandas; sacar `/_astro/*` y las imágenes del tope de Caddy (varias personas tras una IP podrían llegar a él); etiquetas mono < 12 px en móvil; los sitemaps de películas y personas topan en 5.000 y 6.000.

### 2026-12-09 noche (banda sonora y figuras, probadas y en main)
- Probado en casa con `npm run dev` y la BD local (migración 0036 aplicada): Origen y Parásitos encuentran el álbum y cambian a directos Apple Music + Deezer / Apple Music + Discogs (sin DISCOGS_TOKEN); la petición sale solo al bajar a «Datos curiosos» (IntersectionObserver). Perfil /u/pruebadiario: «2 Figuras» y la ventana con foto y «Dirección». Sin probar: «Dejar de seguir» desde el propio perfil (pide sesión). 833 tests en verde.
- Rama musica/banda-sonora juntada en main (fast-forward) y quitado el relevo del instituto.
- DISCOGS_TOKEN en el VPS: el primero se pegó dos veces (80 caracteres, 401); arreglado. `scripts/vps/probar-musica.sh` comprueba desde el contenedor que Apple, Deezer y Discogs responden y la longitud del token: los tres dan 200. Apple funciona desde el VPS; lo que faltaba era caché: con Discogs fallando ninguna respuesta se guardaba y el cupo de iTunes (9/min) se gastaba. Mirar mañana cuántas fichas tienen Apple directo.
- La banda sonora sale de «Datos curiosos» (allí queda solo el compositor) y tiene recuadro propio bajo «Dónde ver» (en móvil, justo después). Primero con un vinilo SVG (descartado: «feo»); queda con las piezas de la web: barra negra, portada real del disco, «Álbum» en Garamond, casillas con regla (Música, Intérpretes si no son el compositor, Publicado, Sello, Cortes, Duración; la última se estira si falta una), lista de cortes plegable, cajitas con el cuadro de la leyenda del mapa (ocre = directo) y al pie leyenda + «Disco identificado con… Ficha del disco: …».
- /api/soundtrack da `ficha` (portada, fecha, sello, intérpretes, cortes, duración) de Deezer → Apple → Discogs (`fichaDisco`, conversores puros con tests) y `fuentes`. La ficha pide `&v=2` porque el navegador guarda la respuesta un día. CSP de Caddy: img-src de cdn-images/e-cdns-images.dzcdn.net, *.mzstatic.com e i.discogs.com; privacidad (5 idiomas) lo explica.
- Figuras del perfil sin foto: la tarea de personas solo miraba a quien llevaba 20 h sin mirar; ahora entra también quien tenga `department` vacío (en minutos tras arrancar).
- CRM: pegar en la terminal ya no repite el texto (adminscinearchive 623b84a).
- Ojo en local: `npm run dev` guarda las páginas en caché; tras tocar un .astro hay que reiniciarlo para ver el cambio.

### 2026-12-09 (banda sonora en la ficha; rama musica/banda-sonora, sale de perfil/figuras-seguidas)
- En «Música» de Datos curiosos: «Escuchar: Spotify · Apple Music · Deezer · YouTube Music» y «El disco: Discogs · Rate Your Music». La ficha pinta enlaces de búsqueda y el navegador pide /api/soundtrack al llegar (como premios) y cambia los que tengan álbum por enlaces directos, con «Banda sonora: <álbum>». Sin compositor y antes de 1930, no sale.
- lib/soundtrack.ts, por capas: 1) Wikidata P406 → Spotify P2205, Apple P2281, Deezer P2723, YouTube Music P4300, Discogs P1954, RYM P8392; 2) lo que falte: Discogs (con DISCOGS_TOKEN, género Stage & Screen/estilo Soundtrack), Deezer e iTunes (sin clave), con el título original latino, el inglés y el de la web (dos consultas por sitio como mucho); 3) búsquedas. Solo vale un álbum si `coincide` (título de la película + compositor o «soundtrack»/género, sin remezclas ni discos anteriores). Caché en memoria 7 días; si una fuente falla o no hay cupo, no se guarda.
- Probado en vivo: Origen, Parásitos, Amélie, Up, Chihiro, Totoro, Cinema Paradiso, El imperio contraataca y El laberinto del fauno con enlaces directos; El espíritu de la colmena (también un grupo de música) bien descartada; Pulp Fiction sin Deezer/Apple (no está en la tienda española).
- Descartados: RYM/Sonemic sin API (403 y sus condiciones lo prohíben: solo enlaces), Odesli cerró su API pública, Spotify exige clave y limita apps nuevas, MusicBrainz no da enlaces de streaming.

### 2026-12-09 (figuras que sigues en el perfil; rama perfil/figuras-seguidas)
- Perfil público (/u/<usuario>): junto a Seguidores y Siguiendo, «N Figuras» con las personas de TMDB que sigue (foto, oficio, enlace a su ficha). Mismas reglas que seguidores: el número siempre; la lista solo si `canViewActivity` (público, uno mismo o seguidor aceptado). La lista va ya en la página (máx. 100, sin API). En tu propio perfil, «Dejar de seguir» con confirmación en la fila (DELETE /api/me/person-follow).
- `person_follows` gana `profile_path` y `department` (migración 0036). Se guardan al seguir (getPersonCached, casi siempre en caché) y personjob.ts los pone al día en cada vuelta: así se rellenan solos los que ya se seguían. Corregido el 9-12 noche: la tarea solo miraba a quien llevaba 20 h sin mirar, así que los seguimientos antiguos tardaban hasta un día; ahora también entra quien tenga `department` vacío, y salen a los ~4 min de arrancar la app.
- /notifications no cambia. Oficio con `deptLabelKey` (claves search.dept.*), test en tests/personfollow.test.ts; changelog en la 1.25.

### 2026-12-09 (atlas: Sáhara Occidental entero)
- Natural Earth da las fronteras «de hecho»: Marruecos llegaba hasta Mauritania y el Sáhara Occidental era solo la franja al este del muro. `saharaEntero()` en `scripts/build-worldcountries.mjs` le pasa a EH la parte de Marruecos al sur de 27° 40′ (frontera internacional, como la ONU). Regenerado `worldcountries.json`.
- Atlas: Palestina y Sáhara Occidental en el mapa, con su cine; el Sáhara se dibuja entero (frontera de 27° 40′), no solo la franja al este del muro
- Atlas con 41 cinematografías (8 nuevas) de 8 películas cada una, página propia por movimiento en /atlas/<id>, cualquier país enseña sus 3 películas más vistas y enlaza a Descubrir (que ya acepta cualquier país)
- Buscador de países sobre el mapa y «tu vuelta al mundo» en Tu mapa: metas de países, barras por continente e insignia de los seis
- Fichas de persona con premios y candidaturas de Wikidata (código compartido con la ficha de película en lib/ui/premios.ts)
- Commits 54ca0e6, 48be5af y a3f7c17, subidos a main

### 2026-12-09 (premios en la ficha de persona)
- La ficha de persona pinta sus premios y candidaturas (Wikidata, `/api/awards?person=<id>`), entre la biografía y la filmografía, con la obra cuando Wikidata la da. Si no hay nada, la sección desaparece.
- El código del navegador que los pinta pasó de la ficha de película a `src/lib/ui/premios.ts` (`cargaPremios`) y lo usan las dos fichas.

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

## Problemas conocidos
- Margen de RAM y conexiones muy justo en el VPS: cualquier servicio nuevo tiene que caber en lo que queda.
- Si no hay `RESEND_API_KEY`, la confirmación de correo se desactiva sola (se avisa en el log).
- Toda la web (incluido lo estático) pasa por un único proceso de Node en el VPS.
- El arrastre de Cronología solo se ha probado con eventos de puntero simulados (y con los botones de subir y bajar); falta probarlo con el dedo en un móvil real.
- No se han visto los errores de producción: hay que mirarlos en el VPS (docker compose logs --since 168h app | grep -ci error).
