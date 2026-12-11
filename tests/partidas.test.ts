import { describe, expect, it } from 'vitest';
import { cifras, clasificacion, insignias, partidaValida, rachas, type Partida } from '../src/lib/partidas';

const HOY = 100;
const p = (game: Partida['game'], day: number, solved: boolean, score: number): Partida => ({ game, day, solved, score });

describe('partidaValida', () => {
  it('solo el reto de hoy o el de ayer', () => {
    expect(partidaValida(p('fotograma', HOY, true, 2), HOY)).toBe(true);
    expect(partidaValida(p('fotograma', HOY - 1, true, 2), HOY)).toBe(true);
    expect(partidaValida(p('fotograma', HOY - 2, true, 2), HOY)).toBe(false);
    expect(partidaValida(p('fotograma', HOY + 1, true, 2), HOY)).toBe(false);
  });

  it('cifras posibles en cada juego', () => {
    expect(partidaValida(p('fotograma', HOY, true, 0), HOY)).toBe(false);
    expect(partidaValida(p('reparto', HOY, false, 6), HOY)).toBe(true);
    expect(partidaValida(p('reparto', HOY, false, 7), HOY)).toBe(false);
    expect(partidaValida(p('cronologia', HOY, true, 4), HOY)).toBe(false);
    expect(partidaValida(p('anyo', HOY, true, 50), HOY)).toBe(true);
    expect(partidaValida(p('anyo', HOY, true, 51), HOY)).toBe(false);
    expect(partidaValida(p('nota', HOY, true, 1001), HOY)).toBe(false);
    expect(partidaValida({ ...p('nota', HOY, true, 3), game: 'otro' as Partida['game'] }, HOY)).toBe(false);
  });
});

describe('rachas', () => {
  it('la actual solo cuenta si llega a hoy o a ayer', () => {
    expect(rachas([97, 98, 99], HOY)).toEqual({ actual: 3, mejor: 3 });
    expect(rachas([90, 91, 92, 93, 98], HOY)).toEqual({ actual: 0, mejor: 4 });
    expect(rachas([], HOY)).toEqual({ actual: 0, mejor: 0 });
  });
});

describe('cifras', () => {
  it('jugadas, aciertos, rachas y medias', () => {
    const c = cifras([p('fotograma', 99, true, 2), p('fotograma', 100, true, 1), p('fotograma', 97, false, 6), p('anyo', 100, true, 40), p('anyo', 99, true, 35), p('nota', 100, true, 7)], HOY);
    expect(c.fotograma).toMatchObject({ jugadas: 3, aciertos: 2, racha: 2, mejorRacha: 2 });
    expect(c.anyo).toMatchObject({ jugadas: 2, media: 37.5, mejor: 40 });
    expect(c.nota.mejor).toBe(7);
    expect(c.reparto.jugadas).toBe(0);
  });
});

describe('insignias', () => {
  it('se ganan con lo jugado', () => {
    expect(insignias([])).toEqual([]);
    const semana = Array.from({ length: 7 }, (_, i) => p('anyo', 50 + i, true, 10));
    expect(insignias(semana)).toEqual(['debut', 'semana']);
    expect(insignias([p('reparto', 1, true, 1), p('anyo', 2, true, 50), p('nota', 3, true, 12)])).toEqual(['debut', 'primera', 'anyo', 'nota']);
    const diez = Array.from({ length: 10 }, (_, i) => p('cronologia', i * 2, true, 2));
    expect(insignias(diez)).toContain('cronista');
  });
});

describe('clasificacion', () => {
  const f = (userId: string, game: string, day: number, solved: boolean, score: number) => ({ userId, username: userId, game, day, solved, score });
  it('aciertos de la semana; a igualdad, menos intentos; Año y Nota fuera', () => {
    const c = clasificacion(
      [f('ana', 'fotograma', 100, true, 3), f('ana', 'reparto', 99, true, 2), f('yo', 'fotograma', 100, true, 1), f('yo', 'reparto', 98, true, 1), f('luis', 'fotograma', 100, true, 1), f('luis', 'anyo', 100, true, 50), f('luis', 'reparto', 90, true, 1)],
      'yo',
      HOY,
    );
    expect(c.map((x) => x.username)).toEqual(['yo', 'ana', 'luis']);
    expect(c[0]).toMatchObject({ aciertos: 2, intentos: 2, yo: true });
    expect(c[2]).toMatchObject({ aciertos: 1, intentos: 1 });
  });
});
