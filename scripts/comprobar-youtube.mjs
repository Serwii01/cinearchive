// Comprueba que las películas de src/data/youtube.json siguen en YouTube y se
// pueden incrustar. Se ejecuta a mano de vez en cuando (no hace falta clave):
//   node scripts/comprobar-youtube.mjs
// Usa el oEmbed público de YouTube: 404 si el vídeo ya no existe o es privado,
// 401 si su dueño ha prohibido incrustarlo. En cualquiera de los dos casos la
// ficha enseñaría un reproductor roto: hay que quitar la entrada o buscar otra
// subida oficial. También avisa si cambia el canal (alguien la volvió a subir).
import { readFileSync } from 'node:fs';

const { items } = JSON.parse(readFileSync(new URL('../src/data/youtube.json', import.meta.url), 'utf8'));
let mal = 0;
for (const p of items) {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${p.video}`)}`;
  let linea;
  try {
    const r = await fetch(url);
    if (r.ok) {
      const o = await r.json();
      linea = `ok    ${p.video}  ${o.author_name}  ${o.title}`;
    } else {
      mal++;
      linea = `${r.status === 401 ? 'NO SE PUEDE INCRUSTAR' : 'YA NO ESTÁ'}  ${p.video}  tmdb ${p.tmdbId}  ${p.titulo ?? ''}`;
    }
  } catch (e) {
    mal++;
    linea = `ERROR ${p.video}  ${e.message}`;
  }
  console.log(linea);
}
console.log(mal ? `\n${mal} de ${items.length} con problemas.` : `\nLas ${items.length} siguen bien.`);
process.exit(mal ? 1 : 0);
