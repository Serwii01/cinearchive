# Añadir contenido a Cine Archive (guía para cualquier IA)

Para Codex, Gemini, Claude o quien sea que vaya a **añadir contenido** sin tocar
el funcionamiento de la web. Las reglas generales del proyecto están en
`AGENTS.md`; las tareas de mantenimiento, en `docs/mantenimiento.md`.

## Cómo pedírselo a una IA

Copia esto y cambia la última línea:

> Lee `AGENTS.md` y `docs/anadir-contenido.md`. Solo vas a añadir contenido:
> puedes editar los archivos de datos que dice la guía y ejecutar los scripts
> que indica; **no toques nada más** (ni `src/pages`, ni `src/lib`, ni
> `src/components`, ni tests, ni configuración). Antes de editar, dime qué vas a
> añadir y en qué archivos. Al acabar, pasa `npm run comprobar` y enséñame el
> final. No hagas commit ni push.
> Tarea: añade 10 películas más de Mosfilm con subtítulos en castellano.

Si la IA propone cambiar código «para que quepa» el contenido, la respuesta es
no: se para y se pregunta a Sergio.

---

## 0. Reglas para todo el contenido

1. **Solo los archivos de esta guía.** Todo lo demás es código y tiene su
   propio proceso (rama, pruebas, revisión).
2. **Cinco idiomas siempre**: castellano (`es`), inglés (`en`), gallego (`gl`),
   euskera (`eu`) y catalán (`ca`). Se escribe primero en castellano y se
   traduce; nunca se deja un idioma en blanco ni copiado de otro.
3. **Lenguaje llano**, frases cortas, sin jerga ni adjetivos de folleto. Nada
   de emojis. Los títulos de obras, entre comillas latinas «así».
4. **Nada inventado.** Fechas, nombres, premios y datos, comprobados en una
   fuente (Wikipedia, TMDB, Internet Archive, la propia obra). Si no se puede
   comprobar, no se pone.
5. **Derechos.** Lo que se aloja o se incrusta tiene que ser de dominio público,
   Creative Commons, o subido por quien tiene los derechos. En caso de duda, no
   entra.
6. **Sin duplicados.** Antes de añadir, busca el identificador (`tmdbId`, `id`
   de Internet Archive o `video` de YouTube) en el archivo de datos. Hay títulos
   distintos para la misma obra.
7. **Copia una entrada que ya exista** del mismo archivo y cámbiale los datos:
   es la forma más segura de acertar con los campos.
8. **Comprueba siempre** con `npm run comprobar`: tiene que terminar en
   «Todo bien». Un JSON roto tumba la web entera.
9. **Commit y push los decide Sergio.** El contenido puede ir a `main`
   directamente si `npm run comprobar` está en verde (ver el final).

Los comandos que llevan `--env-file=.env` usan la clave de TMDB del archivo
`.env`. La IA nunca debe abrir, copiar ni enseñar ese archivo: solo ejecutar el
comando.

---

## 1. Películas de dominio público (Cine abierto)

**Archivo:** `src/data/pdfilms.json`, dentro de `items`. Se ven en la web con el
vídeo de Internet Archive.

**De dónde salen:** Internet Archive (`archive.org`, colección `feature_films`,
`silent_films`, `prelinger`…). Solo dominio público o Creative Commons. El `id`
es el identificador de la URL: `archive.org/details/<id>`.

**Campos** (copia la última entrada y cambia):

| Campo | Qué es |
|---|---|
| `id` | Identificador de Internet Archive |
| `title`, `original_title` | Título conocido y original |
| `director`, `year`, `country`, `runtime` | Datos de la película (`runtime` en minutos) |
| `lang` | Idioma del texto por defecto: `es` o `en` |
| `blurb_es` … `blurb_ca` | Sinopsis de 2 o 3 frases, en los 5 idiomas |
| `tags` | De 1 a 3 de: `horror`, `comedy`, `noir`, `thriller`, `scifi`, `fantasy`, `adventure`, `drama`, `romance`, `western`, `documentary`, `animation`, `avantgarde` |
| `sound` | `false` si es muda |
| `tmdbId` | La ficha de TMDB (busca el número en `themoviedb.org`) |
| `license` | Solo si es Creative Commons: `cc-by`, `cc-by-sa`, `cc-by-nc`… |
| `cineclub` | `false` en los largos nuevos (si no, cambian las sesiones ya anunciadas) |
| `alta` | `"AAAA-MM-DD"`: un jueves; hasta ese día no se ve |

