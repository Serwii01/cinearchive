/**
 * Prueba de publicación local. Después de npm run build:
 *   node scripts/comprobar-aprender.mjs [chromium|firefox|webkit]
 * Requiere binarios de PostgreSQL en PATH o PG_BIN y playwright-core con su
 * navegador disponible (también admite NODE_PATH y PLAYWRIGHT_EXECUTABLE_PATH).
 * No usa .env ni una base existente. Arranca un clúster temporal en loopback.
 */
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { setTimeout as pausa } from 'node:timers/promises';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

const motor = process.argv[2] || 'chromium';
assert.ok(['chromium', 'firefox', 'webkit'].includes(motor));
const navegador = createRequire(import.meta.url)('playwright-core')[motor];
const host = '127.0.0.1';
async function puerto() {
  const servidor = createServer();
  await new Promise((ok, error) => servidor.once('error', error).listen(0, host, ok));
  const port = servidor.address().port;
  await new Promise((ok) => servidor.close(ok));
  return port;
}

const raiz = mkdtempSync(join(tmpdir(), 'cine-curso-'));
const datos = join(raiz, 'pg');
const bin = (nombre) => join(process.env.PG_BIN || '', nombre);
const clave = randomBytes(32).toString('hex');
const puertoBD = await puerto();
const dbUrl = `postgresql://curso:${clave}@${host}:${puertoBD}/postgres`;
const pool = new pg.Pool({ connectionString: dbUrl, max: 2 });
let iniciado = false,
  app,
  browser;
