import { describe, expect, it } from 'vitest';
import { comprobarEstado } from '../src/lib/progreso-juegos';
import { anyoFilms, chronoFilms, repartoFilmId } from '../src/lib/gamepool';
import { todayNumber } from '../src/lib/games';

const day = todayNumber();
describe('partidas diarias', () => {
  it('conserva los intentos sin revelar la respuesta y comprueba el acierto', () => {
    const raw = { guesses: [null], solved: true, answer: { href: 'falso' } };
    expect(comprobarEstado('reparto', day, raw, 'es')).toMatchObject({ done: false, state: { guesses: [null], answer: undefined } });
    expect(comprobarEstado('reparto', day, { ...raw, winner: repartoFilmId({ day }) }, 'es')).toMatchObject({ solved: true, done: true, score: 2 });
    expect(() => comprobarEstado('reparto', day, { ...raw, winner: -1 }, 'es')).toThrow();
  });
  it('recalcula los puntos de Año y solo termina tras las cinco respuestas', () => {
    const answers = anyoFilms({ day }).map(f => ({ guess: f.year, points: 400 }));
    expect(comprobarEstado('anyo', day, { answers }, 'es')).toMatchObject({ done: true, score: 50 });
    expect(comprobarEstado('anyo', day, { answers: [null, ...answers.slice(1)] }, 'es')).toMatchObject({ done: false, score: 40 });
  });
  it('guarda reordenaciones y rechaza tarjetas repetidas', () => {
    const years = chronoFilms({ day }).map(f => f.year);
    const order = years.map((_, i) => i).sort((a,b) => years[a] - years[b]);
    expect(comprobarEstado('cronologia', day, { order, attempts: [] }, 'es')).toMatchObject({ state: { order }, done: false });
    expect(comprobarEstado('cronologia', day, { order, attempts: [order.map(() => true)] }, 'es')).toMatchObject({ done: true, score: 1 });
    expect(() => comprobarEstado('cronologia', day, { order: [0,0,1,2,3], attempts: [] }, 'es')).toThrow();
  });
});