Después, por este orden:

```powershell
node --env-file=.env scripts/fetch-pd.mjs
node --env-file=.env scripts/fetch-pd-titles.mjs
node scripts/fetch-pd-copias.mjs
```

Bajan la imagen, apuntan los títulos en los 5 idiomas y la duración de la
copia. Los tests avisan si falta un idioma, `tags`, `sound`, `published` o si
el `tmdbId` ya está.

**Ritmo:** cada jueves 2 películas, 2 libros y 2 revistas (ver
`docs/mantenimiento.md`, apartado 1).

## 2. Películas completas en YouTube

**Archivo:** `src/data/youtube.json`. Salen en la ficha de la película
(«Película completa en YouTube») y en Cine abierto, al final («En YouTube»).

**La regla:** solo lo que sube el **titular de los derechos** (el estudio, una
filmoteca o el propio autor) o películas de dominio público. Nunca un canal que
sube películas de otros, aunque tengan millones de visitas. Incrustar una
subida pirata sabiendo que lo es también es infracción en la UE.

**Paso 1. Buscar candidatas** (no toca la web):

```powershell
node --env-file=.env scripts/buscar-youtube.mjs "Mosfilm Subtitulos en Español" "Mosfilm comedia"
```

Solo devuelve vídeos de los canales autorizados (lista `CANALES` al principio
del script: Mosfilm, Estudio Gorki, NFB). Deja la lista en
`scripts/.youtube/candidatas.json`, cada una con avisos. Búsquedas que dan
resultado: «Mosfilm Subtitulos en Español», «Mosfilm <director> película»,
«Mosfilm <género> Subtitulos en Español», «Mosfilm <título en inglés>».

**Paso 2. Revisar cada candidata.** Entra solo si:

- No tiene el aviso «YA ESTÁ», «DOBLADA» ni «YA ESTÁ en Cine abierto».
- Es la película entera, no una parte suelta («Parte 1», «Серия 2»), salvo que
  esa parte tenga ficha propia en TMDB (como las cinco de «Liberación»).
- Tiene subtítulos en castellano o en inglés:
  - **Grabados en la imagen** (canal `Mosfilm_eng`): lo dice el título
    original del vídeo, «Subtitulos en Español» o «English subtitles». Mosfilm
    sube una versión por idioma: elige la de castellano si existe.
  - **Como pista** (canal ruso): salen en `pistasSubtitulos`.
- La ficha de TMDB es la buena: mira `tmdbTitulo`, `tmdbOriginal` y `tmdbAño`.
  Si no cuadra (otra película del mismo título), busca el número en
  `themoviedb.org`.

**Paso 3. Añadirla** al final de `items`:

```json
{
  "tmdbId": 1398,
  "titulo": "Stalker",
  "video": "4HRopHsl_Hg",
  "canal": "Mosfilm",
  "subtitulos": ["es"]
}
```

`subtitulos`: los idiomas de los subtítulos (los grabados más los de pista que
sean `es`, `en`, `fr`, `it`, `pt` o `de`). Una película sin diálogos lleva
`"subtitulos": []` y `"sinDialogos": true`. Si ya había una versión con
subtítulos en inglés y aparece la de castellano, se cambia el `video` de la
entrada que ya existe; no se duplica.

**Paso 4. Completar y comprobar:**

```powershell
node --env-file=.env scripts/fetch-youtube.mjs
node scripts/comprobar-youtube.mjs
npm run comprobar
```

El primero rellena título, año, director e imagen para las tarjetas. El segundo
dice si algún vídeo ha desaparecido o no deja incrustarse: hay que quitarlo o
buscar otra subida oficial. Conviene pasarlo una vez al mes.

**Canal nuevo:** solo si es claramente del titular (un estudio, una filmoteca o
cinemateca, una televisión pública con sus propias películas, el canal del
propio director). Se añade a `CANALES` en `scripts/buscar-youtube.mjs` y se le
dice a Sergio.

## 3. Libros (biblioteca)

