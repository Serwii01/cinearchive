import { describe, it, expect } from 'vitest';
import { filmIndexable, personIndexable, curatedFilmIds, curatedPersonIds, isAdult, MIN_VOTOS, MIN_PELICULAS } from '../src/lib/indexable';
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

  it('las demás, solo si se conocen: votos y sinopsis', () => {
    expect(filmIndexable({ id: DESCONOCIDA, vote_count: MIN_VOTOS, overview: 'Algo pasa.' })).toBe(true);
    expect(filmIndexable({ id: DESCONOCIDA, vote_count: MIN_VOTOS - 1, overview: 'Algo pasa.' })).toBe(false);
    expect(filmIndexable({ id: DESCONOCIDA, vote_count: 5000, overview: '  ' })).toBe(false);
    expect(filmIndexable({ id: DESCONOCIDA })).toBe(false);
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
  it('con biografía y filmografía, en castellano e inglés', () => {
    expect(personIndexable({ id: DESCONOCIDA, biography: bio }, MIN_PELICULAS, 'es')).toBe(true);
    expect(personIndexable({ id: DESCONOCIDA, biography: bio }, MIN_PELICULAS, 'en')).toBe(true);
    expect(personIndexable({ id: DESCONOCIDA, biography: bio }, MIN_PELICULAS - 1, 'es')).toBe(false);
    expect(personIndexable({ id: DESCONOCIDA, biography: '' }, 80, 'es')).toBe(false);
  });

  it('en gallego, euskera y catalán no: la biografía sería la misma', () => {
    for (const lang of ['gl', 'eu', 'ca'] as const) expect(personIndexable({ id: DESCONOCIDA, biography: bio }, 50, lang)).toBe(false);
  });

  it('las Figuras siempre; los de cine para adultos nunca', () => {
    const figura = [...curatedPersonIds()][0];
    expect(personIndexable({ id: figura, biography: '' }, 0, 'es')).toBe(true);
    expect(personIndexable({ id: figura, adult: true, biography: bio }, 50, 'es')).toBe(false);
  });
});

describe('sitemap editorial', () => {
  it('la portada sale en cada idioma', () => {
    expect(localizePath('es', '')).toMatch(/^\/$|^$/);
    expect(localizePath('en', '')).toMatch(/^\/en\/?$/);
  });
});
