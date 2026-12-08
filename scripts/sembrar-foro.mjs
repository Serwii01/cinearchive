// Siembra los primeros hilos del foro con la cuenta de la web (@cinearchive).
//
// Por qué así: un foro vacío no invita a escribir, pero llenarlo con cuentas
// inventadas sería engañar a quien entra. Los hilos van firmados por la web,
// como preguntas para arrancar la conversación.
//
// La cuenta no tiene contraseña ni fila en `account`: nadie puede entrar con
// ella; solo existe para firmar. Su correo queda sin confirmar, así que no
// recibe boletines ni avisos por correo (newsletter.ts y forummail.ts piden
// email_verified). El nombre «cinearchive» está reservado en lib/social.ts.
//
// Se puede lanzar más de una vez: crea la cuenta si falta y salta los hilos
// cuyo título ya existe para ella. En el VPS: scripts/vps/sembrar-foro.sh
// Solo dependencias de producción (pg), porque corre dentro de la imagen.
import { readFileSync } from 'node:fs';
import pg from 'pg';

const USER_ID = 'cinearchive';
const USERNAME = 'cinearchive';
const NAME = 'Cine Archive';
const EMAIL = process.env.FORO_CUENTA_EMAIL || 'foro@cinearchive.es';
const BIO = 'Cuenta del equipo de Cine Archive. Abrimos hilos para empezar la conversación; el foro es vuestro.';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('[foro] DATABASE_URL no está definida.');
  process.exit(1);
}

const { threads } = JSON.parse(readFileSync(new URL('./foro-semilla.json', import.meta.url), 'utf8'));
const client = new pg.Client({ connectionString });
await client.connect();

try {
  await client.query('begin');

  await client.query(
    `insert into "user" (id, name, email, email_verified) values ($1, $2, $3, false)
     on conflict (id) do nothing`,
    [USER_ID, NAME, EMAIL],
  );
  await client.query(
    `insert into profile (user_id, username, bio, is_private) values ($1, $2, $3, false)
     on conflict (user_id) do nothing`,
    [USER_ID, USERNAME, BIO],
  );

  const { rows } = await client.query('select title from forum_threads where user_id = $1', [USER_ID]);
  const ya = new Set(rows.map((r) => r.title));
  const nuevos = threads.filter((t) => !ya.has(t.title));

  // Un minuto entre hilo e hilo para que salgan en el orden del archivo (el
  // primero, la bienvenida, arriba del todo), todos con la hora de hoy. La
  // hora la pone Postgres (now()), igual que defaultNow() en la app: una fecha
  // de Node llegaría con el desfase de la zona horaria del equipo.
  for (const [i, t] of nuevos.entries()) {
    await client.query(
      `insert into forum_threads (user_id, category, title, body, created_at, last_post_at)
       values ($1, $2, $3, $4, now() - make_interval(mins => $5), now() - make_interval(mins => $5))`,
      [USER_ID, t.category, t.title, t.body, i + 1],
    );
  }

  await client.query('commit');
  console.log(`[foro] ${nuevos.length} hilos nuevos (${threads.length - nuevos.length} ya estaban).`);
} catch (err) {
  await client.query('rollback');
  console.error('[foro] Error, no se ha guardado nada:', err);
  process.exitCode = 1;
} finally {
  await client.end();
}
