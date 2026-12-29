/**
 * Partidas de los juegos con cuenta: cifras, rachas, insignias y la
 * clasificación de la semana con la gente que sigues (/games).
 *
 * Solo cuentan los retos diarios (el mismo para todos, así se pueden comparar)
 * y la mejor racha del día en Nota. Fotograma tiene dos retos independientes.
 * Las partidas en curso no suman puntos.
 *
 * Lo de cálculo es puro (sin BD) para poder probarlo; lo de la BD, al final.
 * SOLO SERVIDOR.
 */
import { and, eq, gte, inArray, sql } from 'drizzle-orm';
import { db } from '../db/client';
import { follows, gameResults, profile } from '../db/schema';
import { ANYO_MAX_POINTS, ANYO_SIZE, CHRONO_ATTEMPTS, MAX_ATTEMPTS } from './games';

export const JUEGOS = ['fotograma', 'clasicos', 'reparto', 'cronologia', 'anyo', 'nota'] as const;
export type Juego = (typeof JUEGOS)[number];

/** Los de acertar en intentos: los que tienen rachas de días. */
export const DE_INTENTOS = ['fotograma', 'clasicos', 'reparto', 'cronologia'] as const;
const INTENTOS: Record<(typeof DE_INTENTOS)[number], number> = { fotograma: MAX_ATTEMPTS, clasicos: MAX_ATTEMPTS, reparto: MAX_ATTEMPTS, cronologia: CHRONO_ATTEMPTS };
const esDeIntentos = (g: string): g is (typeof DE_INTENTOS)[number] => g in INTENTOS;

/** Más que esto en Nota es una racha que nadie ha hecho: se rechaza. */
const NOTA_MAX = 1000;

export interface Partida {
  game: Juego;
  day: number;
  solved: boolean;
  /** Intentos (fotograma, reparto, cronología), puntos (año) o racha (nota). */
  score: number;
}

/** ¿Se puede apuntar? Solo el reto de hoy o el de ayer (quien acaba pasada la medianoche). */
export function partidaValida(p: Partida, hoy: number): boolean {
  if (!JUEGOS.includes(p.game) || !Number.isInteger(p.day) || !Number.isInteger(p.score)) return false;
  if (p.day > hoy || p.day < hoy - 1) return false;
  if (esDeIntentos(p.game)) return p.score >= 1 && p.score <= INTENTOS[p.game];
  if (p.game === 'anyo') return p.score >= 0 && p.score <= ANYO_SIZE * ANYO_MAX_POINTS;
  return p.score >= 0 && p.score <= NOTA_MAX;
}

export interface CifrasJuego {
  jugadas: number;
  aciertos: number;
  /** Días seguidos acertando, hasta hoy o ayer. */
  racha: number;
  mejorRacha: number;
  /** Año: puntos de media; Nota: mejor racha. */
  media: number | null;
  mejor: number | null;
}

/** Racha de días seguidos en una lista de días; la «actual» solo si llega a hoy o a ayer. */
export function rachas(dias: number[], hoy: number): { actual: number; mejor: number } {
  const orden = [...new Set(dias)].sort((a, b) => a - b);
  let mejor = 0;
  let corrida = 0;
  for (let i = 0; i < orden.length; i++) {
    corrida = i > 0 && orden[i] === orden[i - 1] + 1 ? corrida + 1 : 1;
    mejor = Math.max(mejor, corrida);
  }
  const ultimo = orden[orden.length - 1];
  const actual = ultimo !== undefined && ultimo >= hoy - 1 ? corrida : 0;
  return { actual, mejor };
}

export function cifras(partidas: Partida[], hoy: number): Record<Juego, CifrasJuego> {
  const out = {} as Record<Juego, CifrasJuego>;
  for (const g of JUEGOS) {
    const mias = partidas.filter((p) => p.game === g);
    const acertadas = mias.filter((p) => p.solved);
    const r = rachas(
      acertadas.map((p) => p.day),
      hoy,
    );
    const puntos = mias.map((p) => p.score);
    out[g] = {
      jugadas: mias.length,
      aciertos: acertadas.length,
      racha: esDeIntentos(g) ? r.actual : 0,
      mejorRacha: esDeIntentos(g) ? r.mejor : 0,
      media: g === 'anyo' && puntos.length ? Math.round((puntos.reduce((a, b) => a + b, 0) / puntos.length) * 10) / 10 : null,
      mejor: (g === 'anyo' || g === 'nota') && puntos.length ? Math.max(...puntos) : null,
    };
  }
  return out;
}

export const INSIGNIAS = ['debut', 'semana', 'primera', 'ojo', 'reparto', 'cronista', 'anyo', 'nota'] as const;
export type Insignia = (typeof INSIGNIAS)[number];

