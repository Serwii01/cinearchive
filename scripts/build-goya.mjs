// node --env-file=.env scripts/build-goya.mjs [directorio de trabajo]
// Caché fuera del repo. Solo datos de las candidaturas, nunca las imágenes de la Academia.
import fs from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as wait } from 'node:timers/promises';

const cache = process.argv[2] ?? join(tmpdir(), 'cinearchive-goya');
fs.mkdirSync(cache, { recursive: true });
const read = file => fs.readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const root = 'https://www.premiosgoya.com/';
const last = 41;
async function page(file, path) {
  const local = join(cache, file + '.html');
  if (!fs.existsSync(local)) {
    await wait(600);
    const res = await fetch(root + path);
    if (!res.ok) throw Error(path);
    fs.writeFileSync(local, await res.text());
  }
  return read(local);
}

const clean = s => s.replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replaceAll('&amp;', '&')
  .replaceAll('&quot;', '"').replaceAll('&nbsp;', ' ').replace(/\s+/g,' ').trim();
const slug = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Tres resultados sin icono en la lista de nominaciones. Se contrastan con las fichas y RTVE.
const missing = {
  '1999/mejor-actor-revelacion': 'La niña de tus ojos',
  '2001/mejores-efectos-especiales': 'La comunidad',
  '2010/mejor-pelicula-hispanoamericana': 'El secreto de sus ojos',
};

