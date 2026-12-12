import { describe, expect, it } from 'vitest';
import { diasAntes, entrada, escaparate, esNovedad, novedades } from '../src/lib/novedades';

const JUEVES = '2026-12-17';

describe('entrada', () => {
  it('el alta manda sobre added; sin ninguna, vacío', () => {
    expect(entrada({ alta: '2026-12-17', added: '2026-01-01' })).toBe('2026-12-17');
    expect(entrada({ added: '2026-01-01' })).toBe('2026-01-01');
    expect(entrada({})).toBe('');
  });
});

describe('diasAntes', () => {
  it('cruza meses y años', () => {
    expect(diasAntes('2027-01-03', 7)).toBe('2026-12-27');
    expect(diasAntes('2027-03-01', 1)).toBe('2027-02-28');
  });
  it('no se descuadra con el cambio de hora', () => {
    expect(diasAntes('2027-03-30', 7)).toBe('2027-03-23');
  });
});

describe('esNovedad', () => {
  it('es novedad desde su jueves hasta el miércoles siguiente', () => {
    const x = { alta: JUEVES };
    expect(esNovedad(x, '2026-12-16')).toBe(false); // aún no ha salido
    expect(esNovedad(x, JUEVES)).toBe(true);
    expect(esNovedad(x, '2026-12-23')).toBe(true);
    expect(esNovedad(x, '2026-12-24')).toBe(false); // la releva la tanda nueva
  });
  it('lo que no tiene fecha nunca es novedad', () => {
    expect(esNovedad({}, JUEVES)).toBe(false);
  });
});

describe('novedades y escaparate', () => {
  const viejas: Array<{ id: string; alta?: string }> = [{ id: 'v1' }, { id: 'v2' }, { id: 'v3' }];
  const lista = [
    ...viejas,
    { id: 'pasada', alta: '2026-12-10' },
    { id: 'n1', alta: JUEVES },
    { id: 'n2', alta: JUEVES },
    { id: 'futura', alta: '2026-12-24' },
  ];

  it('la más reciente primero y, a igual día, en el orden de la lista', () => {
    expect(novedades(lista, '2026-12-20').map((x) => x.id)).toEqual(['n1', 'n2']);
    expect(novedades(lista, '2026-12-12').map((x) => x.id)).toEqual(['pasada']);
  });

  it('las novedades van delante y el relleno completa sin repetir', () => {
    const relleno = [lista[4], ...viejas];
    expect(escaparate(lista, relleno, 4, JUEVES).map((x) => x.id)).toEqual(['n1', 'n2', 'v1', 'v2']);
  });

  it('sin novedades, el escaparate de siempre', () => {
    expect(escaparate(lista, viejas, 2, '2027-06-01').map((x) => x.id)).toEqual(['v1', 'v2']);
  });

  it('no se pasa de n aunque haya muchas novedades', () => {
    expect(escaparate(lista, viejas, 1, JUEVES)).toHaveLength(1);
  });
});
