# Mantenimiento de Cine Archive

Las tareas que se repiten, paso a paso, para hacerlas a mano o pedírselas a
cualquier agente de IA. Las reglas generales están en `AGENTS.md`; cómo añadir
cada tipo de contenido (también películas de YouTube), en `docs/anadir-contenido.md`.

**Regla de oro:** nada llega al VPS sin `npm run comprobar` en verde en tu
equipo y la CI en verde en GitHub. Si algo se rompe en producción, primero
vuelves atrás (apartado 5) y después lo arreglas con calma.

---

## 1. Altas de los jueves (2 películas, 2 libros, 2 revistas)

Lo programado llega hasta el **21-01-2027**; los artículos, hasta el
**18-02-2027**. A partir de ahí, cada semana:

1. Elige las piezas en Internet Archive (dominio público). Para películas,
   comprueba que el `tmdbId` no está ya en `src/data/pdfilms.json` (busca el
   número: hay títulos en castellano distintos del original).
2. Copia una entrada existente que ya tenga `"alta"` y cambia sus datos:
   - Películas: `src/data/pdfilms.json` (dentro de `items`). Sinopsis en los 5
     idiomas (`blurb_es`, `blurb_en`, `blurb_gl`, `blurb_eu`, `blurb_ca`). Si es
     un largo, añade `"cineclub": false`.
   - Libros: `src/data/library.json`. Revistas: `src/data/periodicals.json`.
   - `"alta": "AAAA-MM-DD"` con la fecha del jueves. Hasta ese día no se ve.
3. `npm run comprobar`. Los tests avisan si a una película le falta un idioma,
   el tipo (`tags`), `sound` o `published`, o si su `tmdbId` ya está. En libros
   y revistas, revisa tú que estén los 5 idiomas.
4. Commit en `main` (es solo contenido) y push. Cuando la CI salga en verde,
   despliega.

Se ven como «Novedad» en la portada y en la barra amarilla los 7 días siguientes,
sin hacer nada más.

## 2. Artículo de la semana

1. Copia uno de `src/data/programados/` (por ejemplo `screwball.ts`) con otro
   nombre y cambia `slug`, `date` (un jueves) y el texto en los 5 idiomas.
2. Añádelo a la lista de `src/data/programados/index.ts` (import y array).
3. `npm run comprobar` y commit.

## 3. Anotar una versión en el changelog

`src/data/changelog.json`: la entrada de arriba es la más reciente. No abras una
versión cada pocos días: añade líneas a la última mientras sea reciente. Cada
línea en los 5 idiomas, en lenguaje llano y contando lo que nota quien usa la
web (no el cambio técnico). Comprueba con `npm run comprobar`: un JSON roto
tumba la web.

## 4. Newsletter

Lo más fácil es escribirla en **/admin** (sin código): castellano obligatorio,
los otros idiomas caen al castellano si faltan. Allí: vista previa, prueba a tu
correo y «enviar a todos» con doble clic. Una enviada ya no se edita ni se borra.

## 5. Algo se ha roto en producción

1. En el VPS: `scripts/vps/volver.sh <commit-anterior-bueno>` (sin argumento,
   lista los últimos commits). La web vuelve en un minuto.
2. No despliegues hasta tenerlo arreglado: el siguiente despliegue vuelve a
   `latest`.
3. Arréglalo en una rama en tu equipo, `npm run comprobar`, PR, CI en verde,
   fusiona y despliega. Después `scripts/vps/volver.sh latest`.

Logs: `docker compose logs -f app` (en el VPS). Estado: `https://cinearchive.es/api/health`.

## 6. Restaurar una copia de la base de datos

Solo si se han perdido datos. **Borra lo que haya ahora.**
`scripts/vps/restaurar.sh backups/cine-AAAA-MM-DD.dump` (hay 7 días en
`backups/` del VPS; se hacen cada noche solas).

## 7. Revisiones de vez en cuando

- Postgres lento: `scripts/vps/consultas.sh`.
- Rastreadores abusivos: `scripts/vps/rastreadores.sh`.
- Disco: `/api/health` avisa si queda menos del 15 %.
- Juegos: si los títulos o el reparto se quedan viejos, `scripts/vps/refrescar-juegos.sh`.
- Dependencias: no actualices Astro, Better Auth ni Drizzle de versión mayor
  sin una tarde para probarlo todo; las menores (`npm update`) con
  `npm run comprobar` suelen ir bien.
