// Completa src/data/youtube.json con lo que enseña Cine abierto en sus
// tarjetas: título en castellano e inglés, año, director, duración e imágenes
// de TMDB. Se guarda en el JSON para que el listado no pida a TMDB más de cien
// fichas cada vez que se rehace la página.
//   node --env-file=.env scripts/fetch-youtube.mjs          solo las que falten
//   node --env-file=.env scripts/fetch-youtube.mjs --todo   todas otra vez
import { readFileSync, writeFileSync } from 'node:fs';

const KEY = process.env.TMDB_API_KEY;
if (!KEY) throw new Error('Falta TMDB_API_KEY (node --env-file=.env …)');
const ruta = new URL('../src/data/youtube.json', import.meta.url);
const datos = JSON.parse(readFileSync(ruta, 'utf8'));
const todo = process.argv.includes('--todo');

const ficha = async (id, lang) => {
  const r = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${KEY}&language=${lang}&append_to_response=credits`);
  if (!r.ok) throw new Error(`TMDB ${id}: ${r.status}`);
  return r.json();
};

let n = 0;
for (const p of datos.items) {
  if (!todo && p.year && p.title_en) continue;
  const [es, en] = await Promise.all([ficha(p.tmdbId, 'es-ES'), ficha(p.tmdbId, 'en-US')]);
  p.titulo = es.title || es.original_title;
  p.title_en = en.title || en.original_title;
  p.original = es.original_title;
  p.year = Number((es.release_date || '').slice(0, 4)) || null;
  // TMDB da a muchos directores soviéticos en cirílico en la ficha en castellano
  // («Сергей Эйзенштейн»): entonces, el nombre de la ficha en inglés.
  const dirs = (f) => (f.credits?.crew ?? []).filter((c) => c.job === 'Director').map((c) => c.name).join(', ');
  p.director = (/[\u0400-\u04FF]/.test(dirs(es)) ? dirs(en) : dirs(es)) || dirs(en) || null;
  p.runtime = es.runtime || null;
  p.backdrop = es.backdrop_path || null;
  p.poster = es.poster_path || null;
  n++;
}
writeFileSync(ruta, JSON.stringify(datos, null, 2) + '\n');
console.log(`${n} completadas de ${datos.items.length}.`);
