import { describe, expect, it } from 'vitest';
import { mentionsOf } from '../src/lib/mentions';

describe('mentionsOf (dónde aparece una película dentro de la casa)', () => {
  it('pone primero el movimiento del atlas, con su entradilla y la ruta en el idioma', () => {
    // «El gabinete del doctor Caligari» (TMDB 234) es del expresionismo alemán.
    const es = mentionsOf(234, 'es');
    expect(es[0]).toMatchObject({ kind: 'movement', href: '/atlas/expresionismo-aleman', title: 'Expresionismo alemán' });
    expect(es[0].note).toMatch(/Decorados torcidos/);
    expect(mentionsOf(234, 'gl')[0].href).toBe('/gl/atlas/expresionismo-aleman');
  });

  it('una película que no sale en ningún sitio no tiene menciones', () => {
    expect(mentionsOf(-1, 'es')).toEqual([]);
  });
});
