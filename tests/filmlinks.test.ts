import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';

import { filmGroups, filmsInGroup, indexFilms, type IndexFilm } from '../src/lib/filmindex';
import { db } from '../src/db/client';

vi.mock('../src/db/client', () => ({ db: { execute: vi.fn() } }));
const { canonicalFilmSlug, filmPathFor } = await import('../src/lib/filmlinks');

const titulos = new Map([[238, { es: 'El padrino', en: 'The Godfather', gl: 'O padriño', eu: 'Aitajauna', ca: 'El padrí' }]]);

describe('enlaces a fichas con su URL definitiva', () => {
  it('usa el título guardado del idioma de la página, no el que traiga la lista', () => {
    expect(canonicalFilmSlug(238, 'ca', titulos, 'El padrino')).toBe('el-padri-238');
    expect(filmPathFor(238, 'en', titulos, 'El padrino')).toBe('film/the-godfather-238');
  });

  it('sin título guardado, el que se tenga; sin ninguno, el id', () => {
    expect(canonicalFilmSlug(603, 'es', titulos, 'Matrix')).toBe('matrix-603');
    expect(canonicalFilmSlug(603, 'es', titulos)).toBe('603');
  });

  it('el selector de idioma lleva a la ruta de cada idioma que da la página', () => {
    expect(readFileSync('src/components/LanguageSwitcher.astro', 'utf8')).toContain('alternas?.[target] ?? seccion');
    expect(readFileSync('src/layouts/BaseLayout.astro', 'utf8')).toContain('Astro.locals.alternatePaths = alternatePaths');
  });

  it('las listas que enlazaban con otro título usan la URL definitiva', () => {
    for (const p of ['film/[slug]', 'person/[id]', 'estrenos', 'discover', 'films/index', 'timeline', 'awards/[...path]', 'index']) {
      const src = readFileSync(`src/pages/[...lang]/${p}.astro`, 'utf8');
      expect(src, p).toContain('savedTitles(');
    }
  });
});

const film = (tmdbId: number, es: string, en = es, year = '1999'): IndexFilm => ({
  tmdbId, year, fetchedAt: new Date(), titles: { es, en, gl: es, ca: es, eu: es },
});

describe('índice de películas', () => {
  const rows = [
    film(99, 'Todo sobre mi madre', 'All About My Mother'),
    film(238, 'El padrino', 'The Godfather'),
    film(2, '¿Ángel?'), film(3, '2001'), film(4, '東京'), film(5, 'Ñandú'), film(6, 'Z'),
  ];

  it('cada ficha aparece en un solo tramo de cada idioma', () => {
    for (const lang of ['es', 'en', 'gl', 'eu', 'ca'] as const) {
      const links = filmGroups.flatMap(group => filmsInGroup(rows, lang, group));
      expect(links).toHaveLength(rows.length);
      expect(new Set(links.map(f => f.slug)).size).toBe(rows.length);
    }
    expect(filmsInGroup(rows, 'es', 'a')[0].title).toBe('¿Ángel?');
    expect(filmsInGroup(rows, 'es', '0')).toHaveLength(2);
    expect(filmsInGroup(rows, 'es', 'm-o')[0].title).toBe('Ñandú');
  });

  it('ordena sin artículos y conserva el título completo en la URL de cada idioma', () => {
    expect(filmsInGroup(rows, 'es', 't')[0].slug).toBe('todo-sobre-mi-madre-99');
    expect(filmsInGroup(rows, 'en', 'a').map(f => f.slug)).toContain('all-about-my-mother-99');
    expect(filmsInGroup(rows, 'es', 'p-r')[0].slug).toBe('el-padrino-238');
    expect(filmsInGroup(rows, 'en', 'f-h')[0].slug).toBe('the-godfather-238');
    expect(filmsInGroup([film(1, 'L’Atalante')], 'ca', 'a')[0].title).toBe('L’Atalante');
  });

  it('el sitemap y el índice comparten la consulta y se recuperan de un fallo', async () => {
    const execute = vi.mocked(db.execute);
    execute.mockRejectedValueOnce(new Error('fallo temporal')).mockResolvedValueOnce({ rows } as never);
    await expect(indexFilms()).rejects.toThrow('fallo temporal');
    const [a, b] = await Promise.all([indexFilms(), indexFilms()]);
    expect(a).toBe(rows);
    expect(b).toBe(a);
    expect(await indexFilms()).toBe(a);
    expect(execute).toHaveBeenCalledTimes(2);
  });
});
