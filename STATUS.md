# Estado del proyecto

> Lo mantiene el agente de IA (Claude Code, Gemini CLI u otro) al terminar cada tarea. Es la memoria de trabajo: dónde se quedó y qué viene después.

## Estado actual
Cine Archive 2.0.0 · La Fábrica, perfiles y listas. Artículo especial de los Goya 2027 sobre la base de 05b1f35. Navegación nueva visible en producción, portada original. Migraciones 0040 y 0041 probadas en PostgreSQL temporal. El trabajo del Lab sigue en fabrica-lab.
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
- [ ] Rejillas `.ruled` con la última fila incompleta dejan una celda vacía cerrada (es a propósito, ver global.css); si molesta, decidir caso por caso (p. ej. /games con 5 juegos en 3 columnas).
- [ ] Jueves 17-12: comprobar en producción que las seis altas salen primero en portada con «Novedad» y en la barra amarilla
- [ ] Codex (hasta fin de mes): solo contenido siguiendo docs/anadir-contenido.md; empezar con «$retomar cinearchive» y antes de cada commit revisar git status --short (solo src/data, public, STATUS.md) y npm run comprobar
- [ ] YouTube: pasar node scripts/comprobar-youtube.mjs una vez al mes y quitar o sustituir los vídeos caídos
- [ ] (Opcional) YouTube: en los vídeos del canal ruso con pista de subtítulos, activarlos solos (cc_lang_pref); antes hay que distinguir en youtube.json los subtítulos grabados de las pistas
- [ ] (Opcional) npm run solo-contenido: comprobación que falle si un cambio toca archivos fuera de los de contenido
- [ ] (Opcional) CRM: arreglar el instalador 0.5.0 (NSIS no puede ejecutar el desinstalador temporal; probar sin firma o con Defender/Smart App Control revisado)

## Última sesión

**16 de diciembre de 2026** · Artículo de actualidad sobre las nominaciones de los Goya 2027 en cinco idiomas con seis fichas y fuentes oficiales. Fecha del 16 para conservar el cine negro del jueves 17. Incluido en 2.0.0. Verificar la CI de main antes del despliegue en el VPS.

### 2026-12-14 · Coherencia, navegación y portada (mejoras-experiencia)
- Bloques 1 y 3. El bloque 2 de perfiles y listas queda aplazado. La versión sigue siendo 2.0.0.
- «Quiero volver a verla» es una marca privada independiente en vistas. Al registrar otro visionado se limpia. La 0040 añade watch_again y la 0041 repara pendientes con evidencia de visionado (diario, nota, reseña o favorita) sin asignar fechas. No se modifican las migraciones anteriores.
- La ficha explica quién ve la reseña. El detalle y la imagen de una reseña sin texto devuelven 404. Acceso a los filtros en perfiles con pocos pendientes y filtro de plataformas persistente en la URL de Mis listas.
- Se mantienen los seis grupos de navegación y los enlaces de la escuela en el mapa del sitio. Por decisión de Sergio, la portada conserva el diseño original de main (2a463ae).
- Chrome local con y sin sesión en los cinco idiomas, de 320 a 1536 px. Probados navegación con teclado, recuperación de filtros, importación, duplicados, visionado nuevo y acceso al curso. Axe sin infracciones detectadas en nueve vistas móviles. Sin publicar.

### 2026-12-14 · Mis listas y pendientes del perfil
- /watchlist abre Pendientes y separa Favoritas, Vistas y Otras listas. Cada sección tiene contador y enlace propio.
- /u/<usuario>/pending filtra antes de paginar con las plataformas del visitante. Sin sesión mantiene los carteles públicos. Se conservan las restricciones de los perfiles privados.
- Pruebas en Chrome con datos locales a 320 px y en escritorio, perfil propio, ajeno, privado y visitante sin sesión. npm run comprobar en verde (967 pruebas).
- Todas estas novedades forman parte de la 2.0.0 con La Fábrica como principal novedad, por decisión de Sergio. La entrada 2.1.0 se ha integrado en esa versión.

