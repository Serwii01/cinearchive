import { describe, it, expect } from 'vitest';
import { offers, watchNow, canWatchNow, NOW_TYPES } from '../src/lib/myplatforms';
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
