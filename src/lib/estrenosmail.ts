/**
 * Correo de los domingos con los estrenos en cines de la semana — la parte que
 * envía es SOLO SERVIDOR; las funciones puras (cuándo toca, qué se cuenta)
 * llevan tests en tests/estrenosmail.test.ts.
 *
 * Cuándo: los domingos desde las 18:00 de Madrid. Una comprobación cada diez
 * minutos dentro del propio proceso de Node (como los avisos de plataformas,
 * streamjob.ts): un cron aparte costaría más memoria que la tarea. Si la app
 * se reinicia a mitad, se sigue donde se quedó: cada envío se apunta en
 * newsletter_sends con el número «estrenos-<viernes>», y nadie lo recibe dos
 * veces. Pasadas las 23:00 ya no se empieza: un correo de «estrenos de esta
 * semana» el lunes llega tarde.
 *
 * Qué: los estrenos en España del viernes siguiente (la semana de cine va de
 * viernes a jueves, lib/releases.ts), los títulos en el idioma de cada cual.
 *
 * A quién: cuentas con el correo confirmado y la casilla de estrenos
 * encendida (user_preferences.releases_email; sin fila cuenta como sí). Baja
 * en un clic que quita solo este correo.
 */
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../db/client';
import { newsletterSends, user, userPreferences } from '../db/schema';
import { sendEmail } from './email';
import { newsletterEmail, type NewsletterParts } from './emails';
import { addDays, getCartelera, type ReleaseFilm } from './releases';
import { oneClickUrl, REPLY_TO, unsubscribeUrl } from './newsletter';
import { genreName } from '../data/genres';
import { filmSlug } from './slug';
import { emailConfigured } from './email';
import { defaultLang, localizePath, normalizeLang, type Lang } from '../i18n/ui';
import { fechaFmt } from './fechas';

const ZONA = 'Europe/Madrid';
const HORA = 18;
/** Pasada esta hora ya no se empieza el envío de ese domingo. */
const HORA_TOPE = 23;
/** Más de esto no se lee en un correo: el resto, en la página de Estrenos. */
export const MAX_PELICULAS = 12;
const CADA_MS = 10 * 60 * 1000;
const PAUSA_MS = 1000;

/** Fecha (AAAA-MM-DD), día de la semana (0 domingo) y hora en Madrid. */
export function enMadrid(now: Date): { fecha: string; dow: number; hora: number } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  const dias = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return { fecha: `${p.year}-${p.month}-${p.day}`, dow: dias.indexOf(p.weekday), hora: Number(p.hour) };
}

/** Un número: su id, el domingo en que sale y el viernes de los estrenos que cuenta. */
export type Numero = { id: string; hoy: string; viernes: string };

/**
 * Si ahora toca enviar, el número de este domingo («estrenos-<viernes>», con
 * el viernes de los estrenos que cuenta); si no, null.
 */
export function numeroQueToca(now: Date): Numero | null {
  const m = enMadrid(now);
  if (m.dow !== 0 || m.hora < HORA || m.hora >= HORA_TOPE) return null;
  const viernes = addDays(m.fecha, 5);
  return { id: `estrenos-${viernes}`, hoy: m.fecha, viernes };
}

type Copia = {
  subject: (n: number) => string;
  preheader: string;
  title: string;
  intro: (fecha: string) => string;
  outro: string;
  more: string;
  moreText: string;
};

