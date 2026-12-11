# Estado del proyecto

> Lo mantiene Claude al terminar cada tarea, sin esperar a `/cerrar`. Es la memoria de trabajo: dónde se quedó y qué viene después.

## Estado actual
En producción en cinearchive.es: Foro con cineclub sincronizado y, desde el 17 nov, respuestas en árbol, citas del archivo como tarjetas, votos, editar, spoilers, menciones, seguir hilos, no leídos, avisos (también por correo), denuncias con /foro/moderacion y conversaciones en las fichas (v1.19 del changelog, migraciones 0030 y 0031; todo comprobado en producción el 17 nov: citas de TMDB, respuestas, votos, avisos, correo del foro y /foro/moderacion); «¿Qué echaban el día que…?», juegos Reparto y ¿En qué año?, 20 colecciones, Cine abierto con 159 películas, diario con una sola regla (vista = visionado con fecha) y correos a usuarios desde /admin (probados por Sergio el 17 nov). Astro 7, despliegue desde GHCR, films_cache con tope.

## Siguientes pasos
- [ ] Altas programadas (hecho el mecanismo el 11-12, sin ninguna puesta): preguntar a Sergio cuántas piezas por jueves y poner `"alta": "AAAA-MM-DD"` a las nuevas de pdfilms.json, library.json o periodicals.json. Tarda como mucho una hora en verse (caché de /cinema/, /library/, /archive/).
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

## Última sesión

### 2026-12-11 noche (cuatro mejoras)
- Programar altas: campo opcional `alta` en películas de Cine abierto, libros y revistas (lib/alta.ts: `listaDelDia` filtra por el día de Madrid y se recalcula al cambiar el día, sin tocar los 22 sitios que leen el catálogo). Cine abierto (índice, fichas, décadas, tipos), fichas de biblioteca y de hemeroteca pasan de prerender a servidor con caché de 1 h (httpcache) y entran en sitemap-editorial.xml (sitemap-0 baja de 1.905 a 335 URL). Probado con El viento a 2099: 404, fuera de la lista y del sitemap.
- Banda sonora: botón de 30 s en cada corte. De Deezer se guarda el id del corte y /api/soundtrack/muestra redirige a una URL fresca (la suya caduca en horas); la de Apple va directa. media-src del Caddyfile: *.dzcdn.net y audio-ssl.itunes.apple.com. Un solo <audio>, preload none. Comprobado con Origen.
- Juegos con cuenta: tabla game_results (migración 0037), lib/partidas.ts (cifras, rachas, 8 insignias calculadas, clasificación de 7 días con la gente que sigues: aciertos de Fotograma, Reparto y Cronología, a igualdad menos intentos), /api/me/games (sin sesión, 204), lib/ui/partida.ts lo llaman los 5 juegos al acabar el reto diario (Nota: mejor racha del día). Sección «Con tu cuenta» en /games. Probado en local con la cuenta de pruebas.
- La crítica de su época en castellano: Cine-Mundial sobre Amanecer (nov. 1927), El navegante (ene. 1925), El Golem (ago. 1921), El hombre mosca (may. 1923, Reilly), El circo (mar. 1928, tibia), Metrópolis (may. 1927, «un retroceso cinematográfico»), Robin de los bosques (dic. 1922) y El jorobado de Notre Dame (nov. 1923). 60 en total.
- Changelog: ampliada la 1.21 con lo de hoy.
- Subidas a main las cuatro mejoras del 11-12 (fragmentos de banda sonora, juegos con cuenta, altas programadas, crítica en castellano) y los arreglos (fechas en euskera, búsqueda, taquilla): commits eac43f6 y 1fd7607, CI en verde
- La crítica de su época: 8 reseñas de Cine-Mundial en castellano (60 en total), entre ellas «Metrópolis» como «un retroceso cinematográfico»
- Sergio puso a cero los contadores de Postgres (consultas.sh reset) el 11-12