const years = [];
for (let n = 1; n <= last; n++) {
  const year = 1986 + n;
  const html = await page(n, n + '-edicion/nominaciones/por-categoria/');
  const groups = [];
  for (const [, name, body] of html.matchAll(/categoria-de-peliculas__titulo">([^<]+)<\/h1>([\s\S]*?)<\/section>/g)) {
    const key = slug(name);
    const entries = [];
    for (const part of body.split('<li class="lista-de-peliculas__pelicula">').slice(1)) {
      const main = clean(part.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)[1]);
      const sub = clean(part.match(/__texto">\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? '');
      const title = sub.startsWith('Por ') ? sub.slice(4) : main;
      const credit = sub.startsWith('Por ') ? main : sub;
      const win = part.includes('goya-peque') || missing[year + '/' + key] === title;
      if (!title) throw Error(year + name);
      entries.push({ title, credit, win });
    }
    if (!entries.length || entries.some(e => e.win) !== (n < last)) throw Error(year + name);
    groups.push({ key, entries });
  }
  if (groups.length < 15 || (n === last && groups.reduce((s,g)=>s+g.entries.length,0)!==140)) throw Error('Revisar ' + year);
  years.push({ year, groups });
}

for (const [file, path, key] of [
  ...[1,2,3,4].map(n => ['honor' + (n===1?'':n), 'goyas-de-honor/' + (n===1?'':'page/'+n+'/'), 'honor']),
  ['internacionales','goyas-internacionales/','internacional'],
]) {
  const html = await page(file, 'los-goya/'+path);
  for (const [, year, name] of html.matchAll(/goya-de-honor__edicion">\s*.*?(\d{4})[^\n]*\n\s*<\/h2>\s*<h3 class="goya-de-honor__nombre">(.*?)<\/h3>/g)) {
    years.find(y => y.year === +year).groups.push({ key, entries: [{title:'',credit:clean(name),win:true}] });
  }
}
const entries = years.flatMap(y=>y.groups.flatMap(g=>g.entries.map(e=>[y.year,e])));
const films = [...new Set(entries.filter(([,e])=>e.title).map(([y,e])=>y+'/'+e.title))];
console.log(years.length, entries.length, films.length);
const file = join(cache,'films.json');
const matches = fs.existsSync(file) ? json(file) : {};
const fixed = new Map(json('src/data/awards.json').awards.find(a=>a.key==='goya').winners.map(w=>[w.year+'/'+slug(w.title),w.tmdbId]));
const article = read('src/data/programados/nominaciones-goya-2027.ts');
for(const [,name,id] of article.matchAll(/^    ['"](.+?)['"]: (\d+),/gm)) fixed.set('2027/'+slug(name), +id);

// Títulos alternativos y homónimos resueltos por año, país o ficha del equipo.
for (const [k,id] of Object.entries({
  "1990/Los 4 músicos de Bremen": 498280,
  "1992/Técnicas de duelo: una cuestión de honor": 341726,
  "1993/Disparen a matar": 134178,
  "1994/Johnny 100 pesos": 49688,
  "1996/Sicario, la ley de la calle": 95700,
  "1997/Pon tu pensamiento en mí": 341551,
  "1999/Mensaka. Páginas de una historia": 115472,
  "1999/Vor, el ladrón": 46187,
  "1999/Génesis": 36228,
  "2000/Animal": 1227756,
  "2001/10+2 El gran secreto": 256851,
  "2001/Encuentros privados": 62352,
  "2002/El bosque animado, sentirás su magia": 49612,
  "2002/Manuelita": 65931,
  "2002/Miel para Oshun": 191409,
  "2003/Anjé, la leyenda del Pirineo": 478816,
  "2003/El pianista de Roman Polanski": 423,
  "2003/Hoy por ti, mañana por mí": 121055,
  "2003/Mar Madrid": 1229002,
  "2003/Nada +": 59213,
  "2004/La selva": 119374,
  "2004/Glup": 116896,
  "2005/El 7º día": 29008,
  "2005/Isi & Disi": 48635,
  "2005/Los Balunis en la aventura del fin del mundo": 636224,
  "2005/De niños": 363429,
  "2005/The trumouse show": 351055,
  "2006/Sinfín, el retorno del rock": 189429,
  "2006/Camarón: la película": 63616,
  "2006/Elsa & Fred": 22916,
  "2006/El intruso": 1229522,
  "2007/Teo, cazador intergaláctico": 103921,
  "2007/Abandonatti": 1229614,
  "2007/Casting": 1229620,
  "2007/Another Way to Fly": 1229635,
  "2008/En busca de la piedra mágica": 10927,
  "2008/Padre nuestro": 268342,
  "2009/El último truco. Emilio Ruiz del Río": 121496,
  "2009/Final": 1230573,
  "2009/Machu-Pichu": 1230566,
  "2010/After": 39172,
  "2010/Pérez, el ratoncito de tus sueños 2": 52611,
  "2010/[REC]2": 10664,
  "2010/Últimos Testigos: Fraga Iribarne - Carrillo, Comunista": 189248,
  "2010/Garbo, el hombre que salvó el mundo": 81576,
  "2010/Slumdog millionaire ¿Quién quiere ser millonario?": 12405,
  "2010/Luchadoras (Mujeres en México)": 410495,
  "2010/The Lady and the Reaper / La dama y la muerte": 62967,
  "2012/Alma": 1230703,
  "2012/Ella": 1230689,
  "2013/Los mundos sutiles": 622053,
  "2013/Alfred y Anna": 226332,
  "2014/3 bodas de más": 201765,
  "2014/New York Shadows": 197858,
  "2014/El extraordinario viaje de Lucius Dumb ( Lucius Dumben berebiziko bidaia)": 227708,
  "2014/Gloria": 160068,
  "2014/El médico alemán. Wakolda": 188761,
  "2015/2014. Nacido en Gaza": 300521,
  "2015/La tropa de trapo en la selva del arcoíris": 263610,
  "2015/La distancia más larga": 268187,
  "2015/Kaplan": 284050,
  "2016/El teatro del más allá. Chavín de Huántar": 356931,
  "2016/Meñique": 309002,
  "2016/Noche ¿de Paz? - Holy Night!": 242617,
  "2016/La noche del océano": 400152,
  "2017/Gernika. The Movie": 363841,
  "2017/Teresa eta Galtzagorri (Teresa y Tim)": 438591,
  "2017/Anna": 420560,
  "2017/2016. Nacido en Siria": 438592,
  "2017/Omega": 426007,
  "2018/Selfie": 445840,
  "2018/Cantábrico, los dominios del oso pardo": 449863,
  "2018/Madre": 466874,
  "2018/Primavera rosa en México": 645034,
  "2019/Bikes The Movie": 568066,
  "2019/Cold War": 440298,
  "2019/Girl": 515916,
  "2020/Auterretrato": 628259,
  "2020/Foreigner": 652828,
  "2021/Baby": 751496,
  "2021/La Llorona": 617708,
  "2021/Paraíso": 781884,
  "2022/Ama": 836950,
  "2022/Salvar el árbol (Zutik!)": 886896,
  "2022/La Cordillera de los Sueños": 582944,
  "2022/Mama": 833684,
  "2023/Memoria": 954282,
  "2024/Mientras seas tú, el aquí y ahora de Carme Elias": 1171406,
  "2024/La pecera": 960853,
  "2024/Simón": 1105832,
  "2024/Aftersun": 965150,
  "2024/Sala de profesores (The Teachers’ Lounge)": 998022,
  "2024/Safe Place": 997659,
  "2025/No estás sola": 1238400,
  "2025/Ainda estou aqui (Aún estoy aquí)": 1000837,
  "2025/Flow": 823219,
  "2026/2025. Todos Somos Gaza": 1591053,
  "2026/La chica de la aguja (The Girl with the Needle)": 1232827,
  "1997/David": 1227325,
  "2006/Nana": 189436,
  "2008/La soledad": 39489,
  "2012/Rosa": 78807,
  "2015/Safari": 317131,
  "2016/Hijos de la Tierra": 1231428,
  "2025/Marco": 1195100
})) {
  const key = k.slice(0,5) + slug(k.slice(5));
  fixed.set(key,id);
  if (matches[k]?.id !== id) delete matches[k];
}

async function resolve(k) {
  const year = Number(k.slice(0,4)), title = k.slice(5);
  const known = fixed.get(year+'/'+slug(title));
  const url = new URL('https://api.themoviedb.org/3/'+(known?'movie/'+known:'search/movie'));
  url.searchParams.set('language','es-ES');
  if(!known) url.searchParams.set('query',title);
  url.searchParams.set('api_key',process.env.TMDB_API_KEY);
  const res = await fetch(url);
  if (!res.ok) throw Error('TMDB '+res.status);
  const data = await res.json();
  const options = known ? [data] : data.results.filter(x =>
    [x.title,x.original_title].some(t=>slug(t)===slug(title)) &&
    [year-1,year-2,year].includes(Number(x.release_date?.slice(0,4))));
  const match = options.length===1 ? options[0] : null;
  matches[k] = match ? { id:match.id, poster:match.poster_path } : null;
}
const todo = films.filter(k=>!(k in matches));
if (todo.length && !process.env.TMDB_API_KEY) throw Error('Falta TMDB_API_KEY');
for (let i=0;i<todo.length;i+=4) {
  await Promise.all(todo.slice(i,i+4).map(resolve));
  if(i%80===0) {
    fs.writeFileSync(file, JSON.stringify(matches));
    console.log(i, todo.length);
  }
  await wait(240);
}
fs.writeFileSync(file, JSON.stringify(matches));
// Para los homónimos se exige coincidencia en los créditos y el título.
const norm = t => slug(t).replaceAll('-','');
async function disambiguate(k) {
  const name = k.slice(5);
  const year = +k.slice(0,4);
  const titles = [name, name.replace(/ \(.*$|, de (Clara Roquet|Enrique Urbizu)$/,''),
    name.match(/\((.+)\)$/)?.[1]].filter(Boolean);
  const people = entries.filter(([y,e])=>y===year && e.title===name).map(([,e])=>e.credit).join(',') + ',' + name.split(', de ')[1];
  async function tmdb(path,query) {
    const u = new URL('https://api.themoviedb.org/3/'+path);
    u.searchParams.set('language','es-ES');
    u.searchParams.set('api_key',process.env.TMDB_API_KEY);
    if(query) u.searchParams.set('query',query);
    const r=await fetch(u);
    if(!r.ok) throw Error('TMDB '+r.status);
    return r.json();
  }
  const options = (await tmdb('search/movie',titles[1])).results.filter(x=>
    [x.title,x.original_title].some(t=>titles.some(v=>norm(v)===norm(t))) &&
    Math.abs(year-1-Number(x.release_date?.slice(0,4)))<=2);
  const found = [];
  for(const x of options.slice(0,6)){
    const c=await tmdb('movie/'+x.id+'/credits');
    if([...c.cast,...c.crew].some(p=>p.name.length>=7&&p.name.includes(' ')&&norm(people).includes(norm(p.name)))) found.push(x);
  }
  if(found.length===1) matches[k]={id:found[0].id,poster:found[0].poster_path};
}
const pending = films.filter(k=>matches[k]===null);
for(let i=0;i<pending.length;i+=3) {
  await Promise.all(pending.slice(i,i+3).map(disambiguate));
  await wait(300);
}
fs.writeFileSync(file, JSON.stringify(matches));
for (const [year,e] of entries) Object.assign(e,matches[year+'/'+e.title]);
fs.mkdirSync('src/data/goya',{recursive:true});
for (const edition of years) {
  fs.writeFileSync('src/data/goya/'+edition.year+'.json', JSON.stringify(edition,null,2)+'\n');
}

// El índice solo contiene el texto que utiliza la búsqueda, sin carteles.
const index = years.flatMap(({year,groups}) => groups.flatMap(({key,entries}) =>
  entries.map(({title,credit,win}) => ({year,key,title,credit,win}))));
fs.writeFileSync('src/data/goya-search.json',JSON.stringify(index)+'\n');
const categories = {};
for (const {year,groups} of years) {
  for (const {key} of groups) (categories[key] ??= []).push(year);
}
fs.writeFileSync('src/data/goya-years.json',JSON.stringify(categories,null,2)+'\n');
