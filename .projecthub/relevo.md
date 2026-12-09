# Relevo — 2026-12-09 14:44 · equipo A25-PC14 · rama musica/banda-sonora @ 9061561

## Haciendo
Dos funciones terminadas y con commit en la rama local musica/banda-sonora (sale de perfil/figuras-seguidas, que sale de main): 9cb19bb «figuras que sigues» en el perfil público y 9061561 banda sonora en la ficha de película. Nada está juntado con main ni subido (sin push), así que no está en producción. Falta probarlas en el navegador: en el instituto no hay BD ni TMDB en local.

## Hecho
- Perfil público /u/<usuario>: contador «N Figuras» junto a Seguidores y Siguiendo, que abre una ventana con foto, oficio y enlace de cada persona seguida. Misma privacidad que los seguidores (canViewActivity). En el propio perfil se puede dejar de seguir con confirmación. /notifications no cambia.
- person_follows gana profile_path y department (migración 0036). Se rellenan al seguir y personjob.ts los pone al día en cada vuelta, así que los seguimientos antiguos se completan solos en ≤ 6 h tras desplegar.
- Banda sonora en «Datos curiosos → Música»: «Escuchar: Spotify · Apple Music · Deezer · YouTube Music» y «El disco: Discogs · Rate Your Music». La ficha trae enlaces de búsqueda y el navegador pide /api/soundtrack al llegar y los cambia por directos cuando encuentra el álbum.
- src/lib/soundtrack.ts por capas: Wikidata (P406 y los ids del álbum), luego Discogs (con token), Deezer e iTunes, y si no, búsquedas. coincide() exige título de la película + compositor o «soundtrack»/género, y descarta remezclas y discos anteriores.
- Probado en vivo contra las APIs: enlaces directos en Origen, Parásitos, Amélie, Up, Chihiro, Totoro, Cinema Paradiso, El imperio contraataca y El laberinto del fauno; El espíritu de la colmena bien descartada (es también un grupo de música).
- Descartado: API de Rate Your Music/Sonemic (403 y prohibido extraer datos: solo enlaces), Odesli (API pública cerrada), Spotify API (exige clave y limita apps nuevas), MusicBrainz (no da enlaces de streaming del álbum), reproductores incrustados (cookies de terceros y CSP).
- Textos en 5 idiomas, changelog 1.25 y STATUS.md al día en los dos commits.

## Pruebas registradas
- Prueba registrada (ok): npm test
- Prueba registrada (ok): npm run build
- Prueba registrada (ok): prueba en vivo de getBandaSonora con 15 películas (test temporal, ya borrado)
- Prueba registrada (omitida): ver el perfil y la ficha en el navegador con npm run dev

## Siguiente
Hacer push de la rama musica/banda-sonora desde este equipo (o pedírselo a Claude) para tenerla en casa. Allí: sacar el token de Discogs (discogs.com/settings/developers → Generate new token), ponerlo como DISCOGS_TOKEN en el .env local y probar con npm run dev una ficha (/film/27205 Origen, /film/496243 Parásitos) y un perfil público con figuras. Después, juntar con main, poner DISCOGS_TOKEN en el .env del VPS y reiniciar app (la migración 0036 se aplica sola al arrancar).

## Archivos sin commit en A25-PC14
- ?? "Claude outputs/"

## Notas
El título que más acierta en las tiendas de música es el original latino o el inglés, no el castellano («Origen» no encuentra nada, «Inception» sí; «Parasite», «Pan's Labyrinth»), por eso la API usa titles.en de la caché de películas. Pulp Fiction no está en Deezer ni Apple Music España: no es un fallo. Discogs pide token hasta para leer un álbum. Toda ruta nueva de /api debe ir en API_ROUTES de src/lib/routes.ts o se sirve como la portada (lo detecta tests/routes.test.ts). En euskera se usa «Figurak» para «figuras». La carpeta «Claude outputs/» está sin seguir en git y no es de esta tarea: falta decidir si guardarla, ignorarla o borrarla.