### 2026-12-14 · Perfiles, pendientes y listas (rama perfiles-y-listas)
- /u/<usuario>/seen muestra el catálogo completo, con filtros, orden y comparación de estrellas. El diario conserva solo fechas conocidas. Afinidad por diferencia media y /shared para pendientes en común, con los permisos del perfil y las plataformas del visitante.
- Mi lista distingue disponibilidad sin coste adicional, alquiler y compra según la cuenta y la caché regional. Descripciones opcionales, portadas y posiciones manuales en las listas. Migración aditiva 0039.
- Letterboxd conserva la reseña más reciente y aprovecha las fechas de visionado explícitas. Reimportar sin cambios no reordena las películas. Puntuar conserva el borrador y borrar el texto conserva las estrellas.
- Comprobado en PostgreSQL temporal y Chrome con datos ficticios (48 vistas y 3 visionados, perfiles privados, filtros, edición de listas, reseñas y reimportación). Sin tocar producción.


### 2026-12-13 · Cine Archive 2.0.0 · La Fábrica

- Versión preparada para main por indicación de Sergio. El historial en los cinco idiomas separa la 2.0.0 de la 1.21. En /library/ solo las portadas WebP reciben la caché de un mes de Caddy.
- Ensayo local tras compilar con `node scripts/comprobar-aprender.mjs chromium` y `firefox`. PostgreSQL 17 temporal, cuenta previa a 0038 conservada y dos arranques de migraciones. Verificados el acceso en cinco idiomas, siete lecciones en castellano, correcciones, notas, progreso, certificado separado por cuenta y ancho de 320 px. PDF de una página en Chrome. WebKit no arrancó en Windows. El VPS usa PostgreSQL 16.
- Pendiente de despliegue manual por Sergio tras la CI verde. En el VPS actualizar el repositorio y recrear app y caddy para que se monte el Caddyfile actualizado. Verificar /api/health, acceso desde /la-fabrica, progreso tras recargar y cabeceras de una ficha y una portada de biblioteca.

### 2026-12-13 · Dirige la escena (rama aprender, local)

- «El último autobús» incorpora 14 encargos opcionales, dos por lección en los cinco idiomas. En cada lección, #rodaje permite alternar dos decisiones en el mismo instante, reproducir cuatro segundos, revisar una explicación y saltar al momento clave. Sonido incluye una pista sintética con indicación visual.
- RodajeBus.astro dibuja la escena en SVG. src/lib/ui/rodaje.ts calcula la posición y los cortes según el tiempo. tests/rodaje.test.ts cubre la continuidad, las decisiones y la correspondencia entre objetivos y tomas. Sin cambios en la nota, el certificado o la base de datos. Sigue sin publicar.

### 2026-12-13 · ¿Qué es La Fábrica? (rama aprender, local)

- Nueva presentación pública en /la-fabrica en cinco idiomas, con acceso desde la tarjeta de portada y desde Aprender. Explica la defensa de una formación cinematográfica pública y accesible, el trabajo colectivo y la mirada de quienes filman.
- Prueba de montaje con dos versiones, accesible con teclado y sin cuenta. Curso y progreso siguen protegidos. Verificadas las entradas con y sin sesión y la adaptación de la página entre 320 y 1440 px. Sin publicar.

### 2026-12-13 · Identidad de Aprender (rama aprender, local)

- MarcaEscuela.astro reúne el símbolo oficial de Cine Archive, el nombre del archivo y la fábrica de Aprender. Se usa en la portada, el campus, el manual de bolsillo, el cuaderno y el certificado. El diploma conserva la fábrica arriba a la derecha.
- Se mantiene la cabecera global. El cuaderno impreso separa los estilos de los fotogramas de los del logotipo. Sin publicar.

### 2026-12-13 · Aprender, 42 preguntas y certificado (rama aprender, local)

