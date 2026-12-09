/**
 * La tarea de los avisos de personas seguidas — SOLO SERVIDOR. Las reglas
 * (qué cuenta como película nueva) están en personalerts.ts, con tests.
 *
 * Como los avisos de plataformas (streamjob.ts): corre en el propio proceso
 * cada seis horas y cada persona se vuelve a mirar pasadas 20 horas, con un
 * tope por vuelta. Una petición a TMDB por persona (su ficha con la
 * filmografía), y solo de las que alguien sigue.
 */
import { and, eq, gt, inArray, isNull, sql } from 'drizzle-orm';
import { db } from '../db/client';
import { personAlerts, personFollows, personSnapshot, user, userPreferences } from '../db/schema';
import { getPerson } from './tmdb';
import { novedadesPersona, peliculasDe } from './personalerts';
import { pdFilms } from './pdfilms';
import { mapLimit } from './recs';
import { getFilmsBrief } from './films';
import { emailConfigured, sendEmail } from './email';
import { personAlertEmail } from './emails';
import { localizePath, normalizeLang } from '../i18n/ui';

const MAX_PER_RUN = 300;
const STALE_HOURS = 20;
const TMDB_PARALLEL = 3;
const EVERY_MS = 6 * 60 * 60 * 1000;
const FIRST_RUN_MS = 4 * 60 * 1000;
const EMAIL_WINDOW_DAYS = 3;

/** Las películas de Cine abierto ya publicadas, por id de TMDB. */
function abiertasHoy(hoy: string): Set<number> {
  return new Set(pdFilms.filter((f) => f.tmdbId && (!f.published || f.published <= hoy)).map((f) => f.tmdbId!));
}

let running = false;

export async function runPersonAlerts(): Promise<{ people: number; alerts: number; emails: number }> {
  if (running) return { people: 0, alerts: 0, emails: 0 };
  running = true;
  try {
    const hoy = new Date().toISOString().slice(0, 10);
    const abiertas = abiertasHoy(hoy);
    const targets = await db
      .select({ personId: personFollows.personId })
      .from(personFollows)
      .leftJoin(personSnapshot, eq(personSnapshot.personId, personFollows.personId))
      // Además de las que tocan por antigüedad, las que alguien sigue sin oficio
      // apuntado: son seguimientos de antes de la migración 0036 y sin esto
      // tardaban hasta un día en tener foto en «Figuras» del perfil. El oficio
      // (no la foto, que TMDB a veces no tiene) marca si ya se rellenó.
      .where(
        sql`${personSnapshot.checkedAt} is null or ${personSnapshot.checkedAt} < now() - make_interval(hours => ${STALE_HOURS}::int) or ${personFollows.department} is null`,
      )
      .groupBy(personFollows.personId, personSnapshot.checkedAt)
      .orderBy(sql`${personSnapshot.checkedAt} nulls first`)
      .limit(MAX_PER_RUN);
    const ids = [...new Set(targets.map((t) => t.personId))];
    const snaps = ids.length ? await db.select().from(personSnapshot).where(inArray(personSnapshot.personId, ids)) : [];
    const prev = new Map(snaps.map((s) => [s.personId, s]));

    let alerts = 0;
    await mapLimit(ids, TMDB_PARALLEL, async (personId) => {
      let person;
      try {
        person = await getPerson(personId, 'es');
      } catch {
        return; // TMDB falla con esta: se reintenta en la próxima vuelta
      }
      const n = novedadesPersona(prev.get(personId) ?? null, peliculasDe(person), abiertas, hoy);
      const foto = { filmIds: n.filmIds, openIds: n.openIds, checkedAt: new Date() };
      await db.insert(personSnapshot).values({ personId, ...foto }).onConflictDoUpdate({ target: personSnapshot.personId, set: foto });
      // Foto y oficio de la lista «Figuras» del perfil: así se rellenan también
      // los que se siguieron antes de que existieran (migración 0036) y se
      // corrigen si TMDB cambia la foto.
      await db
        .update(personFollows)
        .set({ profilePath: person.profile_path ?? null, department: person.known_for_department ?? null })
        .where(
          and(
            eq(personFollows.personId, personId),
            sql`(${personFollows.profilePath} is distinct from ${person.profile_path ?? null}::text or ${personFollows.department} is distinct from ${person.known_for_department ?? null}::text)`,
          ),
        );
      if (n.nuevas.length === 0 && n.abiertasNuevas.length === 0) return;

      const fans = await db.select({ userId: personFollows.userId, name: personFollows.name }).from(personFollows).where(eq(personFollows.personId, personId));
      const rows = fans.flatMap((f) => [
        ...n.nuevas.map((tmdbId) => ({ userId: f.userId, personId, personName: f.name, tmdbId, kind: 'new' })),
        ...n.abiertasNuevas.map((tmdbId) => ({ userId: f.userId, personId, personName: f.name, tmdbId, kind: 'open' })),
      ]);
      if (rows.length) {
        const ins = await db.insert(personAlerts).values(rows).onConflictDoNothing().returning({ id: personAlerts.id });
        alerts += ins.length;
      }
    });

    const emails = await sendPersonEmails();
    return { people: ids.length, alerts, emails };
  } finally {
    running = false;
  }
}