**Archivo:** `src/data/library.json`, dentro de `items`. Libros de cine de
dominio público en Internet Archive.

Campos: `id` (de Internet Archive), `title`, `author`, `year`, `lang` (idioma
del libro), `blurb_es` … `blurb_ca` (2 o 3 frases) y `alta`.

Después: `node scripts/fetch-library.mjs` (baja la portada). Revisa tú los 5
idiomas: aquí no hay test que lo vigile.

## 4. Revistas (hemeroteca)

**Archivo:** `src/data/periodicals.json`, dentro de `items`.

Campos: `id` (de Internet Archive), `title`, `issue` (número o meses, como
«Abr–Jun 1928»), `year`, `type` (`magazine` o `newspaper`), `publisher`,
`country`, `lang`, `blurb_es` … `blurb_ca` y `alta`.

Después: `node scripts/fetch-covers.mjs` (baja la portada).

## 5. Artículos

**Archivos:** uno por artículo en `src/data/programados/`, más una línea en
`src/data/programados/index.ts` (el `import` y su nombre en la lista).

1. Copia uno que ya exista (por ejemplo `screwball.ts`) con otro nombre.
2. Cambia `slug` (en minúsculas y con guiones), `date` (un jueves libre: mira
   las fechas de los demás), `cover.tmdbId` (la película de la portada),
   `related` (películas citadas) y `sources` (de dónde sale cada dato).
3. Escribe el texto en los 5 idiomas: `kicker`, `title`, `lead`, `stats` y
   `body`. En `body`, cada elemento es un párrafo; `## ` empieza un apartado y
   `**título**` pone en negrita.
4. Mejor si habla de películas que están en Cine abierto o en YouTube: así se
   pueden ver.

`tests/articles.test.ts` comprueba que los 5 idiomas tengan la misma forma.

## 6. Colecciones

**Archivo:** `src/data/collections.json`, dentro de `items`. Agrupan películas
por tema (no tienen texto largo).

Campos: `slug`, `title_es` … `title_ca`, `blurb_es` … `blurb_ca` (una frase) y
`tmdbIds` (lista de películas, de 6 a 12).

Después: `node --env-file=.env scripts/fetch-collection-posters.mjs` (los
carteles del mosaico). Hay que repetirlo si cambian las películas.

## 7. Dosieres

**Archivo:** `src/data/dossiers.ts`. Son piezas largas sobre una cinematografía
(ahora, cine palestino y cine saharaui): texto propio, cronología, festival y
selección comentada, todo en los 5 idiomas.

Es el contenido más delicado: un dosier nuevo es un trabajo grande y tiene que
proponerlo Sergio. Para retocar uno, `tests/dossiers.test.ts` comprueba que las
cinco versiones tengan la misma estructura y las mismas películas: si cambias
algo en un idioma, cámbialo en los cinco.

## 8. Juegos

Los juegos (`/games`) no se rellenan a mano:

- **`src/data/games/pool.json`** sale de `scripts/build-game-pool.mjs`.
  Regenerarlo **cambia los retos de los días siguientes**: no se toca sin
  Sergio. Solo `--refrescar` (pone al día títulos y reparto sin cambiar
  retos) es seguro.
- **Modo «Clásicos» de Fotograma** (`src/data/games/clasicos.json`): usa
  fotogramas de las películas de Cine abierto. Después de añadir películas al
  apartado 1, `node scripts/build-game-frames.mjs` saca los fotogramas de las
  nuevas; hay que revisar la hoja de contactos que genera y quitar los que
  enseñen el título o créditos, que regalan la respuesta.

---

## Para terminar

1. `npm run comprobar` → «Todo bien».
2. Si el cambio se nota en la web (películas nuevas, un artículo), añade una
   línea a la versión más reciente de `src/data/changelog.json`, en los 5
   idiomas y contando lo que ve quien usa la web. No abras una versión nueva
   cada pocos días.
3. Apunta en `STATUS.md`, en «Última sesión», qué se ha añadido.
4. Commit con un mensaje en castellano que diga lo que cambia para quien usa la
   web, por ejemplo: «Cine abierto: doce películas más de Mosfilm con
   subtítulos en castellano».
5. Push y despliegue: Sergio.
