import { describe, expect, it } from 'vitest';
import { listaDelDia, publicado } from '../src/lib/alta';

// Jueves 17-12-2026 a las 00:30 en Madrid es aún miércoles 23:30 en UTC.
const MIERCOLES = Date.UTC(2026, 11, 16, 12);
const JUEVES_0030_MADRID = Date.UTC(2026, 11, 16, 23, 30);

const items = [{ id: 'a' }, { id: 'b', alta: '2026-12-17' }, { id: 'c', alta: '2026-12-10' }];

describe('publicado', () => {
  it('sin alta, siempre; con alta, desde ese día', () => {
    expect(publicado({}, '2000-01-01')).toBe(true);
    expect(publicado({ alta: '2026-12-17' }, '2026-12-16')).toBe(false);
    expect(publicado({ alta: '2026-12-17' }, '2026-12-17')).toBe(true);
  });
});

describe('listaDelDia', () => {
  it('sin altas programadas devuelve la misma lista', () => {
    const sin: { id: string; alta?: string }[] = [{ id: 'x' }];
    expect(listaDelDia(sin)).toBe(sin);
  });

  it('cambia sola al llegar el día, con la hora de Madrid', () => {
    let ahora = MIERCOLES;
    const lista = listaDelDia(items, () => ahora);
    expect(lista.map((i) => i.id)).toEqual(['a', 'c']);
    expect(lista.length).toBe(2);
    expect(lista.find((i) => i.id === 'b')).toBeUndefined();
    ahora = JUEVES_0030_MADRID;
    expect(lista.length).toBe(3);
    expect([...lista].map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('se comporta como un array', () => {
    const lista = listaDelDia(items, () => JUEVES_0030_MADRID);
    expect(Array.isArray(lista)).toBe(true);
    expect(Object.keys(lista)).toEqual(['0', '1', '2']);
    expect(lista.slice().sort((a, b) => b.id.localeCompare(a.id))[0].id).toBe('c');
    expect(JSON.stringify(lista)).toContain('"b"');
    const ids: string[] = [];
    for (const i of lista) ids.push(i.id);
    expect(ids).toHaveLength(3);
  });
});
