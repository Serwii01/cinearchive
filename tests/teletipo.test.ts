import { describe, expect, it } from 'vitest';
import { MAX_TELETIPO, teletipo } from '../src/lib/teletipo';

// Jueves 17-12-2026 a mediodía: sale el artículo programado de cine negro.
const JUEVES = Date.UTC(2026, 11, 17, 12);
const TITULO_ES = 'Once películas de cine negro que nadie renovó, y por eso hoy son de todos';

describe('teletipo', () => {
  it('abre con el artículo del jueves, en el idioma de la página', () => {
    expect(teletipo('es', JUEVES)[0]).toBe(TITULO_ES);
    expect(teletipo('en', JUEVES)[0]).toBe('Eleven film noirs nobody renewed, which is why they belong to everyone today');
  });

  it('la víspera aún no lo anuncia', () => {
    expect(teletipo('es', Date.UTC(2026, 11, 16, 12))).not.toContain(TITULO_ES);
  });

  it('a la semana siguiente ya no es novedad', () => {
    expect(teletipo('es', Date.UTC(2026, 11, 24, 12))[0]).not.toBe(TITULO_ES);
  });

  it('va lleno, sin repetir y sin pasarse', () => {
    const t = teletipo('es', JUEVES);
    expect(t.length).toBe(MAX_TELETIPO);
    expect(new Set(t).size).toBe(t.length);
  });
});
