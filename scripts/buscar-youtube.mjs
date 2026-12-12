// Busca películas completas en YouTube para src/data/youtube.json y deja una
// lista de CANDIDATAS para revisar. No toca la web ni el JSON de datos.
//
//   node --env-file=.env scripts/buscar-youtube.mjs "Mosfilm Subtitulos en Español" "Mosfilm comedia"
//
// Qué hace con cada búsqueda:
//   1. Lee los resultados de YouTube de más de 20 minutos.
//   2. Se queda SOLO con los canales de CANALES (titulares de los derechos).
//   3. Comprueba el vídeo con oEmbed (que existe y se puede incrustar) y lee su
//      título original: YouTube traduce los títulos según quién mira, y en
//      Mosfilm el título original dice qué versión es («Subtitulos en Español»).
//   4. Lee las pistas de subtítulos de verdad de la página del vídeo.
//   5. Propone la ficha de TMDB a partir del título y el año.
// Escribe scripts/.youtube/candidatas.json (no se versiona). Cada candidata se
// revisa a mano antes de pasarla a youtube.json: ver docs/anadir-contenido.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Canales oficiales permitidos (handle de YouTube → nombre que enseña la web).
// Solo se añade uno nuevo si es del titular de los derechos: el estudio, una
// filmoteca o el propio autor. Nunca un canal que sube películas de otros.
const CANALES = {
  Mosfilm_eng: 'Mosfilm',
  MosfilmRuOfficial: 'Mosfilm',
  MosfilmForKids: 'Mosfilm',
  gorkyfilmstudio: 'Estudio Gorki',
  nfb: 'NFB',
};

const KEY = process.env.TMDB_API_KEY;
if (!KEY) throw new Error('Falta TMDB_API_KEY: node --env-file=.env scripts/buscar-youtube.mjs …');
const busquedas = process.argv.slice(2);
if (!busquedas.length) throw new Error('Pasa una o más búsquedas entre comillas.');

const UA = { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en-US,en;q=0.8' };
const leer = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8')).items;
const yaVideos = new Set(leer('youtube.json').map((p) => p.video));
const yaTmdb = new Set(leer('youtube.json').map((p) => p.tmdbId));
const enCine = new Set(leer('pdfilms.json').map((p) => p.tmdbId).filter(Boolean));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function resultados(q) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIYAg%253D%253D`;
  const html = await (await fetch(url, { headers: UA })).text();
  const m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) return [];
  const ids = [];
  const recorrer = (o) => {
    if (Array.isArray(o)) return o.forEach(recorrer);
    if (o && typeof o === 'object') {
      if (o.videoRenderer?.videoId) ids.push({ id: o.videoRenderer.videoId, dur: o.videoRenderer.lengthText?.simpleText ?? '' });
      Object.values(o).forEach(recorrer);
    }
  };
  recorrer(JSON.parse(m[1]));
  return ids;
}

async function oembed(id) {
  const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
  return r.ok ? r.json() : null;
}

async function pistas(id) {
  const html = await (await fetch(`https://www.youtube.com/watch?v=${id}`, { headers: UA })).text();
  const m = html.match(/"captionTracks":(\[.*?\])/);
  if (!m) return [];
  // Las automáticas («asr») no cuentan: suelen ser ruso reconocido a máquina.
  return [...new Set(JSON.parse(m[1]).filter((t) => t.kind !== 'asr').map((t) => t.languageCode.split('-')[0]))].sort();
}

async function tmdb(titulo, año) {
  const q = async (y) =>
    (await (await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${KEY}&language=es-ES&query=${encodeURIComponent(titulo)}${y ? `&year=${y}` : ''}`)).json()).results ?? [];
  let r = año ? await q(año) : [];
  if (!r.length) r = (await q()).filter((m) => !año || Math.abs(Number((m.release_date || '0').slice(0, 4)) - año) <= 1);
  const m = r.find((x) => ['ru', 'uk', 'ka', 'hy', 'be'].includes(x.original_language)) ?? r[0];
  return m ? { tmdbId: m.id, tmdbTitulo: m.title, tmdbOriginal: m.original_title, tmdbAño: m.release_date?.slice(0, 4) } : null;
}

const minutos = (d) => {
  const p = d.split(':').map(Number);
  return p.length === 3 ? p[0] * 60 + p[1] : p.length === 2 ? p[0] : 0;
};

const candidatas = [];
const vistos = new Set();
for (const b of busquedas) {
  for (const { id, dur } of await resultados(b)) {
    if (vistos.has(id) || yaVideos.has(id) || minutos(dur) < 40) continue;
    vistos.add(id);
    const o = await oembed(id);
    const handle = o?.author_url?.split('@')[1];
    if (!o || !handle || !(handle in CANALES)) continue;
    const titulo = o.title;
    // «Título | GÉNERO | …» (Mosfilm_eng) o «Título (4K, drama, реж. …, 1979 г.)» (canal ruso).
    const limpio = titulo.split(/\s[|(]/)[0].replace(/[«»"“”ᵁᴴᴰ]/g, '').trim();
    const año = Number(titulo.match(/\b(19[0-9]{2}|20[0-4][0-9])\b/)?.[1]) || null;
    const grabados = /espa[ñn]ol/i.test(titulo) ? ['es'] : /english sub/i.test(titulo) ? ['en'] : [];
    const reales = await pistas(id);
    const ficha = await tmdb(limpio, año);
    const avisos = [];
    if (/parte|part |серия|episod|film [0-9]|фильм [0-9]/i.test(titulo)) avisos.push('PARECE UNA PARTE: solo si tiene ficha propia en TMDB');
    if (/latam|doblad/i.test(titulo)) avisos.push('DOBLADA: no entra');
    if (!ficha) avisos.push('SIN FICHA EN TMDB: buscarla a mano');
    if (ficha && yaTmdb.has(ficha.tmdbId)) avisos.push('YA ESTÁ en youtube.json (¿mejor versión? cambiar el vídeo, no duplicar)');
    if (ficha && enCine.has(ficha.tmdbId)) avisos.push('YA ESTÁ en Cine abierto: no entra');
    if (!grabados.length && !reales.some((l) => ['es', 'en'].includes(l))) avisos.push('SIN SUBTÍTULOS en castellano ni inglés: abrir el vídeo y mirar');
    candidatas.push({
      video: id,
      url: `https://www.youtube.com/watch?v=${id}`,
      duracion: dur,
      canal: CANALES[handle],
      tituloOriginal: titulo,
      subtitulosGrabados: grabados,
      pistasSubtitulos: reales,
      ...ficha,
      avisos,
    });
    await espera(300); // sin ráfagas
  }
}

const dir = new URL('./.youtube/', import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('candidatas.json', dir), JSON.stringify(candidatas, null, 2) + '\n');
for (const c of candidatas) console.log(`${c.video}  ${c.tmdbId ?? '¿?'}  ${c.tituloOriginal.slice(0, 70)}${c.avisos.length ? `\n    ! ${c.avisos.join(' · ')}` : ''}`);
console.log(`\n${candidatas.length} candidatas en scripts/.youtube/candidatas.json. Revísalas una a una (docs/anadir-contenido.md).`);
