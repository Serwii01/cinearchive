import { describe, expect, it } from 'vitest';
import { edition, keys, years, categoryYears, prizePaths, decades, source, searchPrizes } from '../src/lib/goya';
import { ui } from '../src/i18n/ui';
import index from '../src/data/goya-search.json';

describe('Histórico de los Goya', () => {
  it('mantiene cada categoría con sus candidaturas y los ganadores de cada edición', async () => {
    const all = await Promise.all(years.map(edition));
    expect(years).toEqual(Array.from({length:41},(_,i)=>2027-i));
    for (const {year,groups} of all) {
      expect(groups.map(g=>g.key).sort()).toEqual(keys.filter(k=>categoryYears(k).includes(year)).sort());
      for (const g of groups) {
        expect(g.entries.length).toBeGreaterThan(0);
        for (const e of g.entries) if (e.title) expect(e.id).toBeGreaterThan(0);
        expect(g.entries.every(e=>e.credit && (e.title || ['honor','internacional'].includes(g.key)))).toBe(true);
        expect(g.entries.some(e=>e.win)).toBe(year<2027);
        expect(g.entries.map(({title,credit,win})=>({year,key:g.key,title,credit,win})))
          .toEqual(index.filter(x=>x.year===year && x.key===g.key));
      }
    }
    expect(index.filter(e=>e.title)).toHaveLength(4190);
    expect(index.filter(e=>e.year===2027)).toHaveLength(140);
    expect(index.filter(e=>e.key==='honor')).toHaveLength(40);
    expect(index.filter(e=>e.key==='internacional')).toHaveLength(5);
    expect(source(1987,'honor')).toContain('page/4/');
  });
  it('conserva los premios compartidos y las denominaciones históricas en cinco idiomas', () => {
    expect(index.filter(e=>e.win && e.year===2025 && e.key==='mejor-pelicula').map(e=>e.title)).toEqual(['El 47','La infiltrada']);
    expect(index.filter(e=>e.win && e.year===1991 && e.key==='mejor-cortometraje')).toHaveLength(2);
    expect(new Set(prizePaths).size).toBe(prizePaths.length);
    for(const k of keys) for(const lang of Object.values(ui)) expect(lang[`prize.${k}`]).toBeTruthy();
    expect(decades(years)).toEqual([2020,2010,2000,1990,1980]);
  });
  it('distingue las películas homónimas y las 1.740 fichas del histórico', async () => {
    const all = await Promise.all(years.map(edition));
    const films = all.flatMap(y => y.groups.flatMap(g => g.entries.filter(e => e.id)));
    expect(new Set(films.map(e=>e.id)).size).toBe(1740);
    for (const [title,id] of Object.entries({ 'La soledad':39489, Marco:1195100, Nana:189436, David:1227325 })) {
      expect(films.find(e=>e.title===title)?.id).toBe(id);
    }
  });

  it('encuentra títulos y personas sin tildes y conserva enlaces precisos', async () => {
    expect((await searchPrizes('todo sobre mi madre')).filter(e=>e.win && e.festival==='goya')).toHaveLength(7);
    expect((await searchPrizes('Alauda Ruiz de Azua')).some(e=>e.path==='goya/2026#mejor-direccion')).toBe(true);
    expect((await searchPrizes('Forrest Gump'))[0].year).toBe(1995);
  });
});
