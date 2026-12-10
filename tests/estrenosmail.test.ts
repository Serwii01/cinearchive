import { describe, it, expect } from 'vitest';
import { enMadrid, numeroQueToca, proximoNumero, partesDelCorreo, fechaLarga, MAX_PELICULAS } from '../src/lib/estrenosmail';
import type { ReleaseFilm } from '../src/lib/releases';

describe('cuándo toca el correo de estrenos', () => {
  it('lee la hora de Madrid, también con el cambio de hora', () => {
    // 13-12-2026 es domingo; en invierno Madrid va a UTC+1.
    expect(enMadrid(new Date('2026-12-13T17:00:00Z'))).toEqual({ fecha: '2026-12-13', dow: 0, hora: 18 });
    // 14-6-2026 es domingo; en verano, UTC+2.
    expect(enMadrid(new Date('2026-06-14T16:30:00Z'))).toEqual({ fecha: '2026-06-14', dow: 0, hora: 18 });
  });

  it('el domingo desde las 18:00 de Madrid, con los estrenos del viernes siguiente', () => {
    expect(numeroQueToca(new Date('2026-12-13T17:05:00Z'))).toEqual({ id: 'estrenos-2026-12-18', hoy: '2026-12-13', viernes: '2026-12-18' });
  });

  it('ni antes de las 18:00, ni desde las 23:00, ni otro día', () => {
    expect(numeroQueToca(new Date('2026-12-13T16:59:00Z'))).toBeNull(); // 17:59 en Madrid
    expect(numeroQueToca(new Date('2026-12-13T22:00:00Z'))).toBeNull(); // 23:00
    expect(numeroQueToca(new Date('2026-12-12T17:30:00Z'))).toBeNull(); // sábado
  });
});

describe('el próximo número (vista previa y prueba de /admin)', () => {
  it('entre semana, el del domingo que viene', () => {
    // 10-12-2026 es jueves.
    expect(proximoNumero(new Date('2026-12-10T10:00:00Z'))).toEqual({ id: 'estrenos-2026-12-18', hoy: '2026-12-13', viernes: '2026-12-18' });
  });

  it('el domingo, el de ese día hasta las 23:00; después, el del domingo siguiente', () => {
    expect(proximoNumero(new Date('2026-12-13T09:00:00Z'))!.hoy).toBe('2026-12-13');
    expect(proximoNumero(new Date('2026-12-13T21:59:00Z'))!.hoy).toBe('2026-12-13'); // 22:59
    expect(proximoNumero(new Date('2026-12-13T22:00:00Z'))).toEqual({ id: 'estrenos-2026-12-25', hoy: '2026-12-20', viernes: '2026-12-25' });
  });

  it('coincide con el que se envía de verdad', () => {
    const t = new Date('2026-12-13T17:30:00Z');
    expect(proximoNumero(t)).toEqual(numeroQueToca(t));
  });
});

describe('el correo de estrenos', () => {
  const film = (id: number, date = '2026-12-18'): ReleaseFilm => ({ id, title: `Película ${id}`, date, poster: '/p.jpg', posterSrcset: null, genreIds: [18, 35] });

  it('una línea por película con su enlace y, al final, la página de estrenos', () => {
    const p = partesDelCorreo([film(1), film(2, '2026-12-17')], '2026-12-18', 'es', 'https://cinearchive.es');
    expect(p.subject).toBe('Los 2 estrenos de cine de esta semana');
    expect(p.intro).toContain('viernes, 18 de diciembre');
    expect(p.items[0].url).toBe('https://cinearchive.es/film/pelicula-1-1');
    expect(p.items[0].text).toBe('Drama, Comedia');
    // La que no se estrena el viernes lleva su día.
    expect(p.items[1].text).toContain('jueves, 17 de diciembre');
    expect(p.items.at(-1)!.url).toBe('https://cinearchive.es/estrenos');
  });

  it('en otro idioma, enlaces con su prefijo', () => {
    const p = partesDelCorreo([film(1)], '2026-12-18', 'en', 'https://cinearchive.es');
    expect(p.subject).toBe('This week’s film release');
    expect(p.items[0].url).toBe('https://cinearchive.es/en/film/pelicula-1-1');
  });

  it('como mucho doce películas (más la cartelera completa)', () => {
    const muchas = Array.from({ length: 30 }, (_, i) => film(i + 1));
    expect(partesDelCorreo(muchas, '2026-12-18', 'es', 'https://cinearchive.es').items).toHaveLength(MAX_PELICULAS + 1);
  });

  it('fecha larga en catalán', () => {
    expect(fechaLarga('2026-12-18', 'ca')).toContain('18');
  });
});
