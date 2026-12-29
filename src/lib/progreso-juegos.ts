import { z } from 'zod';
import { ANYO_MAX, ANYO_MIN, ANYO_SIZE, CHRONO_ATTEMPTS, CHRONO_SIZE, MAX_ATTEMPTS, checkOrder, yearPoints } from './games';
import { anyoFilms, chronoFilms, fotoAnswer, fotoCheck, repartoAnswer, repartoCheck } from './gamepool';
import type { Lang } from '../i18n/ui';
import type { Juego } from './partidas';

const id = z.union([z.number().int(), z.string().max(200)]);
const cine = z.object({
  guesses: z.array(z.object({ id, title: z.string().max(512), saga: z.boolean().optional() }).nullable()).max(MAX_ATTEMPTS),
  winner: id.optional(),
});
const crono = z.object({
  order: z.array(z.number().int().min(0).max(CHRONO_SIZE - 1)).length(CHRONO_SIZE)
    .refine(order => new Set(order).size === CHRONO_SIZE),
  attempts: z.array(z.array(z.boolean()).length(CHRONO_SIZE)).max(CHRONO_ATTEMPTS),
});
const anyo = z.object({
  answers: z.array(z.object({ guess: z.number().int().min(ANYO_MIN).max(ANYO_MAX) }).nullable()).length(ANYO_SIZE),
});

// No se aceptan enlaces, imágenes ni puntuaciones enviadas por el navegador.
export function comprobarEstado(game: Juego, day: number, raw: unknown, lang: Lang) {
  const ref = { day };
  if (game === 'nota') throw new Error('No hay reto diario');
  if (game === 'anyo') {
    const films = anyoFilms(ref);
    const answers = anyo.parse(raw).answers.map((a, i) => {
      if (!a) return null;
      const year = films[i].year;
      return { guess: a.guess, year, points: yearPoints(a.guess, year) };
    });
    const done = answers.every(Boolean);
    return { state: { answers }, done, solved: done, score: answers.reduce((n, a) => n + (a?.points ?? 0), 0) };
  }
  if (game === 'cronologia') {
    const { order, attempts } = crono.parse(raw);
    const years = chronoFilms(ref).map(f => f.year);
    const solved = !!attempts.length && attempts.at(-1)!.every(Boolean) && checkOrder(order.map(i => years[i])).every(Boolean);
    const done = solved || attempts.length === CHRONO_ATTEMPTS;
    return { state: { order, attempts, solved, done, ...(done ? { years } : {}) }, done, solved, score: attempts.length };
  }
  const { guesses, winner } = cine.parse(raw);
  const mode = game === 'clasicos' ? 'clasicos' : 'actual';
  const solved = winner !== undefined && (game === 'reparto' ? repartoCheck(ref, Number(winner)) : fotoCheck(mode, ref, winner));
  if (winner !== undefined && (!solved || guesses.length === MAX_ATTEMPTS)) throw new Error('Respuesta inválida');
  const done = solved || guesses.length === MAX_ATTEMPTS;
  const answer = done ? (game === 'reparto' ? repartoAnswer(ref, lang) : fotoAnswer(mode, ref, lang)) : undefined;
  return { state: { guesses, solved, done, answer }, done, solved, score: guesses.length + Number(solved) };
}
