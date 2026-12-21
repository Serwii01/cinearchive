// Regenera los índices sin red al añadir o corregir una edición en international/.
// Óscar: https://www.kaggle.com/datasets/unanimad/the-oscar-award (full_data.csv,
// CanonicalCategory, Ceremony, FilmId y créditos). Contraste en awardsdatabase.oscars.org.
// Cannes: https://www.festival-cannes.com/retrospective/{año}/{palmares,selection}/
// La selección se mantiene separada de los premios. Conservar empates y créditos múltiples.
// Los id y carteles son de TMDB. Ante una coincidencia dudosa, guardar external o solo título.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const data = new URL('../src/data/',import.meta.url);
const read = file=>JSON.parse(readFileSync(new URL(file,data),'utf8'));
const write = (file,s)=>writeFileSync(new URL(file,data),s);
const norm = s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const awards = read('awards.json').awards;
const spanish = new Map();
for(const file of readdirSync(new URL('goya/',data))) {
  for(const g of read('goya/'+file).groups) for(const e of g.entries) if(e.id) spanish.set(e.id,e.title);
}
const meta = {}, lines = [];
const sections = ['main','cast','craft','music','shorts','special','science','selection'];
for(const [festival,top] of [['oscars','best-picture'],['cannes','palme-d-or']]) {
  const prior = awards.find(a=>a.key===(festival==='oscars'?'oscar':festival));
  const winners = new Map(prior.winners.filter(w=>w.tmdbId).map(w=>[w.tmdbId,w]));
  const categories = new Map(), editions = [];
  const dir = 'international/'+festival+'/';
  const files = readdirSync(new URL(dir,data)).filter(f=>f.endsWith('.json'));
  const all = files.map(file=>({...read(dir+file),code:file.slice(0,-5)})).sort((a,b)=>b.number-a.number);
  for(const {year,number,code,groups} of all) {
    const highlights = [];
    for(const {key,name,section,entries} of groups) {
      if(!categories.has(key)) categories.set(key,{key,name,section,codes:[]});
      categories.get(key).codes.push(code);
      for(const e of entries) {
        const w = winners.get(e.id);
        if(key===top && e.win) highlights.push({title:e.title,id:e.id??null,credit:w?.director??e.credit,titles:w?.titles??null});
        const title = [e.title,...(e.also??[]).map(m=>m.title)].join(' / ');
        const search = norm([year,title,e.credit,e.es,spanish.get(e.id),w?.director,...Object.values(w?.titles??{})].join(' '));
        lines.push([search,festival,code,year,key,title,e.credit,Number(e.win)].map(x=>String(x).replace(/[\r\n\t]/g,' ')).join('\t'));
      }
    }
    editions.push({code,year,number,highlights});
  }
  const rank = c=>c.key===top?-1:sections.indexOf(c.section);
  meta[festival]={editions,categories:[...categories.values()].sort((a,b)=>rank(a)-rank(b))};
}
write('festivals.json',JSON.stringify(meta)+'\n');
write('palmares.txt',lines.join('\n'));
