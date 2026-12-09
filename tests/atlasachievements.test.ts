import { describe, expect, it } from 'vitest';
import { achievements, CONTINENTS } from '../src/lib/atlasmath';
import world from '../src/data/worldcountries.json';

const mapa = Object.fromEntries(world.countries.filter((c) => c.iso).map((c) => [c.iso, (c as { k?: string }).k ?? '']));

describe('logros de «tu mapa»', () => {
  it('sin nada visto: cero países, primera meta en 10 y ningún continente', () => {
    const a = achievements({}, mapa);
    expect(a.seen).toBe(0);
    expect(a.total).toBe(Object.keys(mapa).length);
    expect(a.next).toEqual({ goal: 10, left: 10 });
    expect(a.allContinents).toBe(false);
    expect(a.continents.map((c) => c.k)).toEqual([...CONTINENTS]);
  });

  it('solo cuenta países del mapa con alguna película', () => {
    const a = achievements({ ES: 3, FR: 1, SU: 9, IT: 0 }, mapa);
    expect(a.seen).toBe(2);
    expect(a.continents.find((c) => c.k === 'EU')!.seen).toBe(2);
  });

  it('la meta siguiente salta al pasar la anterior, y los seis continentes se cumplen', () => {
    const vistos = Object.fromEntries(['ES', 'FR', 'IT', 'DE', 'JP', 'KR', 'IR', 'NG', 'SN', 'US', 'MX', 'AR', 'BR', 'AU'].map((i) => [i, 1]));
    const a = achievements(vistos, mapa);
    expect(a.seen).toBe(14);
    expect(a.goals.filter((g) => g.done).map((g) => g.n)).toEqual([10]);
    expect(a.next).toEqual({ goal: 25, left: 11 });
    expect(a.allContinents).toBe(true);
  });

  it('todos los países del mapa tienen continente salvo los mares', () => {
    const sin = Object.entries(mapa).filter(([, k]) => !k).map(([iso]) => iso);
    expect(sin).toEqual(['TF']);
  });
});