const COPIA: Record<Lang, Copia> = {
  es: {
    subject: (n) => (n === 1 ? 'El estreno de cine de esta semana' : `Los ${n} estrenos de cine de esta semana`),
    preheader: 'Lo que llega a los cines este viernes.',
    title: 'Estrenos de la semana',
    intro: (f) => `Esto es lo que llega a los cines de España el ${f}.`,
    outro: 'Buena semana de cine.',
    more: 'Todos los estrenos y dónde verlos',
    moreText: 'La cartelera completa, lo que sigue en cines y el buscador de salas cerca de ti.',
  },
  en: {
    subject: (n) => (n === 1 ? 'This week’s film release' : `This week’s ${n} film releases`),
    preheader: 'What hits cinemas this Friday.',
    title: 'This week’s releases',
    intro: (f) => `This is what opens in cinemas in Spain on ${f}.`,
    outro: 'Have a good week at the cinema.',
    more: 'All releases and where to see them',
    moreText: 'The full listings, what is still showing and the cinema finder near you.',
  },
  gl: {
    subject: (n) => (n === 1 ? 'A estrea de cine desta semana' : `As ${n} estreas de cine desta semana`),
    preheader: 'O que chega aos cines este venres.',
    title: 'Estreas da semana',
    intro: (f) => `Isto é o que chega aos cines de España o ${f}.`,
    outro: 'Boa semana de cine.',
    more: 'Todas as estreas e onde velas',
    moreText: 'A cartelera completa, o que segue nos cines e o buscador de salas preto de ti.',
  },
  eu: {
    subject: (n) => (n === 1 ? 'Aste honetako zinema-estreinaldia' : `Aste honetako ${n} zinema-estreinaldiak`),
    preheader: 'Ostiral honetan zinemetara iristen dena.',
    title: 'Asteko estreinaldiak',
    intro: (f) => `Hau da Espainiako zinemetara ${f} egunean iristen dena.`,
    outro: 'Zinema-aste ona izan.',
    more: 'Estreinaldi guztiak eta non ikusi',
    moreText: 'Kartelera osoa, zinemetan jarraitzen duena eta zure inguruko aretoen bilatzailea.',
  },
  ca: {
    subject: (n) => (n === 1 ? 'L’estrena de cinema d’aquesta setmana' : `Les ${n} estrenes de cinema d’aquesta setmana`),
    preheader: 'El que arriba als cinemes aquest divendres.',
    title: 'Estrenes de la setmana',
    intro: (f) => `Això és el que arriba als cinemes d’Espanya el ${f}.`,
    outro: 'Bona setmana de cinema.',
    more: 'Totes les estrenes i on veure-les',
    moreText: 'La cartellera completa, el que continua als cinemes i el cercador de sales a prop teu.',
  },
};

const LOCALE: Record<Lang, string> = { es: 'es-ES', en: 'en-GB', gl: 'gl-ES', eu: 'eu-ES', ca: 'ca-ES' };

