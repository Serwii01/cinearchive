import { describe, it, expect } from 'vitest';
import { alertableProviders, compareSnapshot, newArrivals, wantsProvider } from '../src/lib/streamalerts';
import type { WatchAvailability, WatchProvider } from '../src/lib/tmdb';

const p = (id: number, type: WatchProvider['type'], name = `P${id}`): WatchProvider => ({ id, name, logo: null, type });
const av = (providers: WatchProvider[]): WatchAvailability => ({ region: 'ES', link: null, providers });

describe('alertableProviders', () => {
  it('solo suscripción, gratis y con anuncios, sin repetir plataforma', () => {
    const out = alertableProviders(av([p(8, 'sub', 'Netflix'), p(2, 'rent'), p(3, 'buy'), p(8, 'ads'), p(300, 'free'), p(9, 'ads')]));
    expect(out.map((x) => x.id)).toEqual([8, 300, 9]);
  });
  it('sin datos de la región, nada', () => {
    expect(alertableProviders(undefined)).toEqual([]);
  });
});

describe('newArrivals', () => {
  it('lo que no estaba en la foto anterior', () => {
    expect(newArrivals([8], [p(8, 'sub'), p(119, 'sub')]).map((x) => x.id)).toEqual([119]);
  });
  it('la primera vez que se mira no hay novedades', () => {
    expect(newArrivals(null, [p(8, 'sub')])).toEqual([]);
  });
  it('si se va de una plataforma no es un aviso', () => {
    expect(newArrivals([8, 119], [p(8, 'sub')])).toEqual([]);
  });
});

describe('wantsProvider', () => {
  it('sin plataformas elegidas avisa de todas', () => {
    expect(wantsProvider([], 8)).toBe(true);
  });
  it('con plataformas elegidas, solo de esas', () => {
    expect(wantsProvider([8, 337], 337)).toBe(true);
    expect(wantsProvider([8, 337], 119)).toBe(false);
  });
});

describe('compareSnapshot', () => {
  const pv = (id: number, type: WatchProvider['type'] = 'sub') => ({ id, name: `P${id}`, logo: null, type }) as WatchProvider;

  it('sin foto anterior no avisa de nada y guarda lo que hay', () => {
    const d = compareSnapshot(null, null, [pv(8)]);
    expect(d).toEqual({ arrivals: [], departures: [], providerIds: [8], pendingOut: [] });
  });

  it('una llegada avisa a la primera, con su tipo', () => {
    const d = compareSnapshot([8], [], [pv(8), pv(35, 'free')]);
    expect(d.arrivals.map((p) => [p.id, p.type])).toEqual([[35, 'free']]);
    expect(d.departures).toEqual([]);
  });

  it('la primera vez que falta una plataforma no avisa: la deja pendiente y en la foto', () => {
    const d = compareSnapshot([8, 337], [], [pv(8)]);
    expect(d.departures).toEqual([]);
    expect(d.pendingOut).toEqual([337]);
    expect([...d.providerIds].sort((a, b) => a - b)).toEqual([8, 337]);
  });

  it('si falta dos veces seguidas, se ha ido', () => {
    const d = compareSnapshot([8, 337], [337], [pv(8)]);
    expect(d.departures).toEqual([337]);
    expect(d.pendingOut).toEqual([]);
    expect(d.providerIds).toEqual([8]);
  });

  it('si vuelve antes de la segunda vez, ni salida ni llegada', () => {
    const d = compareSnapshot([8, 337], [337], [pv(8), pv(337)]);
    expect(d.departures).toEqual([]);
    expect(d.arrivals).toEqual([]);
    expect(d.pendingOut).toEqual([]);
  });
});
