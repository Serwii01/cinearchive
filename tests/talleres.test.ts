import { describe, it, expect } from 'vitest';
import { escena, inicial, mover, valido, indiceEn, duracion, compararCortes } from '../src/lib/ui/talleres';
describe('Talleres de cine', () => {
  it('distingue orden y ritmo incluso con la misma duración total', () => {
    const a = inicial('A'),
      b = inicial('B');
    expect(compararCortes(a, b)).toBe('orderEdit');
    expect(compararCortes(a, inicial('A'))).toBe('sameCut');
    a[0].segundos = 1;
    a[1].segundos = 3;
    expect(compararCortes(a, b)).toBe('mixedEdit');
    expect(compararCortes(a, inicial('A'))).toBe('rhythmEdit');
  });
  it('solo incluye las acciones escritas y conserva saltos internos', () => {
    expect(escena([' ', ' Ana mira.\nCorre. ', ' Llega.'])).toBe('Ana mira.\nCorre.\n\nLlega.');
    expect(escena(['', '', ' '])).toBe('');
  });
  it('mantiene cada duración al cambiar el orden sin alterar el original', () => {
    const a = inicial('A');
    a[0].segundos = 5;
    const b = mover(a, 0, 1);
    expect(b[1]).toEqual({ plano: 0, segundos: 5 });
    expect(a[0].plano).toBe(0);
    expect(duracion(b)).toBe(9);
    expect(mover(a, 0, -1)).toEqual(a);
    expect(inicial('B')).toEqual(inicial('A').reverse());
  });
  it('corta en el instante preciso y conserva el último fotograma al terminar', () => {
    const a = inicial('A');
    a[1].segundos = 4;
    expect([0, 1.99, 2, 5.99, 6, 8].map((s) => indiceEn(a, s))).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it('descarta borradores incompletos, repetidos o fuera de rango', () => {
    const a = inicial('A');
    expect(valido(a)).toBe(true);
    for (const x of [
      null,
      {},
      [],
      [null, ...a.slice(1)],
      [a[0], a[0], a[2]],
      ...[0, 7, 1.5, '3'].map((segundos) => [{ plano: 0, segundos }, ...a.slice(1)]),
    ])
      expect(valido(x)).toBe(false);
  });
});
