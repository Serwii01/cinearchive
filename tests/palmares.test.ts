import { describe, it, expect } from 'vitest';
import { archives, groupsFor, official, prizeLabel } from '../src/lib/palmares';
import { prizePaths, searchPrizes } from '../src/lib/goya';
import raw from '../src/data/palmares.txt?raw';

describe('Palmarés internacional',()=>{
  for (const f of ['oscars','cannes'] as const) {
    it(f+' mantiene ediciones, categorías, buscador y enlaces sincronizados',async()=>{
      const {editions,categories} = archives[f];
      expect(editions.map(e=>e.number)).toEqual(Array.from({length:f==='oscars'?98:79},(_,i)=>editions.length-i));
      const rows = raw.split('\n').filter(line=>line.split('\t')[1]===f);
      let count = 0;
      for(const date of editions) {
        expect(prizePaths).toContain(f+'/'+date.code);
        const groups = await groupsFor(f,date.code);
        expect(groups.map(g=>g.key).sort()).toEqual(categories.filter(c=>c.codes.includes(date.code)).map(c=>c.key).sort());
        for(const g of groups) {
          expect(prizePaths).toContain(f+'/category/'+g.key);
          expect(g.entries.length).toBeGreaterThan(0);
          expect(g.entries.every(e=>e.title || e.credit)).toBe(true);
          if(f==='cannes') expect(g.entries.every(e=>e.win===(g.section!=='selection'))).toBe(true);
          count+=g.entries.length;
        }
      }
      expect(count).toBe(rows.length);
      expect(count).toBe(f==='oscars'?12137:8457);
    },20000);
  }
  it('distingue las dos ceremonias de 1930 y los premios compartidos',async()=>{
    const dates = archives.oscars.editions.filter(e=>e.year===1930);
    expect(dates.map(d=>d.highlights[0].id)).toEqual([143,65203]);
    expect(official('oscars',dates[0],'best-picture')).toMatch(/1931$/);
    expect((await groupsFor('cannes','1946'))[0].entries).toHaveLength(11);
    expect((await groupsFor('cannes','1968')).every(g=>g.section==='selection')).toBe(true);
    expect((await groupsFor('cannes','2020')).some(g=>g.key==='palme-d-or')).toBe(false);
    expect(prizeLabel('cannes','palme-d-or','es','Grand Prix')).toBe('Grand Prix');
  });
  it('encuentra los tres certámenes en castellano y enlaza a cada grupo',async()=>{
    const hits = await searchPrizes('todo sobre mi madre');
    expect(new Set(hits.filter(e=>e.win).map(e=>e.festival))).toEqual(new Set(['oscars','cannes','goya']));
    expect(hits.some(e=>e.path==='oscars/2000#international-feature-film')).toBe(true);
    expect(hits.some(e=>e.path==='cannes/1999#selection-en-competition' && !e.win)).toBe(true);
  });
});
