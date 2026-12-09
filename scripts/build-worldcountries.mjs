/**
 * Genera src/data/worldcountries.json: un path SVG por país (con su código ISO
 * 3166-1 alfa-2) en proyección Equal Earth, para el atlas. A diferencia de
 * un único trazado del mundo, aquí cada país se puede iluminar al pasar el
 * cursor y colorear con «tu mapa». Build-time; se ejecuta una vez.
 *
 *   node scripts/build-worldcountries.mjs
 *
 * Fuente: Natural Earth 110m (dominio público). Sin la Antártida, que no tiene
 * cine y se comería un tercio del alto.
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson';
const SRC_50M = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson';
const WIDTH = 1000;

// Países que a 110m salen mal y se toman de la escala 50m: Palestina es solo
// Cisjordania (1×4 px, sin Gaza). Decisión de Sergio (9-12-2026): Palestina y
// el Sáhara Occidental tienen que verse en el atlas.
const DE_50M = ['PS'];
// Países tan pequeños que, además de su forma, llevan un punto encima para que
// se vean y se puedan señalar (`p: 1` en el JSON).
const CON_PUNTO = ['PS'];

// Territorios que en 110m no tienen polígono pero sí cinematografía propia:
// se dibujan como un punto en el mapa.
const DOTS = [{ iso: 'HK', lon: 114.17, lat: 22.32, k: 'AS' }];

// Continente de cada país (`k`), para los logros de «tu mapa». Los «mares»
// (las Tierras Australes francesas) no cuentan para ninguno.
const CONTINENTES = {
  Europe: 'EU',
  Asia: 'AS',
  Africa: 'AF',
  'North America': 'NA',
  'South America': 'SA',
  Oceania: 'OC',
};

// Equal Earth (Šavrič, Patterson y Jenny, 2018): áreas reales y un contorno que
// se reconoce, sin el estiramiento de los polos de la equirectangular.
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
function equalEarth(lon, lat) {
  const l = (lon * Math.PI) / 180;
  const t = Math.asin(M * Math.sin((lat * Math.PI) / 180));
  const t2 = t * t, t6 = t2 * t2 * t2;
  return [
    (l * Math.cos(t)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))),
    -t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)), // y hacia abajo, como en SVG
  ];
}

const polygons = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);

// Área con signo y centroide de un anillo ya proyectado (fórmula del polígono).
function ringCentroid(pts) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const f = pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    a += f; cx += (pts[j][0] + pts[i][0]) * f; cy += (pts[j][1] + pts[i][1]) * f;
  }
  return a ? { area: Math.abs(a / 2), x: cx / (3 * a), y: cy / (3 * a) } : { area: 0, x: pts[0][0], y: pts[0][1] };
}

// Natural Earth dibuja las fronteras «de hecho»: Marruecos llega hasta
// Mauritania y el Sáhara Occidental es solo la franja al este del muro. Decisión
// de Sergio (9-12-2026): el Sáhara Occidental se ve entero, con su frontera
// internacional (27° 40′ N), como lo reconoce la ONU (territorio no autónomo).
// Se le pasa a EH la parte de Marruecos al sur de esa línea: la costa de Marruecos
// de ahí abajo se une al contorno de EH, y en Marruecos se cierra el corte.
function saharaEntero(features) {
  const ma = features.find((f) => f.properties.ISO_A2_EH === 'MA');
  const eh = features.find((f) => f.properties.ISO_A2_EH === 'EH');
  if (ma?.geometry.type !== 'Polygon' || eh?.geometry.type !== 'Polygon') throw new Error('Sáhara: MA o EH no son un polígono simple');
  const LIMITE = 27.7; // un poco por encima de 27° 40′, donde acaban los puntos de la frontera
  const anillo = ma.geometry.coordinates[0];
  const sur = anillo.map((p, i) => (p[1] < LIMITE ? i : -1)).filter((i) => i >= 0);
  const [i, j] = [sur[0], sur.at(-1)];
  if (sur.length !== j - i + 1) throw new Error('Sáhara: la parte sur de Marruecos no es un tramo seguido');
  const mismo = (a, b) => a[0] === b[0] && a[1] === b[1];
  // En EH, el muro va de la costa sur al norte; lo de antes (el borde este) se queda.
  const ehAnillo = eh.geometry.coordinates[0];
  const k = ehAnillo.findIndex((p, n) => n > 0 && anillo.slice(i, j + 1).some((q) => mismo(p, q)) && !mismo(p, ehAnillo[0]));
  const c = anillo.findIndex((q) => mismo(q, ehAnillo[k]));
  if (k < 0 || c < i || c > j) throw new Error('Sáhara: no encuentro dónde se tocan MA y EH en la costa');
  // Borde este de EH + costa de Marruecos hacia el norte + cierre por la frontera de 27° 40′.
  eh.geometry.coordinates = [[...ehAnillo.slice(0, k), ...anillo.slice(c, j + 1), ehAnillo[0]]];
  ma.geometry.coordinates = [[...anillo.slice(0, i + 1), ...anillo.slice(j)]];
}

async function main() {
  const res = await fetch(SRC, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  let features = (await res.json()).features.filter((f) => f.properties.ISO_A2_EH !== 'AQ');
  const res50 = await fetch(SRC_50M, { signal: AbortSignal.timeout(120_000) });
  if (!res50.ok) throw new Error(`50m: HTTP ${res50.status}`);
  const finos = (await res50.json()).features.filter((f) => DE_50M.includes(f.properties.ISO_A2_EH));
  if (finos.length !== DE_50M.length) throw new Error(`50m: faltan países de ${DE_50M.join(', ')}`);
  features = [...features.filter((f) => !DE_50M.includes(f.properties.ISO_A2_EH)), ...finos];
  saharaEntero(features);

  // Primera pasada: límites de lo proyectado para encuadrar el lienzo.
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const f of features) for (const poly of polygons(f.geometry)) for (const [lon, lat] of poly[0]) {
    const [x, y] = equalEarth(lon, lat);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const s = WIDTH / (maxX - minX);
  const P = (lon, lat) => { const [x, y] = equalEarth(lon, lat); return [(x - minX) * s, (y - minY) * s]; };
  // Medio píxel sobre 1000 de ancho: no se nota en pantalla y el archivo baja un tercio.
  const r1 = (n) => Math.round(n * 2) / 2;

  const countries = [];
  for (const f of features) {
    // ISO_A2_EH arregla los -99 de ISO_A2 (Francia, Noruega). Lo que siga sin
    // código (Somalilandia, el norte de Chipre) se dibuja, pero no es interactivo.
    const iso = /^[A-Z]{2}$/.test(f.properties.ISO_A2_EH) ? f.properties.ISO_A2_EH : '';
    let d = '';
    let best = { area: -1, x: 0, y: 0 };
    for (const poly of polygons(f.geometry)) {
      poly.forEach((ring, k) => {
        const pts = ring.map(([lon, lat]) => P(lon, lat));
        // Coordenadas relativas: el path pesa la mitad que en absolutas.
        let px = r1(pts[0][0]), py = r1(pts[0][1]);
        d += `M${px} ${py}`;
        for (let i = 1; i < pts.length - 1; i++) {
          const x = r1(pts[i][0]), y = r1(pts[i][1]);
          if (x === px && y === py) continue;
          d += `l${r1(x - px)} ${r1(y - py)}`;
          px = x; py = y;
        }
        d += 'z';
        // El centro del país es el de su polígono más grande (Francia, no la Guayana).
        if (k === 0) { const c = ringCentroid(pts); if (c.area > best.area) best = c; }
      });
    }
    const k = CONTINENTES[f.properties.CONTINENT];
    countries.push({ iso, d, c: [r1(best.x), r1(best.y)], ...(k ? { k } : {}), ...(CON_PUNTO.includes(iso) ? { p: 1 } : {}) });
  }
  for (const dot of DOTS) {
    const [x, y] = P(dot.lon, dot.lat);
    countries.push({ iso: dot.iso, d: '', c: [r1(x), r1(y)], k: dot.k });
  }
  countries.sort((a, b) => a.iso.localeCompare(b.iso));

  const out = {
    note: 'Países de Natural Earth 110m (Palestina de 50m; sin la Antártida) en Equal Earth; d vacío = territorio que se dibuja como punto; p = forma con un punto encima; k = continente.',
    w: WIDTH,
    h: Math.round((maxY - minY) * s),
    countries,
  };
  const json = JSON.stringify(out) + '\n';
  await writeFile(join(root, 'src', 'data', 'worldcountries.json'), json);
  console.log(`worldcountries.json · ${countries.length} países · ${out.w}×${out.h} · ${(json.length / 1024).toFixed(1)} KB`);
}

main();
