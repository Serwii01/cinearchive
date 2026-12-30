# Estado del proyecto

> Lo mantiene el agente de IA (Claude Code, Gemini CLI u otro) al terminar cada tarea. Es la memoria de trabajo: dónde se quedó y qué viene después.

## Estado actual
### Fichas y PWA en fichas-pwa
- Estrenos internacionales filtrables e imágenes de TMDB bajo demanda, con caché de seis horas. Aviso al cambiar el service worker y recuperación de la posición al actualizar desde el aviso.
- Pendiente de validar el cambio entre dos versiones instaladas en iPhone. El arranque muestra la marca al iniciar sesión de navegador en modo instalado, con respeto a movimiento reducido.
- Las fichas enlazan lugares a OpenStreetMap, indican coincidencias en las similares y ofrecen un archivo de calendario con alarma un día antes de cada estreno futuro. No se envían notificaciones push.
- Copias manuales de listas propias cifradas en el navegador, accesibles desde /offline con clave local. Probados guardado, lectura, clave incorrecta, bloqueo y borrado con datos ficticios. Falta probar en iPhone sin red.
- Historial v2.0.0 ampliado en los cinco idiomas con las novedades desde la última actualización. Fecha actualizada al 30-12-2026.
### PWA y carteles en pwa-carteles-movil
- Revisión responsive de la ficha, el visor, el diálogo de compartir y el filtro de Filmoteca. En pantallas estrechas el botón conserva el nombre accesible y muestra solo el icono.
- Banda sonora conserva un único marco exterior y separadores interiores de un píxel.
- Área segura en la app instalada y en el visor. Galería con controles laterales en horizontal y ampliación centrada. Comprobada con El padrino a 390×844, 844×390 y 320×568.
- Compartir usa el menú del sistema o permite copiar y abrir WhatsApp o X. Las fichas priorizan el cartel en Open Graph y Twitter. El service worker respeta otras cachés y las solicitudes parciales.
- Pendiente de confirmar en iPhone físico y de validar las vistas previas externas tras publicar.

### 29-12-2026 · La Fábrica en fabrica-proyecto
- /la-fabrica reúne Fundamentos y tres cursos breves abiertos en cinco idiomas. Documental de barrio, Dirección de intérpretes y Cine de archivo y memoria obrera incluyen tres prácticas evaluadas cada uno. Los aprobados se guardan en learning_progress con claves independientes del certificado de Fundamentos.
- Mesa de tres planos en los cuatro proyectos. Permite importar imágenes, anotar, reordenar, ajustar tiempos, comparar dos entradas de sonido, guardar el borrador local por usuario y curso, descargar y volver a abrir JSON e imprimir. El plató puede enviar un fotograma al plano elegido.
- npm run comprobar en verde con 1.031 pruebas, incluida la persistencia de los aprobados en PostgreSQL temporal. Probados en navegador sin sesión el catálogo, la corrección, el montaje, la recuperación del borrador y la descarga. Pendientes la transferencia desde WebGL con sesión y la impresión en dispositivo real. Pendiente de despliegue.

### 29-12-2026 · Juegos en progreso-juegos
- La migración 0042 conserva la partida diaria más reciente por cuenta y modalidad, con control de revisiones. Si hay sesión, el resultado y el estado final se guardan juntos. Sin sesión se avisa y solo se conserva el progreso en el navegador.
- Clasificación a siete días con seguimientos aceptados. Fotograma actual y clásico puntúan por separado desde este cambio. Hasta 100 puntos por reto, Año duplica la puntuación y Nota suma 10 por acierto de la mejor racha diaria hasta 100. Ilimitado sigue como práctica.
- Probado en PostgreSQL temporal con tres usuarios ficticios y en el navegador sin sesión. Pendiente de despliegue.

### 29-12-2026 · Archivo de carteles en archivo-carteles
- La portada de la ficha abre todos los carteles de TMDB con filtro por idioma, incluidos los que no tienen idioma identificado. Consulta al abrir, caché de seis horas, miniaturas y visor del original con resolución, zoom y navegación.
- npm run comprobar en verde con 1.022 pruebas. Probado en navegador local con PostgreSQL temporal y El padrino (274 carteles, 19 en español). Pendiente probar gestos en móvil físico. Pendiente de despliegue.

