// Regenera los índices sin red al añadir o corregir una edición en international/.
// Óscar: https://www.kaggle.com/datasets/unanimad/the-oscar-award (full_data.csv,
// CanonicalCategory, Ceremony, FilmId y créditos). Contraste en awardsdatabase.oscars.org.
// Cannes: https://www.festival-cannes.com/retrospective/{año}/{palmares,selection}/
// San Sebastián: https://sansebastianfestival.com/archivo/2/es (premios por edición).
// La selección se mantiene separada de los premios. Conservar empates y créditos múltiples.
// Los id y carteles son de TMDB. Ante una coincidencia dudosa, guardar external o solo título.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const data = new URL('../src/data/',import.meta.url);
const read = file=>JSON.parse(readFileSync(new URL(file,data),'utf8'));
const write = (file,s)=>writeFileSync(new URL(file,data),s);
const norm = s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const awards = read('awards.json').awards;
// Regenerar también después de build-goya.mjs. Los identificadores siguen
// el orden de cada índice para evitar cargar todas las ediciones en el VPS.
const goya = [], international = [], winners = new Map(), ids = new Set();
function link(entry, year, rows) {
  const films = [entry, ...entry.also ?? []].map(m=>m.id).filter(id=>Number.isInteger(id) && id>0);
  rows.push(films.length>1 ? films : films[0] ?? 0);
  for (const id of films) {
    ids.add(id);
    if (entry.win) winners.set(id,Math.max(year,winners.get(id)??0));
  }
}
const spanish = new Map();
for(const file of readdirSync(new URL('goya/',data)).sort()) {
  const {year,groups} = read('goya/'+file);
  for(const g of groups) for(const e of g.entries) {
    link(e,year,goya);
    if(e.id) spanish.set(e.id,e.title);
  }
}
const meta = {}, lines = [];
const sections = ['main','cast','craft','music','shorts','special','science','selection'];
for(const [festival,top] of [['oscars','best-picture'],['cannes','palme-d-or'],['sansebastian','concha-de-oro']]) {
  const prior = awards.find(a=>a.key===(festival==='oscars'?'oscar':festival));
  const winners = new Map((prior?.winners ?? []).filter(w=>w.tmdbId).map(w=>[w.tmdbId,w]));
  const categories = new Map(), editions = [];
  const dir = 'international/'+festival+'/';
  const files = readdirSync(new URL(dir,data)).filter(f=>f.endsWith('.json'));
  const all = files.map(file=>({...read(dir+file),code:file.slice(0,-5)})).sort((a,b)=>b.number-a.number);
  for(const {year,number,code,groups,source} of all) {
    const highlights = [];
    for(const {key,name,section,entries} of groups) {
      if(!categories.has(key)) categories.set(key,{key,name,section,codes:[]});
      categories.get(key).codes.push(code);
      for(const e of entries) {
        link(e,year,international);
        const w = winners.get(e.id);
        if(key===top && e.win) highlights.push({title:e.title,id:e.id??null,credit:w?.director??e.credit,external:e.external,titles:w?.titles??null});
        const title = [e.title,...(e.also??[]).map(m=>m.title)].join(' / ');
        const search = norm([year,title,e.credit,e.es,spanish.get(e.id),w?.director,...Object.values(w?.titles??{})].join(' '));
        lines.push([search,festival,code,year,key,title,e.credit,Number(e.win)].map(x=>String(x).replace(/[\r\n\t]/g,' ')).join('\t'));
      }
    }
    editions.push({code,year,number,highlights,source});
  }
  const rank = c=>c.key===top?-1:sections.indexOf(c.section);
  meta[festival]={editions,categories:[...categories.values()].sort((a,b)=>rank(a)-rank(b))};
}
const aliases = {};
for (const {id,original,titles} of read('games/pool.json').films) {
  if (ids.has(id)) aliases[id] = [...new Set([original,...Object.values(titles)].filter(Boolean))];
}
write('prize-films.json', JSON.stringify({goya,international,aliases})+'\n');
write('prize-winners.json', JSON.stringify([...winners].sort((a,b)=>b[1]-a[1]).map(([id])=>id))+'\n');
write('festivals.json',JSON.stringify(meta)+'\n');
write('palmares.txt',lines.join('\n'));
