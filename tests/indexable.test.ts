import { describe, it, expect } from 'vitest';
import { filmIndexable, personIndexable, personaConPeso, curatedFilmIds, curatedPersonIds, isAdult, MIN_VOTOS, MAX_PUESTO } from '../src/lib/indexable';
import { pdFilms } from '../src/lib/pdfilms';
import { collections } from '../src/lib/collections';
import { localizePath } from '../src/i18n/ui';

const DESCONOCIDA = 999_999_901;

describe('qué películas se ofrecen a los buscadores', () => {
  it('las curadas siempre, aunque TMDB no las conozca', () => {
    const ids = curatedFilmIds();
    // Cine abierto y colecciones, por ejemplo.
    expect(ids.has(pdFilms.find((f) => f.tmdbId)!.tmdbId!)).toBe(true);
    expect(ids.has(collections[0].tmdbIds[0])).toBe(true);
    const curada = [...ids][0];
    expect(filmIndexable({ id: curada, vote_count: 0, overview: '' })).toBe(true);
  });

  it('admite premios de otras categorías con sinopsis, sin saltarse la exclusión de adultos', () => {
    for (const id of [1053600, 838240, 1045862]) {
      expect(filmIndexable({ id, overview: 'Sinopsis' })).toBe(true);
      expect(filmIndexable({ id, overview: '  ' })).toBe(false);
      expect(filmIndexable({ id, overview: 'Sinopsis', adult: true })).toBe(false);
    }
  });

  it('las demás, solo si son muy conocidas: votos y sinopsis', () => {
    expect(filmIndexable({ id: DESCONOCIDA, vote_count: MIN_VOTOS, overview: 'Algo pasa.' })).toBe(true);
    expect(filmIndexable({ id: DESCONOCIDA, vote_count: MIN_VOTOS - 1, overview: 'Algo pasa.' })).toBe(false);
    expect(filmIndexable({ id: DESCONOCIDA, vote_count: 5000, overview: '  ' })).toBe(false);
    expect(filmIndexable({ id: DESCONOCIDA })).toBe(false);
  });

  it('o si tienen algo que solo está aquí: reseñas o conversaciones del foro', () => {
    const poco = { id: DESCONOCIDA, vote_count: 3, overview: 'Algo pasa.' };
    expect(filmIndexable(poco)).toBe(false);
    expect(filmIndexable(poco, { resenas: 1 })).toBe(true);
    expect(filmIndexable(poco, { hilos: 1 })).toBe(true);
    // Sin sinopsis la ficha sigue siendo pobre, aunque tenga una reseña.
    expect(filmIndexable({ ...poco, overview: '' }, { resenas: 2 })).toBe(false);
  });

  it('las de adultos nunca, ni curadas', () => {
    const curada = [...curatedFilmIds()][0];
    expect(isAdult({ adult: true })).toBe(true);
    expect(isAdult({})).toBe(false);
    expect(filmIndexable({ id: curada, adult: true, vote_count: 9999, overview: 'x' })).toBe(false);
  });
});

describe('qué personas se ofrecen a los buscadores', () => {
  const bio = 'Nació en Madrid y dirigió cine.';
  it('con biografía y peso (dirige o encabeza algo que ofrecemos), en castellano e inglés', () => {
    expect(personIndexable({ id: DESCONOCIDA, biography: bio }, true, 'es')).toBe(true);
    expect(personIndexable({ id: DESCONOCIDA, biography: bio }, true, 'en')).toBe(true);
    expect(personIndexable({ id: DESCONOCIDA, biography: bio }, false, 'es')).toBe(false);
    expect(personIndexable({ id: DESCONOCIDA, biography: '' }, true, 'es')).toBe(false);
  });

  it('peso: dirigir o encabezar el reparto de una película conocida o curada', () => {
    const conocida = { id: DESCONOCIDA, vote_count: MIN_VOTOS };
    const curada = { id: [...curatedFilmIds()][0], vote_count: 0 };
    const nadie = { id: DESCONOCIDA, vote_count: 10 };
    expect(personaConPeso({ cast: [], crew: [{ ...conocida, job: 'Director' }] })).toBe(true);
    expect(personaConPeso({ cast: [], crew: [{ ...curada, job: 'Director' }] })).toBe(true);
    expect(personaConPeso({ cast: [], crew: [{ ...conocida, job: 'Sound' }] })).toBe(false);
    expect(personaConPeso({ cast: [{ ...conocida, order: MAX_PUESTO }], crew: [] })).toBe(true);
    expect(personaConPeso({ cast: [{ ...conocida, order: MAX_PUESTO + 1 }], crew: [] })).toBe(false);
    expect(personaConPeso({ cast: [{ ...nadie, order: 0 }], crew: [{ ...nadie, job: 'Director' }] })).toBe(false);
  });

  it('en gallego, euskera y catalán no: la biografía sería la misma', () => {
    for (const lang of ['gl', 'eu', 'ca'] as const) expect(personIndexable({ id: DESCONOCIDA, biography: bio }, true, lang)).toBe(false);
  });

  it('las Figuras siempre; los de cine para adultos nunca', () => {
    const figura = [...curatedPersonIds()][0];
    expect(personIndexable({ id: figura, biography: '' }, false, 'es')).toBe(true);
    expect(personIndexable({ id: figura, adult: true, biography: bio }, true, 'es')).toBe(false);
  });
});

describe('sitemap editorial', () => {
  it('la portada sale en cada idioma', () => {
    expect(localizePath('es', '')).toMatch(/^\/$|^$/);
    expect(localizePath('en', '')).toMatch(/^\/en\/?$/);
  });
});