/**
 * Un correo por usuario con lo nuevo de las personas que sigue. Usa la misma
 * casilla que los avisos de plataformas («Mándame también un correo»): es la
 * que la gente ya conoce para «avísame de mis películas».
 */
async function sendPersonEmails(): Promise<number> {
  if (!emailConfigured()) return 0;
  const since = new Date(Date.now() - EMAIL_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const rows = await db
    .select({
      id: personAlerts.id,
      userId: personAlerts.userId,
      tmdbId: personAlerts.tmdbId,
      personName: personAlerts.personName,
      kind: personAlerts.kind,
      email: user.email,
      locale: userPreferences.locale,
    })
    .from(personAlerts)
    .innerJoin(user, eq(user.id, personAlerts.userId))
    // leftJoin + coalesce: sin fila de preferencias, el correo va (activado por defecto desde el 9-12-2026).
    .leftJoin(userPreferences, eq(userPreferences.userId, personAlerts.userId))
    .where(and(sql`coalesce(${userPreferences.alertsEmail}, true)`, eq(user.emailVerified, true), isNull(personAlerts.emailedAt), gt(personAlerts.createdAt, since)));

  const byUser = new Map<string, typeof rows>();
  for (const r of rows) byUser.set(r.userId, [...(byUser.get(r.userId) ?? []), r]);

  const site = process.env.SITE_URL ?? process.env.BETTER_AUTH_URL ?? 'http://localhost:4321';
  let sent = 0;
  for (const list of byUser.values()) {
    const lang = normalizeLang(list[0].locale ?? undefined);
    const briefs = await getFilmsBrief([...new Set(list.map((r) => r.tmdbId))], lang);
    const items = list.map((r) => {
      const b = briefs.get(r.tmdbId);
      return { person: r.personName, title: b?.title ?? `#${r.tmdbId}`, year: b?.year ?? '', open: r.kind === 'open' };
    });
    const url = new URL(localizePath(lang, 'notifications'), site).href;
    const ok = await sendEmail({ to: list[0].email, ...personAlertEmail(lang, items, url) });
    if (ok) {
      await db.update(personAlerts).set({ emailedAt: new Date() }).where(inArray(personAlerts.id, list.map((r) => r.id)));
      sent++;
    }
  }
  return sent;
}

let started = false;

export function startPersonAlerts(): void {
  if (started || process.env.PERSON_ALERTS === 'off') return;
  started = true;
  const tick = () =>
    runPersonAlerts()
      .then((r) => {
        if (r.people) console.log(`[personas] ${r.people} personas miradas, ${r.alerts} avisos, ${r.emails} correos`);
      })
      .catch((e) => console.error('[personas] error:', e));
  setTimeout(tick, FIRST_RUN_MS).unref();
  setInterval(tick, EVERY_MS).unref();
}
