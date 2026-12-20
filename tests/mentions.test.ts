import { describe, expect, it } from 'vitest';
import { mentionsOf } from '../src/lib/mentions';
import { articleFilmIds, articles, articlesByFilm } from '../src/lib/articles';
import { curatedFilmIds } from '../src/lib/indexable';
import { languages, localizePath, type Lang } from '../src/i18n/ui';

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

  it('devuelve los dos artículos sobre los Óscar una vez por ficha e idioma', () => {
    for (const lang of Object.keys(languages) as Lang[]) {
      const links = mentionsOf(99, lang).map(m => m.href);
      for (const slug of ['oscar-pelicula-internacional', 'la-bola-negra-oscar']) {
        expect(links.filter(href => href === localizePath(lang, 'articles/' + slug))).toHaveLength(1);
      }
    }
  });

  it('incluye todas las películas de los Goya sin repetir el artículo por candidatura', () => {
    const goya = articles.find(a => a.slug === 'nominaciones-goya-2027')!;
    const ids = new Set(Object.values(goya.filmIds!));
    expect(ids.size).toBe(62);
    for (const id of ids) {
      expect(curatedFilmIds().has(id)).toBe(true);
      expect(mentionsOf(id, 'es').filter(m => m.href === '/articles/' + goya.slug)).toHaveLength(1);
    }
  });

  it('incorpora el artículo al cambiar de día en Madrid y nunca antes', () => {
    const goya = articles.find(a => a.slug === 'nominaciones-goya-2027')!;
    const id = Object.values(goya.filmIds!)[0];
    const estreno = Date.parse(goya.date + 'T00:00:00+01:00');
    expect(articlesByFilm(estreno - 1).get(id) ?? []).not.toContain(goya);
    expect(articlesByFilm(estreno).get(id)).toContain(goya);
  });

  it('no atribuye portadas ni carteles de series a películas con el mismo número', () => {
    const emmy = articles.find(a => a.slug === 'emmy-2026')!;
    const tv = { ...emmy, related: [], filmIds: {}, cover: { kind: 'tv' as const, tmdbId: 99 } };
    expect(tv.gallery?.kind).toBe('tv');
    expect(articleFilmIds(tv).size).toBe(0);
    expect(articleFilmIds({ ...tv, related: [99] })).toEqual(new Set([99]));
  });
});
