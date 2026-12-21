import { describe, it, expect } from 'vitest';
import { filterPlatforms, offers, watchNow, canWatchNow, NOW_TYPES } from '../src/lib/myplatforms';
import type { WatchProvider } from '../src/lib/tmdb';

const P = (id: number, name: string, type: WatchProvider['type']): WatchProvider => ({ id, name, logo: null, type });
const ES = {
  region: 'ES',
  link: null,
  providers: [P(8, 'Netflix', 'sub'), P(8, 'Netflix', 'ads'), P(2, 'Apple TV', 'rent'), P(2, 'Apple TV', 'buy'), P(300, 'Pluto TV', 'free')],
};

describe('mis plataformas', () => {
  it('distingue pago, otras plataformas y falta de datos', () => {
    expect(offers(ES, [2]).paid.map(p => p.type)).toEqual(['rent', 'buy']);
    expect(offers(ES, [2]).now).toEqual([]);
    expect(offers(ES, [8]).paid).toEqual([]);
    expect(offers(ES, [99]).other).toBe(true);
    expect(offers(undefined, [8]).other).toBe(false);
  });
  it('se ve ya con suscripción, gratis o anuncios; alquilar o comprar no cuenta', () => {
    expect(NOW_TYPES).toEqual(['sub', 'free', 'ads']);
    expect(watchNow(ES, []).map((p) => p.name)).toEqual(['Netflix', 'Pluto TV']);
  });

  it('con plataformas elegidas, solo las tuyas', () => {
    expect(watchNow(ES, [8]).map((p) => p.name)).toEqual(['Netflix']);
    expect(watchNow(ES, [2])).toEqual([]); // la tienes, pero solo para alquilar
    expect(watchNow(ES, [999])).toEqual([]);
  });

  it('por país, y sin datos no se puede', () => {
    expect(canWatchNow({ ES }, 'ES', [8])).toBe(true);
    expect(canWatchNow({ ES }, 'MX', [])).toBe(false);
    expect(canWatchNow(null, 'ES', [])).toBe(false);
    expect(watchNow(undefined, [])).toEqual([]);
  });
});

describe('filtro de pendientes', () => {
  const items = Array.from({length: 51}, (_, i) => ({tmdbId: i + 1}));
  const options = new Map([[1, offers(ES, [2])], [49, offers(ES, [8, 300])], [51, offers(ES, [8])]]);
  it('cuenta una vez cada película y filtra antes de paginar', () => {
    const all = filterPlatforms(items, options, 'now');
    expect(all.available).toBe(2);
    expect(all.matches).toEqual([items[48], items[50]]);
    expect(all.providers.get(8)?.count).toBe(2);
    expect(all.providers.has(2)).toBe(false);
    expect(filterPlatforms(items, options, '300').matches).toEqual([items[48]]);
  });
  it('distingue un filtro sin coincidencias de una plataforma que ya no existe', () => {
    const empty = filterPlatforms(items, new Map(), 'now');
    expect(empty.selected).toBe('now');
    expect(empty.matches).toEqual([]);
    expect(filterPlatforms(items, new Map(), null).matches).toHaveLength(51);
    for (const key of ['08','8.0','8e0','999']) {
      const result = filterPlatforms(items, options, key);
      expect(result.selected).toBeNull();
      expect(result.matches).toEqual(items);
    }
  });
  it('mantiene la lista completa sin filtro o con una plataforma desconocida', () => {
    for (const key of [null, '999', '']) expect(filterPlatforms(items, options, key).matches).toEqual(items);
  });
});