### 2026-12-11 (revisión en producción)
- Revisión en producción con la sesión de Sergio: portada, buscador, fichas (sin saltos, notas de OMDb), Cine abierto, 11 juegos, cuenta, notificaciones y /admin; en móvil (375 px) seis páginas sin desbordes. Todo bien.
- El VPS seguía en 45cb489: nada del 10-12 tarde estaba publicado. Desplegado desde el CRM (pestaña Desplegar, Autodeploy) a 2eb7922 y comprobado: críticas nuevas, Santa Claus con la copia sin cuenta, país de Fellini en castellano y caja de estrenos en /admin (domingo 13-12, 59 cuentas pendientes, vista previa con 5 estrenos).
- Ficha: la taquilla de EE. UU. (OMDb) salía como «$60,481,243»; ahora con el formato del idioma (`parseUsd` en lib/format.ts, tests/format.test.ts).
- Visto y dejado: Fotograma baja el fondo en tamaño original a propósito (se amplía hasta 5×); Overpass no respondía en «Fuentes externas» (servicio externo); aciertos de caché de Postgres al 64 %.
- Fechas en euskera: ICU escribía «1928(e)ko azaroaren 11(a)» o «azaroa 11(a), igandea». Nuevo lib/fechas.ts: `fechaFmt` (como Intl.DateTimeFormat, con el sufijo del año según cómo se lee: 1928ko, 1921eko, 1945eko, y el día de la semana delante) en todos los sitios que pintan fechas, también en el navegador; y `declinaNumeros` para los textos de ui.ts con «{year}(e)an» o «{date}(e)tik» (2026an, 11tik). Los «{user}(e)k» se quedan: no se sabe cómo acaba un nombre.
- Buscador: «kubrick» abría Películas con documentales que llevan su nombre. Ahora abre Personas si la búsqueda es el apellido o el nombre completo de alguien conocido que dobla en popularidad a sus homónimos (lib/personadestacada.ts; /api/search/people devuelve popularity y votes). «lynch» y «rocky» siguen en Películas.
- Postgres (consultas.sh desde la Terminal del CRM): lo que más pesa son las consultas de los sitemaps de películas y personas (17 y 16 s de media, recorren el JSON de films_cache), pero ya van con memoria de 6 h desde el 8-12 y los contadores son acumulados de antes. El 64 % de aciertos también es acumulado. No se pudieron poner a cero los contadores (permiso denegado).
- El error «An unknown error occurred when fetching the script» es del navegador integrado de Claude (no admite service workers); en Chrome el service worker está activo.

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
- Persona: el país del lugar de nacimiento sale en el idioma de la página («Rimini, Emilia-Romagna, Italia»; lib/birthplace.ts con tests). Ciudad y región, como vienen de TMDB. Del nombre inglés al código con Intl (más alias: USA, UK, Czech Republic, Turkey…) y de ahí a `countryName`; los países históricos (Unión Soviética, Imperio ruso, Alemania Occidental, Checoslovaquia, Inglaterra, Escocia…) llevan su nombre en los 5 idiomas y no se cambian por el de hoy. Lo que no se reconoce queda como venía. Comprobado en local: Fellini (es y eu) y Tarantino. Tests 860.
- Cine abierto, repaso de Internet Archive (10-12): `fetch-pd.mjs` sin avisos (las 159 siguen siendo «movies»), y además, para cada una, restricciones y el MP4 que usaría el cineclub. Arreglada *Santa Claus Conquers the Martians*: su ítem pasó a pedir sesión en archive.org (`loggedin`), así que nadie sin cuenta allí la veía; ahora `ia: SantaClausConquerstheMartians1964` (feature_films, 81 min, 480p; `published` y `copy` de esa copia). *Viaje a la Luna* solo tiene WebM: el reproductor incrustado lo reproduce (probado) y, con 13 min, no entra en el cineclub, así que se deja. Häxan y Our Hospitality dan 500 a HEAD pero descargan bien (206). Script de comprobación usado: HEAD/GET con rango al MP4 que elegiría lib/iavideo; si se repite, convendría meterlo en fetch-pd.
- La crítica de su época: las seis de los años 30-40 que faltaban, leídas en el escaneo (43 en total): Sin novedad en el frente (Harrison's Reports, 10-5-1930), Marruecos y El ángel azul (The Film Daily, 16-11-1930, pp. 10 y 11, el mismo domingo), Al servicio de las damas (Film Daily, 16-6-1936, preestreno), Barba Azul (Harrison's, 14-10-1944) y Detour (Harrison's, 10-11-1945). Truco para encontrar la reseña y no los anuncios: Lantern con el título y vocabulario de la ficha técnica (`"Morocco" AND Sternberg AND Cameraman`; en Harrison's, `AND Running` o el estudio). fetch-critica se queda con 12 páginas por película y casi todas eran anuncios. Notas con el título de la web en cada idioma (pdTitle: gl/eu caen en el castellano).
- La crítica de su época, años 20: seis más (49 en total), todas de The Film Daily y leídas en el escaneo: Ello (13-2-1927, p. 8), El legado tenebroso (15-5-1927, p. 7), Alas (21-8-1927, p. 8), El héroe del río (20-5-1928, p. 5), El cameraman (23-9-1928, p. 9) y Los cuatro cocos (2-6-1929, p. 9). Después, tres más (52 en total): El pirata negro (21-3-1926, p. 6), El hermanito (30-1-1927, p. 6) y El viento (11-11-1928, p. 4). Búsqueda: `"<título>" AND <director o estrella> AND Length`; la fecha sale de la cabecera de la página, no de los metadatos del volumen.
- Sin comprobar en producción tras el despliegue: «Con tu cuenta» en /games (migración 0037), fragmentos de 30 s de la banda sonora (CSP media-src de Caddy) y las reseñas de Cine-Mundial en Cine abierto