### 26-12-2026 · Festival de San Sebastián integrado en main
- Integrado en `main` como `f52c197`. CI [51879071116](https://github.com/Serwii01/cinearchive/actions/runs/51879071116) en verde, incluidas las imágenes de la aplicación y Caddy.
- Revisado el Palmarés en producción. La página ofrecía Goya, Óscar y Cannes.
- Incorporadas las 74 ediciones de San Sebastián (1953–2026) al explorador por edición, década y categoría y al buscador, con enlaces al archivo oficial.
- Se conservan las denominaciones históricas, los empates y los premios extraoficiales de las ediciones no competitivas de 1980 a 1984. Cobertura centrada en los premios de la Sección Oficial.
- Contrastados con TMDB 470 de 552 registros para enlazar a fichas internas. Los demás abren el buscador de Cine Archive. La fuente oficial sigue accesible por edición.
- La portada de Palmarés muestra tres tarjetas por fila en escritorio, juntas dentro de cada fila y con separación vertical entre filas. Los premios del jurado muestran junto a los galardonados la competición oficial correspondiente, incluidos los cortometrajes documentados. El filtro conserva todas las películas de cada categoría visible.

### 24-12-2026 · Migración a CachyOS
- Los cambios locales quedaron guardados en el respaldo `063e07d`. La revisión del Palmarés partió de esa copia.

### 22-12-2026 · Filmoteca, palmarés y móvil en codex/filmoteca-palmares-movil
Sergio autorizó integrar en main. Despliegue manual tras la CI. El índice A–Z y los sitemaps de fichas y personas renuevan los resultados a demanda tras seis horas, conservando el anterior durante la consulta. Sin resultado previo, los sitemaps devuelven 503 si falla la base. El primer acceso tras reiniciar todavía espera a PostgreSQL. Falta medirlo en el VPS tras desplegar.
Las ganadoras de cualquier categoría con sinopsis pueden indexarse. Siguen el límite de 2.500 fichas y las exclusiones de adultos. Tras actualizar los Goya, Óscar, Cannes o los títulos del banco de juegos, ejecutar node scripts/build-international.mjs para sincronizar también prize-winners.json y prize-films.json. El buscador cruza títulos por ID y aprovecha las traducciones guardadas. En Chrome local se comprobaron los cinco idiomas y los filtros de Cine abierto al girar el móvil. Consulta de selección probada con datos temporales en PostgreSQL. npm run comprobar en verde con 1.019 pruebas.

### 21-12-2026 · Diario y caché de Cine abierto en codex/diario-cache-cine
Sergio confirmó el despliegue de cc15425. Se permiten emojis en cualquier texto de los usuarios, incluidas reseñas y biografías. La regla de los SVG es para la interfaz y el contenido propio.
El único visionado se conserva mientras la película esté vista. Para eliminarla entera se usa «Quitar» con confirmación. El diario, los perfiles, la actividad, la exportación y el resumen anual calculan los revisionados por fecha, conservando las marcas previas de Letterboxd. Sin migración ni cambios en producción. Los filtros de Pendientes y Para volver a ver muestran el recuento filtrado y permiten quitar el filtro incluso con cero resultados.
Cine abierto comparte los estilos de las tarjetas. Con el build local, en castellano baja de 547.442 a 373.209 bytes de HTML y en los cinco idiomas la segunda petición anónima da HIT. Siguen las 333 tarjetas, verificadas en Chrome de 320 a 1366 px. El palmarés reutiliza el SVG de enlace. Sin subir los límites de caché. Probados en PostgreSQL local los borrados simultáneos, las fechas desordenadas, la importación, la exportación y los filtros al cambiar de plataforma. npm run comprobar en verde con 1.015 pruebas. Sergio autorizó integrar los cambios en main. Despliegue manual tras comprobar la CI.

### 21-12-2026 · Iconos en codex/iconos-sin-emoji
Sergio confirmó el despliegue de f72c69d (Archivo y palmarés). En la interfaz y el contenido de Cine Archive se usan iconos SVG, sin emojis. Para nuevos controles reutilizar src/lib/ui/icons.ts. tests/icons.test.ts revisa src y public, incluidos textos traducidos y entidades numéricas. No se filtran aportaciones de usuarios ni datos de terceros en tiempo de ejecución.
Probados en Chrome local el menú, palmarés, fichas, portada y varias páginas privadas con cuenta de prueba. npm run comprobar en verde con 1.011 pruebas. Sergio autorizó integrar los cambios en main. Despliegue manual tras comprobar la CI.

### 20-12-2026 · Archivo y palmarés en codex/archivo-palmares-goya
Integración en main dentro de 2.0.0. Archivo separa los fondos y la consulta. Hemeroteca en /magazines, Biblioteca en /library y Cronología en /timeline. Los antiguos fragmentos de /archive conservan los filtros y llevan a la nueva sección. Se mantienen las fichas de revista en /archive/<id>.

Palmarés en /awards con búsqueda, décadas y enlaces de las fichas a su premio. Goya por edición y categoría desde 1987, con 4.190 candidaturas a 1.740 películas, 40 Goya de Honor y 5 internacionales. En 2027 figuran las 140 nominaciones, sin ganadores. El generador scripts/build-goya.mjs usa la Academia y TMDB fuera del servidor. Para renovar la edición abierta, usar un directorio de trabajo nuevo, actualizar el año y revisar ganadores, empates, títulos homónimos y altas de honor. Corregidos Forrest Gump (1995) y la ficha de La soledad (2008).

Óscar y Cannes usan el mismo explorador por edición, década y categoría. Óscar incluye 98 ceremonias, 66 categorías y 12.137 registros del histórico de la Academia recopilado por Unanimad. Las dos ceremonias de 1930 tienen rutas 1930 y 1930-2. Cannes tiene 79 ediciones, 1.329 registros de premios y 7.128 de selección del archivo oficial. La selección va separada de los premios, incluido 1968. Las denominaciones históricas específicas se conservan en origen. Cuando falta un cruce fiable con TMDB se enlaza al archivo de origen o a la búsqueda.

Para actualizar, editar o añadir el JSON de la edición en src/data/international/{oscars,cannes} y ejecutar node scripts/build-international.mjs para regenerar festivals.json y palmares.txt. Las fuentes y criterios están en el script. El índice de búsqueda se carga bajo demanda. El script regenera índices a partir de las ediciones guardadas, la importación desde las fuentes fue puntual.

Chrome local en cinco idiomas con pruebas de filtros, enlaces antiguos, vista por categoría y búsqueda. npm run comprobar en verde con 1.008 pruebas. CI en verde y despliegue confirmado por Sergio.

Cine Archive 2.0.0 · La Fábrica, perfiles y listas. Navegación nueva en producción con la portada original. El Laboratorio incorpora las nueve mesas y el plató 3D de fabrica-lab con mejoras de navegación y grabación.
Las 28 categorías de los Goya están en main (9fdecf5, CI verde al reintentar). Cuadrículas adaptables y altas semanales revisadas. Despliegue de 6e8a7da confirmado por Sergio y miniatura verificada en producción.

### 20-12-2026 · Filmoteca y Search Console
Índice A–Z integrado con los enlaces editoriales. Confirmado el SEO de 59e27cf en producción. La inspección de Todo sobre mi madre indicaba que Google la rastreó el 26 de septiembre sin indexarla. Google aceptó la solicitud de rastreo prioritario. En el informe del 14 de diciembre del sitemap de películas figuraban 178 URL indexadas, 4.359 descubiertas, 461 rastreadas sin indexar y dos redirecciones que ya responden 200. Revisar la evolución tras publicar el índice.
El catálogo de 122 obras se conserva y se añaden 14 tramos A–Z por idioma con la misma selección y caché de seis horas del sitemap. En local, con datos de prueba derivados del sitemap, se comprobaron las 5.000 URL en español e inglés y los 70 tramos en cinco idiomas. Chrome y npm run comprobar en verde con 996 pruebas. Falta medir la primera consulta en frío en el VPS.

### 18-12-2026 · SEO de películas en codex/seo-fichas
En rama local. Las fichas destacan título, año y Cine Archive. La descripción incluye dirección, reparto y disponibilidad o sinopsis. Dos artículos sobre los Óscar enlazan a Todo sobre mi madre en los cinco idiomas. La ficha de producción ya figuraba en el sitemap con URL canónica e indexación permitida.
Comprobados en Chrome los diez enlaces y los metadatos de los cinco idiomas. Revisadas otras cuatro fichas y la disponibilidad por plan. npm run comprobar en verde con 993 pruebas. Tras publicar, comprobar en Search Console la URL /film/todo-sobre-mi-madre-99 y las consultas de título más marca.

### 18-12-2026 · RAM en codex/ram-cache-tmdb
En rama local. Se conservan las 500 entradas y la caducidad de cada caché. Las traducciones retienen lo necesario para los cinco idiomas y los créditos conservan los datos completos de dirección para recomendaciones. Pasaron 984 pruebas y npm run comprobar.
Medición local de memoria de objetos en Node con diez respuestas de TMDB por grupo repetidas diez veces. Traducciones de 4,61 a 0,17 MiB y personas de 15,83 a 6,34 MiB. Pendiente medir el efecto en el VPS con tráfico comparable. El CRM mostraba 444 MiB disponibles, 640 MiB de swap ocupados, app 171 MiB y dockerd 353 MB. Sin cambios de infraestructura.

### 17-12-2026 · Optimización en codex/optimizar-carga
Integrado en main con CI verde. La compilación genera 325 miniaturas WebP para cine, revistas y libros. En Chrome local a 1280 × 840, las imágenes de la carga inicial de Cine abierto bajaron de 1,25 MB a 460 KB y las de Archivo de 845 a 391 KB. La portada consulta en paralelo el foro, las imágenes y la película del día.
El plató reutiliza miniaturas de planos idénticos. Al duplicar cinco marcas, los repintados bajaron de 20 a 5. Pasaron npm run comprobar (982 pruebas), la revisión visual en Chrome con ancho móvil y las pruebas del Laboratorio con exportación WebM en Chrome y Firefox.

### 20-12-2026 · Enlaces editoriales en codex/enlaces-editoriales
Bloque independiente del índice A–Z, sobre 59e27cf. Las fichas enlazan a los artículos publicados que las citan mediante filmIds. El sitemap y las fichas comparten esa selección por día de Madrid. Se evita mezclar series y películas de TMDB con el mismo identificador. Se recuperan 56 enlaces al especial de los Goya y dos a artículos de los Óscar desde Todo sobre mi madre por idioma.
Verificadas las 320 relaciones de los artículos con filmIds en los cinco idiomas. Pasan las 997 pruebas y npm run comprobar. Incluido en codex/filmoteca-indice junto con el índice A–Z.

## Siguientes pasos
- [x] Desplegar `f52c197` en producción y comprobar la portada de Palmarés, la edición de San Sebastián 2026 y sus enlaces a fichas internas.
- [ ] Probar /aprender?lab=studio en Safari y móvil físico con WebGL 2, arrastre y exportación.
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
- [x] Juegos con estadísticas, insignias y clasificación entre la gente que sigues.
- [ ] Valorar un generador para las crónicas con fotos: de zip + nombres por foto a fotos en tres tamaños y galería escrita en articles.ts.
- [ ] Comprobar en producción con sesión real que la cabecera no salta y que llegan las notas de OMDb (el 8 nov la cuota estaba agotada).
- [ ] Probar el correo por seguidor nuevo en producción (casilla en Preferencias y que otra cuenta te siga): en local no hay Resend.
- [ ] Primera sesión real del cineclub: viernes 20 nov 22:00 («El circo»); comprobar vídeo (media-src en Caddy), sincronía y chat con varias personas.
- [ ] Crónicas con fotos del Festival de Sevilla si Ana Gómez Collado pasa más (campo photos, fotos a 3600/1800/900 px).
- [ ] Probar el correo de estrenos antes del domingo 13-12 (18:00): en /admin, recuadro «Estrenos de los domingos» bajo Correos → «Ver el correo» y «Enviarme una prueba»; revisarlo en Gmail y en el móvil.
- [ ] Rejillas `.ruled` con la última fila incompleta dejan una celda vacía cerrada (es a propósito, ver global.css); si molesta, decidir caso por caso (p. ej. /games con 5 juegos en 3 columnas).
- [ ] Jueves 17-12: comprobar en producción que las seis altas salen primero en portada con «Novedad» y en la barra amarilla
- [ ] Codex (hasta fin de mes): solo contenido siguiendo docs/anadir-contenido.md; empezar con «$retomar cinearchive» y antes de cada commit revisar git status --short (solo src/data, public, STATUS.md) y npm run comprobar
- [ ] YouTube: pasar node scripts/comprobar-youtube.mjs una vez al mes y quitar o sustituir los vídeos caídos
- [ ] (Opcional) YouTube: en los vídeos del canal ruso con pista de subtítulos, activarlos solos (cc_lang_pref); antes hay que distinguir en youtube.json los subtítulos grabados de las pistas
- [ ] (Opcional) npm run solo-contenido: comprobación que falle si un cambio toca archivos fuera de los de contenido
- [ ] (Opcional) CRM: arreglar el instalador 0.5.0 (NSIS no puede ejecutar el desinstalador temporal; probar sin firma o con Defender/Smart App Control revisado)
- [ ] Verificar en producción que /articles/nominaciones-goya-2027 incluye las 140 candidaturas enlazadas.

## Última sesión

### 2026-12-17 · La Fábrica
- Reunidas en una rama de revisión las nueve mesas y las tres portadas de próximos cursos con los cambios recientes de main. Se conserva el historial de main.
- El plató espera a que arranque el codificador antes de reproducir la toma. Corregido el primer vídeo vacío de Chrome. Menú móvil desplazable con mesa activa visible y manual plegable.
- 981 pruebas y comprobar en verde. Curso completo en Chrome. Lab en Chrome, Firefox y WebKit 2388, con vídeo WebM verificado en los dos primeros. WebKit 2405 no arrancó en Windows. Revisados cinco idiomas y seis anchos.

### 2026-12-17 · Cuadrículas adaptables
- Las tarjetas de texto reparten el ancho de la última fila. Los carteles conservan su proporción y los huecos rayados quedan divididos en casillas. Corregidos desbordamientos en Buscar, Accesibilidad, Atlas, dosieres y revistas.
- Chrome local con y sin sesión, 101 rutas y variantes en 22 anchos (320–1920 px). Revisados los filtros de catálogo y Pendientes. Sin comprobación visual del panel de administración.
- Las altas del jueves desordenaban Cine abierto. Se ordena por año antes de filtrar por fecha. Pruebas de hemeroteca adaptadas a las altas programadas y manuales. Pasan las 972 pruebas y comprobar.

### 2026-12-16
- Ampliado el artículo de los Goya en los cinco idiomas con las 140 candidaturas de la Academia. Las 140 candidaturas enlazan a las 62 fichas en los cinco idiomas. La guía de las cinco películas pasa al final.
- Subido a main el especial de los Goya 2027 en cinco idiomas con seis fichas y fuentes oficiales. Se mantiene el artículo de cine negro del jueves 17.
- Verificados los enlaces y la vista móvil. Pasaron npm run comprobar y GitHub Actions para baa7475.
- Eliminadas seis ramas integradas y la propuesta de WordPress. Se conservan main, fabrica-lab y la rama local codex/goya-2027 ya integrada.

### 2026-12-14 · Coherencia, navegación y portada (mejoras-experiencia)
- Bloques 1 y 3. El bloque 2 de perfiles y listas queda aplazado. La versión sigue siendo 2.0.0.
- «Quiero volver a verla» es una marca privada independiente en vistas. Al registrar otro visionado se limpia. La 0040 añade watch_again y la 0041 repara pendientes con evidencia de visionado (diario, nota, reseña o favorita) sin asignar fechas. No se modifican las migraciones anteriores.
- La ficha explica quién ve la reseña. El detalle y la imagen de una reseña sin texto devuelven 404. Acceso a los filtros en perfiles con pocos pendientes y filtro de plataformas persistente en la URL de Mis listas.
- Se mantienen los seis grupos de navegación y los enlaces de la escuela en el mapa del sitio. Por decisión de Sergio, la portada conserva el diseño original de main (2a463ae).
- Chrome local con y sin sesión en los cinco idiomas, de 320 a 1536 px. Probados navegación con teclado, recuperación de filtros, importación, duplicados, visionado nuevo y acceso al curso. Axe sin infracciones detectadas en nueve vistas móviles. Sin publicar.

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
- YouTube solo con subidas del titular de los derechos (estudio, filmoteca, autor) o dominio público: incrustar una pirata a sabiendas es infracción en la UE (GS Media). Mosfilm sube una versión por idioma con subtítulos grabados; el título original (oEmbed) dice cuál es
- Codex y otras IA solo añaden contenido; el código se queda fuera de su alcance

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