- Cada lección suma tres casos de aplicación a las tres preguntas originales. La corrección en servidor exige 6/6 y enlaza cada error con el tema y el caso de repaso. El orden de opciones varía entre sesiones. Se respetan los aprobados evaluados anteriores.
- Tras aprobar las siete lecciones, el campus muestra el certificado de aprovechamiento de Cine Archive con nombre de cuenta y fecha de emisión de la copia en Madrid. Impresión en A4 horizontal y PDF desde el navegador. Formación no reglada, sin registro público ni nuevas tablas.
- Probado en Chrome local con dos cuentas, intento incompleto, fallo y reintento, desbloqueo en la última lección, acceso independiente y PDF de una página en los cinco idiomas. Sin publicar.

### 2026-12-13 · Cabecera y portada de Aprender (rama aprender, local)

- Aprender sustituye a Cines entre Descubrir y Foro en escritorio y en el menú desplegable. Mantiene su tarjeta bajo la apertura de portada, antes de Artículos, y el acceso desde Archivo. Cines sigue disponible en portada y en el pie.
- Cabecera de escritorio con Para ti y Salir visibles al iniciar sesión. Navegación flexible y subtítulo de marca a partir de 1360 px en escritorio. Revisada en los cinco idiomas entre 320 y 1920 px, con espacio para avatar, campana y botón de vuelta de la aplicación instalada. Sin publicar.

### 2026-12-13 · Aprender, lecturas y práctica final (rama aprender, local)

- Diez libros para las siete lecciones en LecturasCine.astro, con referencias a los índices originales, ejercicios autónomos y contraste de resultados. Nuevo manual de acompañamiento musical de Edith Lang y George West (1920) incorporado también al catálogo con portada de Internet Archive. Se conservan las altas de los jueves.
- El campus propone una pieza de tres planos y doce segundos, con dos cortes de sonido, revisión y ejemplo. Es opcional y no cambia la calificación.
- Las fichas reconocen el origen del campus o de la lección por una lista cerrada y vuelven a la lectura concreta. Fuera del curso conservan la vuelta a la biblioteca general. Verificados en Chrome local los diez enlaces, las siete lecciones, los cinco idiomas y Atrás en móvil. Sin publicar.

### 2026-12-13 · Aprender, talleres y cuaderno (rama aprender, local)

- Cuaderno de rodaje en los siete talleres. Dos pruebas por lección, notas y hoja de impresión. Se guardan en sessionStorage por sesión y lección, sin subir borradores ni cambiar la evaluación. El PDF se obtiene desde el diálogo de impresión.
- Montaje incorpora una pista de miniaturas proporcional a la duración, copia entre versiones, deshacer y lectura comparativa de orden y ritmo. Sonido permite mover el enlace del tictac a la sirena de 0,5 a 3,5 s con corte visual fijo en 2 s, volumen y ejemplos J, simultáneo y L.
- Verificados en Chrome local los siete talleres de 320 a 1440 px, capturas, recarga del cuaderno, vista de impresión emulada y sincronía visual de los indicadores J y L. Sin publicar.

### 2026-12-13 (Aprender, bordes de los talleres)

- El plano activo se resalta dentro del botón en la mesa de montaje para evitar que la franja atravesara «Duración». Separadores simples entre versiones, modos del plató y tramos de la línea de tiempo. Comprobados en Chrome local, con Montaje en cinco idiomas de 320 a 1440 px. Rama local `aprender`, sin publicar.

### 2026-12-13 (Aviso de perfil en la prueba de Aprender)

- Reproducida la repetición al abrir nuevas pestañas. ProfileNudge recuerda la fecha al mostrar el aviso durante 30 días por cuenta y navegador. Evita las pestañas ocultas y no interrumpe si el almacenamiento está bloqueado. Sin cambios en cuentas, base de datos ni autenticación.
- Chrome local con cuenta temporal. Probados recarga, nueva pestaña, cierre con Escape, días 29 y 31 simulados, invitado, cuenta distinta y perfil ya creado. En la rama local `aprender`, sin publicar.

