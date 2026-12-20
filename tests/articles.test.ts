import { describe, it, expect } from 'vitest';
import { articles, articleBySlug, renderParagraph, heading } from '../src/lib/articles';
import { languages, defaultLang, type Lang } from '../src/i18n/ui';

const LANGS = Object.keys(languages) as Lang[];

describe('artículos', () => {
  it('tienen slug único y fecha AAAA-MM-DD', () => {
    const slugs = articles.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const a of articles) expect(a.date, a.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('van del más reciente al más antiguo', () => {
    for (let i = 1; i < articles.length; i++) expect(articles[i - 1].date >= articles[i].date, articles[i].slug).toBe(true);
  });

  it('están escritos en los cinco idiomas, con la misma estructura', () => {
    for (const a of articles) {
      const ref = a.copy[defaultLang];
      for (const lang of LANGS) {
        const c = a.copy[lang];
        expect(c, `${a.slug}.${lang}`).toBeDefined();
        expect(c.body.length, `${a.slug}.${lang} párrafos`).toBe(ref.body.length);
        // Los subtítulos caen en las mismas posiciones en todos los idiomas.
        expect(c.body.map((p) => p.startsWith('## ')), `${a.slug}.${lang} subtítulos`).toEqual(ref.body.map((p) => p.startsWith('## ')));
        for (const s of [c.kicker, c.title, c.lead, ...c.body]) expect(s.trim().length, `${a.slug}.${lang}`).toBeGreaterThan(0);
      }
    }
  });

  it('citan fuentes con https', () => {
    for (const a of articles) {
      expect(a.sources.length, a.slug).toBeGreaterThan(0);
      for (const s of a.sources) expect(s.url.startsWith('https://'), s.url).toBe(true);
    }
  });

  it('se encuentran por slug', () => {
    const viejo = articles[articles.length - 1];
    expect(articleBySlug(viejo.slug)).toBe(viejo);
    expect(articleBySlug('nada')).toBeUndefined();
  });
});

describe('renderParagraph', () => {
  it('marca la negrita y escapa el resto', () => {
    expect(renderParagraph('se llevó **catorce** Emmy')).toBe('se llevó <strong>catorce</strong> Emmy');
    expect(renderParagraph('<script>x</script> **a**')).toBe('&lt;script&gt;x&lt;/script&gt; <strong>a</strong>');
  });
  it('enlaza las fichas locales y escapa los títulos sin aceptar enlaces externos', () => {
    const links = new Map([['A & B', '/gl/film/a-b-42'], ['Otra', '//otro.es/film/3']]);
    const html = renderParagraph('**A & B** y **Otra**', links);
    expect(html).toContain('href="/gl/film/a-b-42"');
    expect(html).toContain('<strong>A &amp; B</strong></a> y <strong>Otra</strong>');
  });

  it.each(['la-bola-negra-oscar', 'oscar-pelicula-internacional'])('enlaza la película de Almodóvar desde %s', (slug) => {
    const a = articleBySlug(slug)!;
    for (const lang of LANGS) {
      const title = lang === 'en' ? 'All About My Mother' : 'Todo sobre mi madre';
      expect(a.filmIds?.[title]).toBe(99);
      const links = new Map([[title, '/film/99']]);
      const html = a.copy[lang].body.map(p => renderParagraph(p, links)).join('');
      expect(html.match(/href="\/film\/99"/g)).toHaveLength(1);
    }
  });

  it('incluye una ficha por candidatura de los Goya en cada idioma', () => {
    const a = articles.find(a => a.slug === 'nominaciones-goya-2027')!;
    const links = new Map(Object.entries(a.filmIds!).map(([title, id]) => [title, `/film/${id}`] as const));
    for (const lang of LANGS) {
      const body = a.copy[lang].body;
      const start = body.findIndex(p => heading(p));
      for (let i = 0; i < 28; i++) {
        const pos = start + i * 6;
        expect(heading(body[pos])).toBeTruthy();
        for (const p of body.slice(pos + 1, pos + 6)) {
          expect(renderParagraph(p, links).match(/<a href=/g), p).toHaveLength(1);
        }
      }
    }
  });

  it('un asterisco suelto se queda como está', () => {
    expect(renderParagraph('2 * 3 ** sin cerrar')).toBe('2 * 3 ** sin cerrar');
  });
});

describe('heading', () => {
  it('reconoce «## »', () => {
    expect(heading('## La noche')).toBe('La noche');
    expect(heading('Texto normal')).toBeNull();
  });
});

describe('artículos programados', () => {
  it('no se ven antes de su fecha (hora de Madrid)', async () => {
    const { publishedArticles } = await import('../src/lib/articles');
    const a = articles[articles.length - 1];
    // 23:30 UTC del día anterior ya es su día en Madrid (UTC+1 o +2); 21:00 aún no.
    const [y, m, d] = a.date.split('-').map(Number);
    const vispera = Date.UTC(y, m - 1, d) - 3 * 3600_000;
    const yaEnMadrid = Date.UTC(y, m - 1, d) - 30 * 60_000;
    expect(publishedArticles(vispera).some((x) => x.slug === a.slug)).toBe(false);
    expect(publishedArticles(yaEnMadrid).some((x) => x.slug === a.slug)).toBe(true);
    expect(articleBySlug(a.slug, vispera)).toBeUndefined();
  });

  it('todos los de fecha futura salen algún día y nunca dos el mismo día', () => {
    const futuros = articles.filter((a) => a.date > '2026-11-28').map((a) => a.date);
    expect(new Set(futuros).size).toBe(futuros.length);
  });
});