/** «viernes, 11 de diciembre» en el idioma de cada cual. */
export function fechaLarga(iso: string, lang: Lang): string {
  return fechaFmt(LOCALE[lang] ?? 'es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
}

/** El correo de una semana en un idioma (sin la baja, que es de cada persona). Pura. */
export function partesDelCorreo(films: ReleaseFilm[], viernes: string, lang: Lang, base: string): NewsletterParts {
  const c = COPIA[lang] ?? COPIA[defaultLang];
  const lista = films.slice(0, MAX_PELICULAS);
  const url = (ruta: string) => new URL(localizePath(lang, ruta), base).href;
  return {
    subject: c.subject(lista.length),
    preheader: c.preheader,
    title: c.title,
    intro: c.intro(fechaLarga(viernes, lang)),
    items: [
      ...lista.map((f) => ({
        title: f.title,
        // Si no se estrena el viernes (alguna llega el jueves o el miércoles), su día.
        text: [f.date !== viernes ? fechaLarga(f.date, lang) : '', f.genreIds.slice(0, 3).map((g) => genreName(g, lang)).filter(Boolean).join(', ')]
          .filter(Boolean)
          .join(' · '),
        url: url(`film/${filmSlug(f.id, f.title)}`),
      })),
      { title: c.more, text: c.moreText, url: url('estrenos') },
    ],
    outro: c.outro,
  };
}

/**
 * El próximo número: el de este domingo si aún no han dado las 23:00; si no,
 * el del domingo siguiente. Para la vista previa y la prueba de /admin, que
 * se miran cualquier día de la semana. Pura.
 */
export function proximoNumero(now: Date): Numero {
  const m = enMadrid(now);
  let domingo = addDays(m.fecha, (7 - m.dow) % 7);
  if (m.dow === 0 && m.hora >= HORA_TOPE) domingo = addDays(domingo, 7);
  const viernes = addDays(domingo, 5);
  return { id: `estrenos-${viernes}`, hoy: domingo, viernes };
}

/* ------------------------------- envío ------------------------------- */

const SITIO = () => process.env.SITE_URL || 'https://cinearchive.es';

/** El texto de un número en un idioma; null si esa semana no hay estrenos (pasa en agosto o en Navidad). */
async function partesDe(lang: Lang, numero: Numero, base: string): Promise<NewsletterParts | null> {
  const cartelera = await getCartelera(lang, numero.hoy);
  return cartelera.nextWeek.length ? partesDelCorreo(cartelera.nextWeek, numero.viernes, lang, base) : null;
}

/** El correo de una persona: el mismo texto con su enlace de baja. */
function montar(lang: Lang, p: NewsletterParts, userId: string, base: string) {
  return {
    ...newsletterEmail(lang, p, unsubscribeUrl(userId, lang, base, 'estrenos'), new URL(localizePath(lang, 'account'), base).href, 'releases'),
    replyTo: REPLY_TO,
    headers: { 'List-Unsubscribe': `<${oneClickUrl(userId, base, 'estrenos')}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
}

interface Destinatario {
  id: string;
  email: string;
  locale: string | null;
}

async function pendientes(numero: string): Promise<Destinatario[]> {
  return db
    .select({ id: user.id, email: user.email, locale: userPreferences.locale })
    .from(user)
    .leftJoin(userPreferences, eq(userPreferences.userId, user.id))
    .where(
      and(
        eq(user.emailVerified, true),
        sql`coalesce(${userPreferences.releasesEmail}, true)`,
        sql`not exists (select 1 from ${newsletterSends} s where s.issue = ${numero} and s.user_id = ${user.id})`,
      ),
    );
}

/** Para /admin: el próximo número, a cuántos les falta y a cuántos les ha llegado. */
export async function estadoEstrenos(now = new Date()): Promise<{ numero: Numero; pendientes: number; enviados: number }> {
  const numero = proximoNumero(now);
  const [faltan, [hechos]] = await Promise.all([
    pendientes(numero.id),
    db.select({ c: sql<number>`count(*)::int` }).from(newsletterSends).where(eq(newsletterSends.issue, numero.id)),
  ]);
  return { numero, pendientes: faltan.length, enviados: hechos?.c ?? 0 };
}

/** El correo del próximo número tal como le llegará a `userId`; null si esa semana no hay estrenos. */
export async function vistaPreviaEstrenos(lang: Lang, userId: string, now = new Date(), base = SITIO()) {
  const p = await partesDe(lang, proximoNumero(now), base);
  return p ? montar(lang, p, userId, base) : null;
}

/**
 * Manda el próximo número al administrador (nunca a otra dirección). No se
 * apunta en newsletter_sends: el domingo le llegará también el de verdad.
 */
export async function pruebaEstrenos(to: { id: string; email: string }, lang: Lang, now = new Date(), base = SITIO()): Promise<'ok' | 'vacio' | 'error'> {
  const correo = await vistaPreviaEstrenos(lang, to.id, now, base);
  if (!correo) return 'vacio';
  return (await sendEmail({ to: to.email, ...correo }).catch(() => false)) ? 'ok' : 'error';
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let enMarcha = false;

/** Envía el número de este domingo a quien le falte. Devuelve cuántos salieron. */
export async function enviarEstrenos(now = new Date(), base = SITIO()): Promise<number> {
  const toca = numeroQueToca(now);
  if (!toca || enMarcha || !emailConfigured()) return 0;
  enMarcha = true;
  try {
    const lista = await pendientes(toca.id);
    if (lista.length === 0) return 0;

    // Una cartelera por idioma (los títulos cambian), pedida una sola vez.
    const porIdioma = new Map<Lang, NewsletterParts | null>();
    const partes = async (lang: Lang) => {
      if (!porIdioma.has(lang)) porIdioma.set(lang, await partesDe(lang, toca, base));
      return porIdioma.get(lang)!;
    };

    let enviados = 0;
    for (const d of lista) {
      const lang = normalizeLang(d.locale ?? undefined);
      const p = await partes(lang);
      if (!p) continue;
      const ok = await sendEmail({ to: d.email, ...montar(lang, p, d.id, base) }).catch(() => false);
      if (ok) {
        enviados++;
        await db.insert(newsletterSends).values({ issue: toca.id, userId: d.id }).onConflictDoNothing();
      }
      await sleep(PAUSA_MS);
    }
    console.log(`[estrenos] ${toca.id}: ${enviados} correos de ${lista.length}`);
    return enviados;
  } finally {
    enMarcha = false;
  }
}

let arrancado = false;

/** Comprueba cada diez minutos si es domingo por la tarde y falta alguien por recibirlo. */
export function startEstrenosMail(): void {
  if (arrancado || process.env.ESTRENOS_MAIL === 'off') return;
  arrancado = true;
  const tick = () => enviarEstrenos().catch((e) => console.error('[estrenos] error:', e));
  setInterval(tick, CADA_MS).unref();
}
