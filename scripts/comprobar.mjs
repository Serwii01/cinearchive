// npm run comprobar: lo que hay que pasar antes de cada commit.
//
// Existe para trabajar con agentes de IA menos fiables (Gemini CLI y otros) sin
// que un error llegue a cinearchive.es. Hace lo mismo que la CI (tests, build y tipos)
// y además vigila los errores que la CI no ve y que más daño harían en el VPS:
// tocar una migración ya aplicada, versionar secretos o romper un JSON de datos.
//
// Uso: npm run comprobar            (todo)
//      npm run comprobar -- --rapido (sin build, para ir probando)

import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const rapido = process.argv.includes('--rapido');
const errores = [];
const avisos = [];

function git(args) {
  try {
    return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

function paso(nombre, comando) {
  console.log(`\n== ${nombre} ==`);
  // shell: true para que npx/npm se encuentren también en Windows.
  const r = spawnSync(comando, { stdio: 'inherit', shell: true });
  if (r.status !== 0) errores.push(`${nombre} ha fallado (mira la salida de arriba).`);
}

// 1. Rama: trabajar en main hace que un fallo llegue directo al despliegue.
const rama = git('rev-parse --abbrev-ref HEAD');
if (rama === 'main') {
  avisos.push('Estás en main. Para cambios de código, mejor una rama: git switch -c <nombre>.');
}

// 2. Migraciones: una ya aplicada en producción no se edita ni se borra nunca;
//    el VPS no la volvería a ejecutar y la base quedaría distinta del código.
const base = git('merge-base HEAD origin/main') || 'HEAD';
const cambios = [git(`diff --name-status ${base}`), git('diff --name-status --cached')]
  .join('\n')
  .split('\n')
  .filter(Boolean);
for (const linea of cambios) {
  const [estado, archivo] = linea.split('\t');
  if (/^drizzle\/\d{4}_.*\.sql$/.test(archivo ?? '') && estado !== 'A') {
    errores.push(`Migración ya existente modificada o borrada: ${archivo}. Crea una nueva con npm run db:generate.`);
  }
}

// 3. Secretos: el .env nunca se versiona.
const versionados = git('ls-files').split('\n');
for (const f of versionados) {
  if (/(^|\/)\.env(\.production|\.local)?$/.test(f)) errores.push(`${f} está en git: contiene secretos. git rm --cached ${f}`);
}

// 4. JSON de datos: uno roto tumba la web entera al arrancar.
function revisarJson(dir) {
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    const ruta = join(dir, entrada.name);
    if (entrada.isDirectory()) revisarJson(ruta);
    else if (entrada.name.endsWith('.json')) {
      try {
        JSON.parse(readFileSync(ruta, 'utf8'));
      } catch (e) {
        errores.push(`JSON roto: ${ruta} (${e.message})`);
      }
    }
  }
}
revisarJson('src/data');

// 5. Tests (incluye el de i18n: todo texto en los 5 idiomas), build y tipos, como la CI.
//    Los tipos necesitan .astro/, que genera el build: en --rapido solo si ya existe.
paso('Tests', 'npx vitest run');
if (!rapido) paso('Build', 'npm run build');
if (!rapido || existsSync('.astro')) paso('Tipos', 'npx tsc --noEmit');

console.log('\n== Resultado ==');
for (const a of avisos) console.log(`AVISO: ${a}`);
if (errores.length) {
  for (const e of errores) console.log(`ERROR: ${e}`);
  console.log('\nNO hagas commit hasta arreglarlo.');
  process.exit(1);
}
console.log(rapido ? 'Todo bien (sin build: pásalo completo antes del commit).' : 'Todo bien: se puede hacer commit.');
