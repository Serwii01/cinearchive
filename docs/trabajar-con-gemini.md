# Trabajar en Cine Archive con Gemini CLI

Gemini CLI es un agente de terminal gratuito (con cuenta personal de Google) que
lee el repo, edita archivos y ejecuta comandos. Es lo más parecido a Claude Code
sin pagar. Será más lento y se equivocará más: estas notas son para que eso no
llegue nunca a la web.

## Instalación (una vez)

```powershell
npm install -g @google/gemini-cli
```

Luego, en la carpeta del proyecto, `gemini` y entra con tu cuenta de Google.

ProjectHub (para «retomemos cinearchive», «cerramos la sesión»…): repite su
instalador para que se registre también en Gemini:

```powershell
cd C:\Users\Sergio\AppData\Roaming\npm\node_modules\projecthub-selu; npm run instalar -- --clientes gemini
```

El repo ya trae `.gemini/settings.json`: Gemini lee `AGENTS.md` (las reglas del
proyecto) al empezar y guarda un punto de restauración antes de cada cambio
(`/restore` lo deshace).

## Cómo pedirle las cosas

1. **Empieza siempre igual:** «Lee AGENTS.md y STATUS.md y dime qué has
   entendido del proyecto y qué hay pendiente.» Si lo que responde no cuadra,
   corrígelo antes de pedirle nada.
2. **Una tarea concreta cada vez**, con dónde y cómo saber que está bien:
   - Mal: «mejora la ficha de película».
   - Bien: «En la ficha de película (`src/pages/[...lang]/film/...`), la
     sección de reparto corta los nombres largos a 375 px. Arréglalo sin tocar
     otras secciones y pasa `npm run comprobar`.»
3. **Pídele primero el plan:** «Antes de editar, dime qué archivos vas a tocar y
   por qué.» Si salen más de ocho o alguno de las zonas peligrosas de
   `AGENTS.md`, divide la tarea o pregúntate si hace falta.
4. **Rama para cada cambio de código:** «Crea una rama `arreglo-reparto`.»
5. **Que se compruebe a sí mismo:** «Pasa `npm run comprobar` y enséñame el
   final.» No aceptes un «debería funcionar».
6. **Mira tú el resultado** con `npm run dev` en http://localhost:4321 antes del
   commit.
7. **Al terminar:** «Actualiza STATUS.md con lo hecho» y, si toca, la línea del
   changelog. El commit y el push, tú.

## Señales de que hay que parar

- Quiere editar una migración de `drizzle/` que ya existe, el Caddyfile,
  `docker-compose.yml` o la autenticación sin que se lo hayas pedido.
- Propone borrar o «simplificar» tests para que pasen.
- Da vueltas: arregla un error y aparece otro, varias veces seguidas. Para,
  `/restore` o `git restore .`, y vuelve a empezar con una tarea más pequeña.
- Notas que responde peor de golpe: en el plan gratuito, al gastar el cupo del
  modelo Pro pasa a uno más flojo. Mira el modelo en la barra de abajo
  (`/model`); para cambios de código, mejor esperar al día siguiente.

## Si algo llega a la web roto

`docs/mantenimiento.md`, apartado 5: `scripts/vps/volver.sh <commit-bueno>` en
el VPS y luego se arregla con calma.
