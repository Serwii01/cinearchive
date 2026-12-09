import { describe, it, expect } from 'vitest';
import { indexNowKey, indexNowBody, articleUrls, threadUrl, articlesJustOut } from '../src/lib/indexnow';
import { articles } from '../src/data/articles';

describe('IndexNow', () => {
  it('usa INDEXNOW_KEY si es válida y, si no, un hash estable del secreto', () => {
    expect(indexNowKey({ INDEXNOW_KEY: 'abcdef123456' })).toBe('abcdef123456');
    const a = indexNowKey({ BETTER_AUTH_SECRET: 'secreto' });
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(indexNowKey({ BETTER_AUTH_SECRET: 'secreto' })).toBe(a);
    expect(a).not.toContain('secreto');
    expect(indexNowKey({ INDEXNOW_KEY: 'no vale!' , BETTER_AUTH_SECRET: 'x' })).toMatch(/^[0-9a-f]{32}$/);
    expect(indexNowKey({})).toBeNull();
  });

  it('solo manda URLs de nuestro dominio, sin repetir, con la ubicación de la clave', () => {
    const b = indexNowBody('https://cinearchive.es', 'k123', [
      'https://cinearchive.es/foro/1-hola',
      'https://cinearchive.es/foro/1-hola',
      'https://otra.com/x',
      'no es url',
    ]);
    expect(b).toEqual({
      host: 'cinearchive.es',
      key: 'k123',
      keyLocation: 'https://cinearchive.es/indexnow-key.txt',
      urlList: ['https://cinearchive.es/foro/1-hola'],
    });
    expect(indexNowBody('https://cinearchive.es', 'k', ['https://otra.com/'])).toBeNull();
  });

  it('un artículo va en los cinco idiomas y un hilo solo en castellano', () => {
    const u = articleUrls('https://cinearchive.es', 'rocky-50-anos');
    expect(u).toHaveLength(5);
    expect(u).toContain('https://cinearchive.es/articles/rocky-50-anos');
    expect(u).toContain('https://cinearchive.es/en/articles/rocky-50-anos');
    expect(threadUrl('https://cinearchive.es', 7, '¿Keaton o Chaplin?')).toMatch(/^https:\/\/cinearchive\.es\/foro\/7-/);
  });

  it('los artículos recién salidos son los de hoy y ayer', () => {
    const a = articles[0];
    const t = Date.parse(`${a.date}T12:00:00Z`);
    expect(articlesJustOut(t)).toContain(a.slug);
    expect(articlesJustOut(t + 86_400_000)).toContain(a.slug);
    expect(articlesJustOut(t + 3 * 86_400_000)).not.toContain(a.slug);
  });
});