### 2026-12-13 (Aprender, ampliar las lecciones existentes)

- Sergio quiere profundizar en el contenido de las siete lecciones actuales antes de añadir más formaciones. Se ha ampliado la teoría de cada una y añadido un caso razonado por tema en los cinco idiomas. «El último autobús» conecta la salida del turno con 21 decisiones de cine. Montaje compara dos ritmos sobre seis segundos y Sonido ilustra los cortes J y L.
- Al fallar se puede consultar el caso y volver a la pregunta. Se conservan las 21 preguntas evaluables, las claves de progreso y los talleres. Prueba local de un reintento de 2/3 a 3/3 y comprobación de las vistas adaptables. Reiniciado Astro en 127.0.0.1:4387. Rama local `aprender`, sin publicar.

### 2026-12-13 (Aprender, movimientos de cámara)

- En `/aprender?leccion=camera#movimientos` se pueden comparar travelling, panorámica, zoom y dolly zoom sobre el mismo plató. Tomas de seis segundos con pausa, vuelta al inicio y cursor compartido. La cámara mantiene el eje horizontal para aislar los cambios de óptica y posición. Funciona con WebGL 2 y con la proyección plana de reserva.
- Probado el acceso con una cuenta de demostración exclusivamente local en un perfil de Chrome separado. Revisados reproducción, comparación, retos, modo libre y anchos de 320 a 1440 px. Sigue en la rama local `aprender`, sin publicación ni migraciones nuevas.

### 2026-12-13 (Aprender, retos guiados del plató)

- Cuatro retos opcionales con pistas al ajustar la toma, comparación con el inicio y vuelta a la configuración libre. Cámara mide la proporción de la figura en el visor y propone un contrapicado. Iluminación permite ensayar luz lateral y contraluz con relleno. Sin WebGL 2 se conservan los retos de cámara en el visor plano.
- Sin cambios en la evaluación ni en la base de datos. El estado de los ejercicios solo dura mientras está abierta la página. Probados en Chrome local los cuatro retos, comparación, recuperación del modo libre, vista plana y ajuste de pantalla del reto de encuadre en cinco idiomas. Rama local `aprender`, sin publicar.

### 2026-12-13 (Aprender, montaje de ideas y acceso a los talleres)

- Sergio quiere una formación intuitiva, pedagógica y con modelos 3D interactivos. El campus anticipa el próximo objetivo y ofrece un acceso directo por taller. El mismo POST de apertura conserva el progreso. La lección de luz entra en modo iluminación.
- Séptima lección, Kuleshov y el montaje de ideas. Compara dos contextos del mismo rostro y la fila con un engranaje 3D orientable en el navegador. Los tiempos se mantienen fijos. Siete lecciones y 21 preguntas en los cinco idiomas, seis aprobados anteriores equivalen al 86 %. Rama local `aprender`, sin publicar.

### 2026-12-13 (Aprender, dirección y puesta en escena)

- Sexta lección de Fundamentos en los cinco idiomas. Dirección con verbos, marcas de las actrices y composición con la mirada. Ensayo a cámara fija con dos tomas, nueve posiciones de Rosa y guía de mirada opcional. Los cambios de B duran mientras esté abierta la página.
- El curso suma 18 preguntas. La cuenta conserva los cinco aprobados anteriores (83 %) y ofrece la sexta lección. Probados evaluación, controles y adaptación a móvil en Chrome local. Rama `aprender` sin publicar, sin migraciones adicionales.

### 2026-12-13 (Aprender en portada, navegación y sonido)

- Rama local `aprender`, sin publicar. Entrada en la cabecera tras Artículos y en el menú desplegable por debajo de 1280 px. Lema oculto en escritorio para dejar sitio a la cuenta. Sección ilustrada entre buscador y hemeroteca con PlanosCine reutilizado en los talleres. Revisados cinco idiomas, invitados y perfil simulado en Chrome.
- Quinta lección, Sonido y fuera de campo. Compara dos entradas de sirena generada en el navegador al pulsar, con indicación visual y alternativa sin audio. Quince preguntas en total. Se mantienen los aprobados previos, ahora cada lección vale el 20 %. Probadas corrección y persistencia con cuenta local temporal. Sin servicios ni migraciones adicionales.