try {
  const inicial = join(raiz, 'inicial');
  writeFileSync(inicial, clave + '\n', { mode: 0o600 });
  execFileSync(bin('initdb'), [
    '-D',
    datos,
    '-U',
    'curso',
    '--auth=scram-sha-256',
    '--pwfile=' + inicial,
    '--encoding=UTF8',
    '--locale=C',
  ]);
  rmSync(inicial);
  // En Windows el proceso hijo de pg_ctl puede mantener abiertas las tuberías de Node.
  execFileSync(
    bin('pg_ctl'),
    [
      '-D',
      datos,
      '-l',
      join(raiz, 'postgres.log'),
      '-o',
      `-h ${host} -p ${puertoBD} -c max_connections=25`,
      '-w',
      'start',
    ],
    { stdio: 'ignore' },
  );
  iniciado = true;
  const journal = JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8'));
  const previa = join(raiz, 'previa');
  mkdirSync(join(previa, 'meta'), { recursive: true });
  const entries = journal.entries.filter((e) => e.idx < 38);
  assert.equal(entries.length, 38);
  for (const { tag } of entries) copyFileSync('drizzle/' + tag + '.sql', join(previa, tag + '.sql'));
  writeFileSync(join(previa, 'meta', '_journal.json'), JSON.stringify({ ...journal, entries }));
  await migrate(drizzle(pool), { migrationsFolder: previa });
  await pool.query(`insert into "user" (id,name,email) values ('previa','Prueba','previa@example.invalid')`);
  const port = await puerto();
  const url = `http://${host}:${port}`;
  const env = {
    ...Object.fromEntries(
      ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'HOME', 'USERPROFILE'].map((k) => [k, process.env[k]]),
    ),
    HOST: host,
    PORT: String(port),
    SITE_URL: url,
    BETTER_AUTH_URL: url,
    BETTER_AUTH_SECRET: randomBytes(32).toString('hex'),
    REQUIRE_EMAIL_VERIFICATION: 'false',
    DATABASE_URL: dbUrl,
    NODE_ENV: 'production',
  };
  for (let i = 0; i < 2; i++) execFileSync(process.execPath, ['scripts/migrate.mjs'], { env });
  assert.equal((await pool.query('select * from "user" where id=$1', ['previa'])).rowCount, 1);
  assert.equal((await pool.query('select * from learning_progress')).rowCount, 0);
  assert.equal(
    (await pool.query('select * from drizzle.__drizzle_migrations')).rowCount,
    journal.entries.length,
  );
  console.log('Migración desde 0037 y segundo arranque correctos.');
  app = spawn(process.execPath, ['dist/server/entry.mjs'], { env, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    assert.equal(app.exitCode, null, 'El servidor se ha detenido');
    if (
      await fetch(url + '/api/health')
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await pausa(250);
  }
  assert.equal((await fetch(url + '/api/health')).status, 200);
  const csp = readFileSync('Caddyfile', 'utf8')
    .match(/Content-Security-Policy "([^"]+)"/)[1]
    .replaceAll('{$DOMAIN}', 'example.invalid');
  browser = await navegador.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 840 }, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(10000);
  const errores = [];
  p.on('response', (r) => {
    if (r.status() >= 400 && new URL(r.url()).pathname.includes('aprender'))
      console.log(r.status(), new URL(r.url()).pathname);
  });
  p.on('pageerror', (e) => errores.push(e.name));
  await p.route('**/*', async (ruta) => {
    const req = ruta.request();
    if (new URL(req.url()).origin !== url) return ruta.abort();
    if (req.resourceType() !== 'document' || req.method() !== 'GET') return ruta.continue();
    const res = await ruta.fetch({
      maxRedirects: 0,
      headers: { ...req.headers(), 'accept-encoding': 'identity' },
    });
    await ruta.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': csp } });
  });
  const ir = async (path) => {
    const res = await p.goto(url + path, { waitUntil: 'domcontentloaded' });
    assert.equal(res.status(), 200, path);
    if (path.startsWith('/aprender')) assert.match(res.headers()['cache-control'], /no-store/);
  };
  const campus = '/aprender';
  const api = url + '/api/me/aprender';
  const headers = { Origin: url, 'Sec-Fetch-Site': 'same-origin' };
  for (const lang of ['', '/en', '/gl', '/eu', '/ca']) {
    const res = await ctx.request.get(url + lang + campus, { maxRedirects: 0 });
    assert.equal(res.status(), 302);
    assert.ok(res.headers().location.endsWith(lang + '/login?next=' + encodeURIComponent(lang + campus)));
    assert.equal((await ctx.request.get(url + lang + '/la-fabrica')).status(), 200);
  }
  const anon = await ctx.request.post(api, { headers });
  assert.equal(anon.status(), 401, (await anon.text()).slice(0, 100));
  await ir('/la-fabrica');
  await p.locator('label[for=fila]').click();
  assert.ok(await p.locator('figure.queue').isVisible());
  const alta = async (contexto) => {
    const r = await contexto.request.post(url + '/api/auth/sign-up/email', {
      headers,
      data: {
        name: 'Alumno de prueba',
        email: randomUUID() + '@example.invalid',
        password: randomUUID(),
      },
    });
    assert.ok(r.ok(), 'No se pudo crear la cuenta de prueba');
  };
  await alta(ctx);
  await ir(campus);
  assert.equal(await p.locator('#certificado').count(), 0);
  const claves = {
    camera: '120201',
    script: '012120',
    edit: '201012',
    lighting: '120021',
    sound: '201102',
    staging: '102201',
    meaning: '021021',
  };
  const enviar = async (respuestas) => {
    for (const [i, v] of [...respuestas].entries())
      await p.locator(`#evaluacion [name=q${i}][value="${v}"]`).check();
    await p.locator('#evaluacion button').click();
    await p.locator('#resultado').waitFor();
    assert.equal(await p.locator('[data-feedback]').count(), 6);
  };
  for (const [id, clave] of Object.entries(claves)) {
    await p
      .locator('#open-' + id + ' button')
      .first()
      .click();
    await p.waitForURL(url + campus + '?leccion=' + id);
    await p.locator('#rodaje').waitFor();
    await p.locator(['camera', 'lighting'].includes(id) ? '#plato' : '#taller').waitFor();
    assert.equal(await p.locator('#evaluacion fieldset').count(), 6);
    if (id === 'camera') {
      await enviar('120200');
      assert.match(await p.locator('#resultado').innerText(), /5\/6/);
      assert.equal(await p.locator('#pregunta-5 a[href="#tema-2"]').count(), 1);
    }
    if (id === 'script') {
      await p.locator('#taller textarea').first().fill('Ana mira el reloj.');
      await p.locator('#anotar').click();
      await p.locator('#cuaderno .datos').first().waitFor();
      await p.reload();
      assert.match(await p.locator('#cuaderno .datos').first().innerText(), /Ana mira/);
    }
    await enviar(clave);
    assert.match(await p.locator('#resultado').innerText(), /6\/6/);
    await ir(campus);
    assert.equal(await p.locator('#certificado').count(), id === 'meaning' ? 1 : 0);
    console.log(motor, id, 'OK');
    // La prueba abre todas las lecciones seguidas. Respetar las 80 peticiones API por minuto.
    if (id === 'lighting') {
      await pausa(61000);
      if (await p.locator('[aria-modal=true]').isVisible()) await p.keyboard.press('Escape');
    }
  }
  assert.equal(await p.locator('#avance').getAttribute('value'), '7');
  assert.equal(await p.locator('#certificado .nombre').textContent(), 'Alumno de prueba');
  await p.setViewportSize({ width: 320, height: 780 });
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
  );
  if (motor === 'chromium') {
    await p.evaluate(() => {
      window.print = () => {};
    });
    await p.locator('#imprimir-certificado').click();
    await p.emulateMedia({ media: 'print' });
    assert.ok(!(await p.locator('#campus').isVisible()));
    const pdf = await p.pdf({ preferCSSPageSize: true });
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length, 1);
  }
  const otra = await browser.newContext();
  await alta(otra);
  const ajeno = await otra.request.get(url + campus + '?certificado=1');
  assert.equal(ajeno.status(), 200);
  assert.ok(!(await ajeno.text()).includes('id="certificado"'));
  assert.deepEqual(errores, []);
  console.log('Curso completo y aislamiento de cuentas correctos.');
} finally {
  await browser?.close();
  if (app && app.exitCode === null) app.kill();
  await pool.end();
  if (iniciado) execFileSync(bin('pg_ctl'), ['-D', datos, '-m', 'fast', '-w', 'stop']);
  rmSync(raiz, { recursive: true, force: true, maxRetries: 3 });
}
