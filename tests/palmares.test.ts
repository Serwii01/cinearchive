import { describe, it, expect } from 'vitest';
import { archives, groupsFor, groupsWithCompetition, official, prizeLabel } from '../src/lib/palmares';
import { prizePaths, searchPrizes } from '../src/lib/goya';
import festivals from '../src/data/festivals.json';
import links from '../src/data/prize-films.json';
import winners from '../src/data/prize-winners.json';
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
  it('sincroniza los enlaces y los premios con todas las ediciones', async () => {
    const ids = new Set<number>();
    let offset = 0;
    for (const f of ['goya', ...Object.keys(festivals) as (keyof typeof festivals)[]] as const) {
      const expected = [];
      const dates = archives[f].editions.slice();
      if (f === 'goya') dates.reverse();
      for (const date of dates) for (const g of await groupsFor(f,date.code)) for (const e of g.entries) {
        const films = [e,...e.also??[]].flatMap(x=>x.id ? [x.id] : []);
        expected.push(films.length>1 ? films : films[0] ?? 0);
        if (e.win) films.forEach(id=>ids.add(id));
      }
      expect(f==='goya' ? links.goya : links.international.slice(offset,offset+expected.length)).toEqual(expected);
      if (f !== 'goya') offset += expected.length;
    }
    expect(offset).toBe(links.international.length);
    expect(new Set(winners)).toEqual(ids);
  },20000);
  it('recorre las 74 ediciones de San Sebastián y conserva los premios compartidos', async () => {
    const { editions } = archives.sansebastian;
    expect(editions.map(e => e.year)).toEqual(Array.from({ length: 74 }, (_, i) => 2026 - i));
    for (const date of editions) {
      expect(prizePaths).toContain('sansebastian/' + date.code);
      expect(official('sansebastian', date, '')).toContain('/' + date.year + '/');
      const groups = await groupsFor('sansebastian', date.code);
      expect(groups.length).toBeGreaterThan(0);
      expect(groups.every(g => g.entries.length && g.entries.every(e => e.win === (g.section !== 'selection') && e.title))).toBe(true);
    }
    const shared = (await groupsFor('sansebastian', '1965')).find(g => g.key === 'concha-de-oro');
    expect(shared?.entries.map(e => e.title)).toEqual(['Mirage', 'Zlatá reneta']);
    const hits = await searchPrizes('Tender Loving Care');
    expect(hits.filter(e => e.festival === 'sansebastian' && e.win)).toHaveLength(3);
    const competition = (await groupsFor('sansebastian', '2026')).find(g => g.key === 'selection-en-competition');
    const goldenShell = groupsWithCompetition('sansebastian', await groupsFor('sansebastian', '2026')).find(g => g.key === 'concha-de-oro');
    expect(goldenShell?.entries).toHaveLength(competition?.entries.length ?? 0);
    expect(goldenShell?.entries.filter(e => e.win).map(e => e.id)).toEqual([1370191]);
  });
  it('busca títulos en varios idiomas sin duplicar candidaturas', async () => {
    for (const [title,original] of [['Pecadores','Sinners'],['Cadena perpetua','The Shawshank Redemption'],
      ['Biziarteko Espetxea','The Shawshank Redemption'],['Tauró','Jaws']]) {
      const hits = (await searchPrizes(title)).filter(x=>x.festival==='oscars' && x.title===original);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits).toEqual((await searchPrizes(original)).filter(x=>x.festival==='oscars' && x.title===original));
    }
    expect(await searchPrizes('alias de prueba', new Map([[278,'alias-de-prueba']]))).toHaveLength(7);
  });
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