### 2026-12-13 (Aprender, talleres de Guion y Montaje)

Rama local `aprender`, sin publicar. TallerCine y lib/ui/talleres permiten escribir y descargar una escena en TXT y comparar dos montajes de tres ilustraciones originales con duración regulable. Prácticas opcionales en los cinco idiomas. Los borradores viven en sessionStorage por sesión y pestaña, solo el progreso académico se sincroniza. Probados en Chrome local con cuenta temporal, incluida la corrección del cuestionario, la descarga y la reproducción A/B. Sin nuevas dependencias ni cambios de esquema para los talleres.

### 2026-12-13 (Aprender, curso autosuficiente)

- «Fundamentos del lenguaje cinematográfico» ya se evalúa en el servidor. Cuatro lecciones independientes en `/aprender?leccion=…`, cada una con tres temas, práctica opcional, ejemplo resuelto y tres preguntas con corrección y enlaces al concepto. Aprobado con 3/3 por lección, reintentos ilimitados y sin perder aprobados al repasar. El manual de bolsillo, los libros y el simulador son opcionales. Textos en los cinco idiomas en `src/data/fundamentos.ts`. Mantener sincronizadas las opciones y las soluciones de `src/lib/aprendizaje.ts`.
- Se reutiliza 0038. Las claves `fundamentos-v1/` distinguen la evaluación de las antiguas marcas manuales, que cuentan como iniciadas. Las respuestas viajan en una cookie de corrección de un solo uso (60 s) y no se guardan en la base. Probado en Chrome con cuentas locales temporales retiradas. Sigue en la rama `aprender`, sin publicar.

### 2026-12-13 (Aprender, campus privado)

- Fase 1 autorizada por Sergio en `aprender`: `/aprender` pasa a SSR privado, con sesión de CineArchive, noindex y sin caché. Curso inicial de cuatro lecciones. El POST de `/api/me/aprender` guarda inicio, finalización manual o reapertura por cuenta con claves comunes a los cinco idiomas. El panel retoma la última lección sin terminar. Tres lecturas del catálogo con ejercicios. No se guardan las tomas ni las respuestas.
- Migración `0038_progreso_aprender.sql` generada con Drizzle y aplicada solo en PostgreSQL local. Dos cuentas temporales locales comprobadas en Chrome y retiradas. Pendientes el desarrollo del programa completo, manuales propios y evaluaciones. Sin commit, push ni despliegue.

### 2026-12-13 (Aprender, plató 3D)

- En la rama local `aprender`, cuarta lección de iluminación y visor WebGL 2 con personaje y fábrica modelados en `src/lib/ui/plato3d.ts`. Órbita de ±60°, luz principal relativa a la cámara, relleno y comparación temporal de dos tomas. Se conserva el visor Canvas 2D si no hay WebGL. Sin dependencias nuevas. Chrome a 375 px en cinco idiomas y alternativa sin WebGL probados. Sin publicar.

### 2026-12-12 (Aprender, rama `aprender`)

- Sergio autorizó una excepción a la regla de solo contenido para preparar esta primera versión con código, sin publicar. Entrada desde Archivo a `/aprender`, página estática en cinco idiomas con ejercicios de cámara, guion y montaje y enlace a «Soy Cuba». Visor y esquema del plató en Canvas con proyección en perspectiva, figuras planas a distintas profundidades y cámara que apunta automáticamente a la figura. Sin dependencias nuevas en la web, servidor de renderizado ni base de datos. Pruebas en `tests/aprender.test.ts`. Pendiente de revisión de Sergio.

### 2026-12-12 (cine chileno en el exilio y cine cubano)

