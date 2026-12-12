import { describe, it, expect } from 'vitest';
import { driftSeconds, reloj, cuentaAtras } from '../src/lib/cineclubsync';

describe('sincronía del cineclub', () => {
  it('el desfase es la distancia, vaya delante o detrás', () => {
    expect(driftSeconds(10, 13)).toBe(3);
    expect(driftSeconds(13, 10)).toBe(3);
  });
});

describe('reloj', () => {
  it('minutos y segundos, y las horas solo cuando las hay', () => {
    expect(reloj(0)).toBe('0:00');
    expect(reloj(307)).toBe('5:07');
    expect(reloj(3907)).toBe('1:05:07');
  });
});

describe('cuenta atrás', () => {
  it('con menos de un día, como un reloj', () => {
    expect(cuentaAtras(3907, 'es')).toBe('1:05:07');
  });

  it('con más de un día, los días aparte en vez de «149:01:31»', () => {
    const s = 6 * 86400 + 5 * 3600 + 60 + 31; // 149:01:31
    expect(cuentaAtras(s, 'es')).toBe('6 días 05:01:31');
    expect(cuentaAtras(s, 'en')).toBe('6 days 05:01:31');
    expect(cuentaAtras(86400, 'es')).toBe('1 día 00:00:00');
  });

  it('el nombre de los días sale en cada idioma de la web', () => {
    const s = 2 * 86400;
    for (const lang of ['gl', 'eu', 'ca']) {
      const txt = cuentaAtras(s, lang);
      expect(txt, lang).toMatch(/2/);
      expect(txt, lang).toMatch(/00:00:00$/);
      expect(txt, lang).not.toMatch(/^48:/);
    }
  });
});
