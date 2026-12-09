/**
 * Genera src/data/atlascountries.json: para cada país del mapa del atlas, sus
 * tres películas más votadas en TMDB (por país de origen), con cartel y lo que
 * hace falta para sacar el título en los cinco idiomas. Así cualquier país del
 * mapa tiene tarjeta, y no solo los que tienen un movimiento. La página es
 * estática: no puede pedir nada a TMDB en cada visita. Solo build-time; la clave
 * se lee de TMDB_API_KEY y nunca llega al cliente.
 *
 *   node --env-file=.env scripts/build-atlas-countries.mjs
 *
 * Se puede repetir cuando se quiera: las más votadas cambian poco. También
 * guarda cuántas películas tiene cada país en TMDB, para la tarjeta.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const KEY = process.env.TMDB_API_KEY;
if (!KEY) {
  console.error('Falta TMDB_API_KEY (usa: node --env-file=.env scripts/build-atlas-countries.mjs)');
  process.exit(1);
}
const LANGS = ['es', 'en', 'gl', 'eu', 'ca'];
const POR_PAIS = 3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tmdb(path, params = {}) {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set('api_key', KEY);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  for (let intento = 0; ; intento++) {
    const res = await fetch(url, { headers: { accept: 'application/json' } });
    if (res.ok) return res.json();
    // 429: TMDB pide aire; se espera y se reintenta un par de veces.
    if (res.status === 429 && intento < 3) { await sleep(2000); continue; }
    throw new Error(`HTTP ${res.status} ${path}`);
  }
}

async function main() {
  const world = JSON.parse(await readFile(join(root, 'src/data/worldcountries.json'), 'utf8'));
  const isos = [...new Set(world.countries.map((c) => c.iso).filter(Boolean))].sort();
  const out = {};
  for (const iso of isos) {
    try {
      const page = await tmdb('/discover/movie', {
        with_origin_country: iso,
        sort_by: 'vote_count.desc',
        include_adult: 'false',
        language: 'en-US',
      });
      const films = [];
      for (const hit of page.results ?? []) {
        if (films.length >= POR_PAIS) break;
        if (!hit.poster_path) continue; // sin cartel la tarjeta queda coja
        const full = await tmdb(`/movie/${hit.id}`, { append_to_response: 'translations' });
        // El filtro de TMDB por país de origen cuela películas que no son de ahí
        // (El árbol de la vida en Somalia) y obras colectivas rodadas en cuarenta
        // países a la vez (One Day on Earth). Se exige que la ficha lo diga y que
        // no sea de más de cuatro países.
        const origen = full.origin_country ?? [];
        if (!origen.includes(iso) || origen.length > 4) continue;
        films.push({
          title: full.title,
          year: Number((full.release_date ?? '').slice(0, 4)) || null,
          tmdbId: full.id,
          poster: full.poster_path,
          original_title: full.original_title,
          original_language: full.original_language,
          // Solo lo que necesita titlesFrom (lib/titles.ts) para los cinco idiomas.
          translations: (full.translations?.translations ?? [])
            .filter((t) => LANGS.includes(t.iso_639_1))
            .map((t) => ({ iso_639_1: t.iso_639_1, iso_3166_1: t.iso_3166_1, data: { title: t.data?.title ?? '' } })),
        });
        await sleep(40);
      }
      out[iso] = { n: page.total_results ?? 0, films };
      console.log(`${iso} · ${page.total_results ?? 0} · ${films.map((f) => f.title).join(' / ')}`);
    } catch (err) {
      console.warn(`✗ ${iso}: ${err.message}`);
    }
    await sleep(40); // amable con TMDB
  }
  const json = JSON.stringify({ note: 'Las 3 películas más votadas de cada país del atlas (TMDB, país de origen). Lo genera scripts/build-atlas-countries.mjs.', countries: out }) + '\n';
  await writeFile(join(root, 'src/data/atlascountries.json'), json);
  console.log(`atlascountries.json · ${Object.keys(out).length} países · ${(json.length / 1024).toFixed(1)} KB`);
}

main();