- Añadidos en local «Chile en una sala de montaje de La Habana» (`/dossiers/cine-chileno-exilio`) y «¿Quién mira desde el balcón?» (`/dossiers/cine-cubano`). Cada uno lleva cuatro fichas comentadas, cronología, festival y fuentes en `src/data/dossiers.ts`. Las fichas de «Noche sobre Chile», «El jaguar» y «Soy Cuba» incluyen la película completa. Cinco idiomas y novedades en la versión 1.21. Sin commit ni push por indicación de Sergio.

### 2026-12-12 (dosier del deshielo)

- «El deshielo, plano a plano» en los cinco idiomas, en `/dossiers/cine-sovietico-deshielo`. Cuatro películas completas de Mosfilm, cronología, Cannes y seis fuentes. Añadido en local a `src/data/dossiers.ts` y al historial de la versión 1.21. Pendiente de publicación junto con las 12 películas de YouTube.

### 2026-12-12 (ampliación de YouTube)

- Añadidas en local 12 películas completas de Mosfilm a `src/data/youtube.json` (124 en total). «El jaguar» con subtítulos en castellano y 11 con subtítulos en inglés, entre ellas «Assa», «Nueve días de un año» y «Guerra y paz, Parte II: Natasha Rostova». Fichas completadas con TMDB y novedad anotada en los cinco idiomas en la versión 1.21.

