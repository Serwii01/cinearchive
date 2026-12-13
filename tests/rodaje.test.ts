import { describe, it, expect } from 'vitest';
import { duracion, instanteBus, instanteClave } from '../src/lib/ui/rodaje';
import { LECCIONES } from '../src/lib/aprendizaje';
import { rodaje } from '../src/data/rodaje';

describe('El último autobús', () => {
  it('el instante clave permite observar una diferencia en todas las lecciones', () => {
    for (const id of LECCIONES) {
      const t = instanteClave[id];
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThanOrEqual(duracion);
      const a = instanteBus(id, 0, t);
      const b = instanteBus(id, 1, t);
      if (id === 'sound') expect(a.sonido).not.toBe(b.sonido);
      else if (id === 'lighting') expect(a.silueta).not.toBe(b.silueta);
      else if (id === 'script' || id === 'staging') expect(a.x).not.toBe(b.x);
      else expect(a.plano).not.toBe(b.plano);
    }
  });
  it('ofrece dos encargos y explica las dos decisiones por lección en los cinco idiomas', () => {
    expect(Object.keys(rodaje).sort()).toEqual(['ca', 'en', 'es', 'eu', 'gl']);
    for (const curso of Object.values(rodaje)) {
      for (const id of LECCIONES) {
        for (const clave of ['objetivo', 'accion', 'efecto'] as const) {
          const textos = curso[id].map((v) => v[clave].trim());
          expect(textos.every(Boolean)).toBe(true);
          expect(new Set(textos).size).toBe(2);
        }
      }
    }
  });

  it('cambia el encuadre y conserva el instante de la mirada', () => {
    expect(instanteBus('camera', 0, 1.8).plano).toBe('calle');
    expect(instanteBus('camera', 1, 1.8)).toMatchObject({ plano: 'rostro', ojos: 1 });
    expect(instanteBus('lighting', 0, 1.8).silueta).toBe(true);
    expect(instanteBus('lighting', 1, 1.8).silueta).toBe(false);
  });

  it('el autobús sale igual con los dos desenlaces y Rosa permanece', () => {
    const a = instanteBus('script', 0, duracion),
      b = instanteBus('script', 1, duracion);
    expect(a.salida).toBe(b.salida);
    expect(a.salida).toBeGreaterThan(320);
    expect(a).toMatchObject({ opacidad: 0, mostrarRosa: true });
    expect(b).toMatchObject({ opacidad: 1, mostrarRosa: true });
    expect(b.x - b.rosa).toBeLessThan(90);
  });

  it('permite cortar antes o después del gesto', () => {
    expect(instanteBus('edit', 0, 0.99)).toMatchObject({ plano: 'rostro', ojos: 0 });
    expect(instanteBus('edit', 0, 1).plano).toBe('calle');
    expect(instanteBus('edit', 1, 1.8)).toMatchObject({ plano: 'rostro', ojos: 1 });
    expect(instanteBus('edit', 1, 2).plano).toBe('calle');
  });

  it('la imagen corta en el segundo dos y el sonido en el uno o el tres', () => {
    expect(instanteBus('sound', 0, 1)).toMatchObject({ plano: 'calle', sonido: 'billete' });
    expect(instanteBus('sound', 1, 2)).toMatchObject({ plano: 'lector', sonido: 'calle' });
    expect(instanteBus('sound', 1, 3).sonido).toBe('billete');
  });

  it('las marcas de Ana ocultan o despejan la figura de Rosa', () => {
    const a = instanteBus('staging', 0, 3),
      b = instanteBus('staging', 1, 3);
    expect(a.x).toBe(a.rosa);
    expect(b.x - b.rosa).toBeGreaterThan(70);
    expect(a.rosa).toBe(b.rosa);
  });

  it('el montaje de ideas permite comparar semejanza y contraste', () => {
    const planos = (t: 0 | 1) => [0, 2].map((s) => instanteBus('meaning', t, s).plano);
    expect(planos(0)).toEqual(['fichar', 'lector']);
    expect(planos(1)).toEqual(['calle', 'asientos']);
    expect(instanteBus('meaning', 0, 1).tarjeta).toBe(instanteBus('meaning', 0, 3).tarjeta);
  });
});