/** Las insignias ganadas, en el orden de INSIGNIAS. Se calculan; no se guardan. */
export function insignias(partidas: Partida[]): Insignia[] {
  const aciertos = (g: Juego) => partidas.filter((p) => p.game === g && p.solved).length;
  const dias = partidas.filter((p) => p.game !== 'nota').map((p) => p.day);
  const tiene: Record<Insignia, boolean> = {
    debut: partidas.length > 0,
    semana: rachas(dias, Number.MAX_SAFE_INTEGER).mejor >= 7,
    primera: partidas.some((p) => (p.game === 'fotograma' || p.game === 'clasicos' || p.game === 'reparto') && p.solved && p.score === 1),
    ojo: aciertos('fotograma') + aciertos('clasicos') >= 10,
    reparto: aciertos('reparto') >= 10,
    cronista: aciertos('cronologia') >= 10,
    anyo: partidas.some((p) => p.game === 'anyo' && p.score === ANYO_SIZE * ANYO_MAX_POINTS),
    nota: partidas.some((p) => p.game === 'nota' && p.score >= 10),
  };
  return INSIGNIAS.filter((i) => tiene[i]);
}

/** Días que mira la clasificación: el de hoy y los seis anteriores. */
export const SEMANA = 7;

export interface FilaClasificacion {
  username: string;
  puntos: number;
  aciertos: number;
  intentos: number;
  yo: boolean;
}

/** Cada modalidad aporta como máximo 100 puntos diarios. */
export function puntosSemanales(game: string, solved: boolean, score: number): number {
  if (game === 'anyo') return Math.round(100 * score / (ANYO_SIZE * ANYO_MAX_POINTS));
  if (game === 'nota') return Math.min(100, 10 * score);
  if (!esDeIntentos(game) || !solved) return 0;
  return 100 - 10 * (score - 1);
}

export function clasificacion(
  filas: { userId: string; username: string; game: string; day: number; solved: boolean; score: number }[],
  yo: string,
  hoy: number,
): FilaClasificacion[] {
  const por = new Map<string, FilaClasificacion>();
  for (const f of filas) {
    if (!JUEGOS.includes(f.game as Juego) || f.day <= hoy - SEMANA || f.day > hoy) continue;
    const c = por.get(f.userId) ?? { username: f.username, puntos: 0, aciertos: 0, intentos: 0, yo: f.userId === yo };
    c.puntos += puntosSemanales(f.game, f.solved, f.score);
    if (esDeIntentos(f.game)) {
      if (f.solved) c.aciertos++;
      c.intentos += f.score;
    }
    por.set(f.userId, c);
  }
  return [...por.values()].sort((a, b) => b.puntos - a.puntos || b.aciertos - a.aciertos || a.intentos - b.intentos || a.username.localeCompare(b.username));
}

// ------------------------------------------------------------------ BD

export async function apuntaPartida(userId: string, p: Partida, executor: Pick<typeof db, 'insert'> = db): Promise<void> {
  await executor
    .insert(gameResults)
    .values({ userId, ...p })
    // Nota se juega muchas veces al día: se queda la mejor racha. En los demás
    // cuenta la primera partida del reto, como en el navegador.
    .onConflictDoUpdate({
      target: [gameResults.userId, gameResults.game, gameResults.day],
      set: { score: sql`greatest(${gameResults.score}, excluded.score)`, solved: sql`${gameResults.solved} or excluded.solved` },
      setWhere: eq(gameResults.game, 'nota'),
    });
}

export interface ResumenJuegos {
  cifras: Record<Juego, CifrasJuego>;
  insignias: Insignia[];
  clasificacion: FilaClasificacion[];
}

export async function resumenJuegos(userId: string, hoy: number): Promise<ResumenJuegos> {
  const mias = (await db
    .select({ game: gameResults.game, day: gameResults.day, solved: gameResults.solved, score: gameResults.score })
    .from(gameResults)
    .where(eq(gameResults.userId, userId))) as Partida[];
  // Yo y a quien sigo (con el seguimiento aceptado: los privados lo han permitido).
  const sigo = await db
    .select({ id: follows.followingId })
    .from(follows)
    .where(and(eq(follows.followerId, userId), eq(follows.status, 'accepted')));
  const ids = [userId, ...sigo.map((s) => s.id)];
  const semana = await db
    .select({ userId: gameResults.userId, username: profile.username, game: gameResults.game, day: gameResults.day, solved: gameResults.solved, score: gameResults.score })
    .from(gameResults)
    .innerJoin(profile, eq(profile.userId, gameResults.userId))
    .where(and(inArray(gameResults.userId, ids), gte(gameResults.day, hoy - SEMANA + 1), inArray(gameResults.game, [...JUEGOS])));
  return { cifras: cifras(mias, hoy), insignias: insignias(mias), clasificacion: clasificacion(semana, userId, hoy) };
}