### 2026-12-12 (preparado para seguir sin Claude Code)
- Completas en YouTube (rama `youtube-completas`): `src/data/youtube.json` (112: 111 de Mosfilm y Narcissus del NFB; 50 con subtítulos en castellano, grabados en `@Mosfilm_eng` o como pista en `@MosfilmRuOfficial`, que tiene subtítulos de verdad en muchas; el resto en inglés), lib/youtube.ts con test, bloque «Película completa en YouTube» en la ficha (iframe de youtube-nocookie al pulsar, que el CSP ya permitía; si lo hay, no sale el tráiler), `scripts/comprobar-youtube.mjs` (oEmbed: dice cuáles han caído o ya no se pueden incrustar) y la regla en AGENTS.md (solo subidas del titular o dominio público). Quedan fuera Kin-dza-dza (solo subtítulos en búlgaro), La tienda roja (no se sabe si va doblada) y el Potemkin (ya en Cine abierto). Más títulos: el canal `@Mosfilm_eng` tiene cientos. Cine abierto tiene al final la sección «En YouTube» (tarjetas con buscador y filtros de subtítulos, década y orden, prefijo `yt-` en la URL; por defecto, las de castellano primero: orden `idx` de lib/filtros.ts). Título, año, director e imagen van en el propio JSON: `node --env-file=.env scripts/fetch-youtube.mjs` tras añadir entradas (cirílico de TMDB → nombre en inglés). Para que otra IA (Codex) añada más: `scripts/buscar-youtube.mjs` busca en los canales oficiales autorizados (lista `CANALES`) y deja candidatas con avisos en `scripts/.youtube/candidatas.json` (no se versiona); el paso a paso, en `docs/anadir-contenido.md`, la guía para añadir cualquier contenido (cine de dominio público, YouTube, libros, revistas, artículos, colecciones, dosieres y juegos) sin tocar código, enlazada desde AGENTS.md.
- Cuadrículas (12-12): la saga de las fichas (`ruled-inner`, líneas arriba e izquierda en cada casilla) dejaba la última entrega sin línea derecha si la fila no se llenaba: ahora cierra con `fillers()` (4/6/3 columnas). Filmografía de /person: la última columna lleva el borde derecho transparente (se dibujaba encima del marco y salía una barra más gorda) y el cartel va en `absolute inset-0` dentro de su caja 2:3 (TMDB tiene carteles 198×291 que descuadraban la fila).
- Filtros (12-12): lógica común en lib/filtros.ts (texto sin tildes, comparador de orden, URL con prefijo; tests en filtros.test.ts) y montaje en lib/ui/filtros.ts (`montarFiltros`: formulario con `name` + lista con data-*). Hemeroteca: buscador, tipo, década, idioma, país y orden; biblioteca: buscador, década, idioma y orden (prefijos h- y b- en la URL). Cine abierto: orden (`?orden=`). «Recién llegados» usa la fecha de entrada (`entrada()` de lib/novedades.ts) y, sin fecha, la posición en el JSON (lo último añadido va al final). Estrenos: género (`?genero=`), esconde secciones vacías y pone al día su cuenta. Colecciones: buscador. Diario: texto, nota mínima / sin nota y primera vez / revisionados (`pasaDiario`), con los data-* puestos en DiaryMonths. Al filtrar se esconden los huecos de relleno de la rejilla y el final de fila sale rayado, como en Cine abierto. Pendientes de filtros: glosario (ya tiene buscador y letras), cronología y palmarés.
- `AGENTS.md` es ahora el archivo de instrucciones único, válido para cualquier agente: completo y con reglas de trabajo (rama por tarea, cambios pequeños, comprobar siempre, preguntar antes de commit) y zonas peligrosas (migraciones, Docker/Caddy, auth, secretos, CI). `CLAUDE.md` solo lo importa.
- `npm run comprobar` (scripts/comprobar.mjs): tests, build y, además, migraciones existentes modificadas, `.env` versionado y JSON de `src/data/` rotos. `--rapido` sin build.
- `.gemini/settings.json`: Gemini CLI lee `AGENTS.md` y guarda punto de restauración.
- docs/mantenimiento.md (tareas habituales paso a paso) y docs/trabajar-con-gemini.md (cómo pedirle las cosas y cuándo parar).
- Reparto completo de las fichas: enlazaba a /person<id> sin barra (404, p. ej. Maya Hawke en «Amanecer en la cosecha») porque la base salía de localizePath(lang, 'person/'), que quita la barra final. Arreglado en film/[slug].astro, con test en i18n.test.ts.
- Repaso en móvil (375) y tableta (768): páginas privadas con una cuenta de prueba en el Postgres local (cuenta, diario, estadísticas, pendientes, lista, perfil, año, notificaciones, Para ti, actividad) y públicas en producción (foro, hilo, estrenos, atlas, sala). Arreglado: la fila Seguidores/Siguiendo/Figuras del perfil se salía (ahora con wrap); en estadísticas los nombres de directores y actores se cortaban («Christophe…»: en móvil van encima de la barra) y los géneros tienen 8rem; en la lista del foro las respuestas iban en columna y partían el título en siete líneas (en móvil van en la línea de datos); la cortina de la sala no cabía en un vídeo de 190 px (reloj más pequeño y sin la nota). Lo demás, bien. La cuenta de prueba (revision-movil@example.test) solo existe en local.
- Arreglos vistos en producción: la sala del cineclub tenía un `import` fuera del `<script>` (se pintaba como texto y la cuenta atrás no iba en el velo) y la cuenta atrás salía en horas («149:01:31»); ahora cuenta días aparte (lib/cineclubsync.ts `cuentaAtras`, con test). Causa de fondo: los colores con opacidad (`bg-ink/80`, `border-ink/30`, `text-white/80`…) no se generaban porque el color era `var(--c-ink)` a secas; ahora ink, charcoal, on-accent y white van en canales RGB (`--c-*-rgb` en global.css, en los dos temas). Efecto en toda la web: esas líneas finas ya no salen en negro pleno y el modal de borrar reseña tiene velo. Portada: la cabecera mide 38rem (antes 32) para que la foto de la película del día salga casi en 16:9 y en móvil va en 16:9.
- Altas del 31-12 al 21-01 (6 por jueves): películas Las tres edades, Ménilmontant, Cabiria, Charlot en la calle de la Paz, Within Our Gates (copia hallada en la Filmoteca Española), La sonriente Madame Beudet, El hombre sin piernas y Lonesome (las largas con `cineclub: false`); libros de Chaplin (1916), Fairbanks, Louella Parsons, Rob Wagner, The Truth About the Movies, The Sins of Hollywood, Star-Dust in Hollywood y Hands of Hollywood; revistas Photoplay 1923 y 1917, Cinéa 1922 y 1923 (las primeras en francés: filtro «Français» en /archive), Moving Picture World 1914, Motion Picture Magazine 1923, Picture-Play 1920-21 y Motion Picture News 1928. Textos de las revistas sacados de su OCR (cada blurb cita lo que de verdad trae el volumen). Portadas de tapa lisa cambiadas a mano por la del primer número o la portadilla. Comprobado en local adelantando la tanda del 31 a hoy (portada, barra amarilla, ficha en euskera, filtro) y devuelta a su fecha.
- Tipos: arreglados los 18 errores antiguos de `tsc`; ahora `npm run tipos` va en la CI (después del build, que genera `.astro/`) y en `comprobar`. Los `.astro` no los mira tsc (haría falta @astrojs/check).
- Completas en YouTube (desplegado): 112 películas (111 de Mosfilm, 50 con subtítulos en castellano, y Narcissus del NFB) en src/data/youtube.json; bloque «Película completa en YouTube» en la ficha y sección «En YouTube» al final de Cine abierto con filtros
- Guía docs/anadir-contenido.md para que cualquier IA añada contenido sin tocar código (cine PD, YouTube, libros, revistas, artículos, colecciones, dosieres, juegos), enlazada desde AGENTS.md
- scripts/buscar-youtube.mjs: candidatas solo de canales oficiales (lista CANALES) con avisos; fetch-youtube.mjs rellena datos de TMDB; comprobar-youtube.mjs dice qué vídeos han caído
- CRM 0.5.0: el instalador NSIS falla en Windows («spawn UNKNOWN» al crear el desinstalador); se dejó versión portable (.zip) en Escritorio/Cine Archive/CRM junto al Setup 0.4.0
- Escritorio ordenado en Cine Archive/ (docs con 5 PDFs de funcionamiento, Marca, Iconos, Posts redes, Privado, CRM, YouTube)

