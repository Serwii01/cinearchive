import { describe, expect, it } from 'vitest';
import { formatUsd, parseUsd } from '../src/lib/format';

describe('parseUsd (taquilla de OMDb)', () => {
  it('convierte la cifra con comas en número', () => {
    expect(parseUsd('$60,481,243')).toBe(60481243);
    expect(parseUsd('$950')).toBe(950);
  });

  it('devuelve null si no es una cifra limpia', () => {
    expect(parseUsd('N/A')).toBeNull();
    expect(parseUsd(undefined)).toBeNull();
    expect(parseUsd('$0')).toBeNull();
    expect(parseUsd('60 millones')).toBeNull();
  });

  it('con formatUsd sale en el formato del idioma', () => {
    const es = formatUsd(parseUsd('$60,481,243'), 'es-ES');
    expect(es).toContain('60.481.243');
  });
});