### 2026-12-11 (responsividad y cuadrículas)
- Revisión de 50 páginas a 375, 768, 1024 y 1440 px (desbordes, textos que se salen, últimas filas a medias). Ninguna desbordaba en horizontal.
- Ficha de película y de persona: eran 12 columnas con huecos de 48 px; a 768 px «Dónde ver» se quedaba en 190 px y se montaba sobre la ficha, y la foto de persona en 130 px. Ahora dos columnas con mínimo (15rem / 13rem).
- Cuadrículas (global.css): el hueco de una última fila a medias se ve rayado (casilla vacía), las celdas parten palabras largas y los títulos de revistas y libros siguen al ancho de su tarjeta (`.ajusta-titulo`, cqi). Columnas que dividen bien: estanterías de Cine abierto a 12, filmografías de 30 en 30, Descubrir y búsqueda a 2/4/5, colecciones según su número, hemeroteca de portada a 4, y el último elemento se estira en juegos, glosario, «Qué hay» y menciones.
- Ojo: un comentario {/* */} dentro de un ternario del marcado rompe la página (Descubrir dio 404 un rato en local).
- Altas de los jueves a 2 películas + 2 libros + 2 revistas y artículo; tandas del 17-12 y 24-12 preparadas; marca «Novedad» en portada y barra amarilla (lib/novedades.ts, lib/teletipo.ts, /api/teletipo)
- Revisión de responsividad en ~50 páginas a 375/768/1024/1440: fichas de película y persona a dos columnas con mínimo (antes «Dónde ver» se montaba sobre la ficha en tableta)
- Cuadrículas sin huecos: estanterías de 12, filmografías de 30, Descubrir/búsqueda 2/4/5, colecciones según número; última fila a medias rayada; títulos de tarjeta ajustados con cqi (.ajusta-titulo)
- Commit be5936f subido, CI en verde y desplegado por SSH; comprobado en producción (teletipo, ficha nueva, Descubrir, alta del 17 aún oculta)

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
