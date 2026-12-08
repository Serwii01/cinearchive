/**
 * Premios y candidaturas de una película o una persona, con su año, desde
 * Wikidata (premio recibido, P166; candidatura, P1411). TMDB no los tiene, y
 * OMDb solo da un resumen («Ganó 3 Óscar. 79 premios y 87 nominaciones») sin
 * decir cuáles. Se piden cuando alguien llega a la sección (como las
 * localizaciones) y se guardan un día en memoria. Solo servidor.
 */
import { createMemo } from './memo';
import { registerCache } from './cache-registry';
import type { Lang } from '../i18n/ui';

const ENDPOINT = 'https://query.wikidata.org/sparql';
const UA = 'CineArchive/1.0 (film archive; contact via site)';

export interface Premio {
  /** Nombre del premio y la categoría («Óscar a la mejor película»). */
  award: string;
  year: number | null;
  /** Por qué obra (solo en personas, si Wikidata lo dice). */
  work?: string;
}
export interface Premios {
  wins: Premio[];
  nominations: Premio[];
}

interface Fila {
  k: { value: string };
  awardLabel?: { value: string };
  y?: { value: string };
  workLabel?: { value: string };
}

/** Idiomas de las etiquetas, con reserva: Wikidata tiene pocas en gallego o euskera. */
const IDIOMAS: Record<Lang, string> = { es: 'es,en', en: 'en', gl: 'gl,es,en', eu: 'eu,es,en', ca: 'ca,es,en' };

/** Sin repetidos (mismo premio y año), sin etiquetas que son solo un Q-id, del más reciente al más antiguo. Pura (tiene tests). */
export function agrupaPremios(filas: Fila[]): Premios {
  const out: Premios = { wins: [], nominations: [] };
  const vistos = new Set<string>();
  for (const f of filas) {
    // Algunas etiquetas vienen de páginas de listas de Wikipedia («Anexo:Globo de Oro…»).
    const award = f.awardLabel?.value?.replace(/^(Anexo|Annex|Llista|Lista|Zerrenda):s*/i, '').trim();
    if (!award || /^Q\d+$/.test(award)) continue;
    const year = f.y?.value ? Number(f.y.value.slice(0, 4)) || null : null;
    const work = f.workLabel?.value && !/^Q\d+$/.test(f.workLabel.value) ? f.workLabel.value : undefined;
    const clave = `${f.k.value}|${award}|${year ?? ''}|${work ?? ''}`;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    (f.k.value === 'w' ? out.wins : out.nominations).push({ award, year, ...(work ? { work } : {}) });
  }
  // Una candidatura que acabó en premio solo cuenta como premio.
  const ganados = new Set(out.wins.map((p) => `${p.award}|${p.year ?? ''}`));
  out.nominations = out.nominations.filter((p) => !ganados.has(`${p.award}|${p.year ?? ''}`));
  const orden = (a: Premio, b: Premio) => (b.year ?? 0) - (a.year ?? 0) || a.award.localeCompare(b.award);
  out.wins.sort(orden);
  out.nominations.sort(orden);
  return out;
}

const memo = createMemo<Premios>(24 * 3600_000, 1000);
registerCache({ id: 'wikidata-awards', label: 'Premios de Wikidata', ttlMs: 24 * 3600_000, maxKeys: 1000, size: () => memo.size, clear: () => memo.clear() });

export type Sujeto = { imdb: string } | { person: number };

/** Premios de una película (por su id de IMDb) o de una persona (por su id de TMDB). */
export function getPremios(sujeto: Sujeto, lang: Lang): Promise<Premios> {
  const quien = 'imdb' in sujeto ? `?s wdt:P345 "${sujeto.imdb}".` : `?s wdt:P4985 "${sujeto.person}".`;
  const clave = `${'imdb' in sujeto ? sujeto.imdb : `p${sujeto.person}`}:${lang}`;
  return memo.get(clave, async () => {
    // El año sale de la fecha del premio o, si no la tiene, de la ceremonia (P805).
    const query = `SELECT ?k ?awardLabel ?y ?workLabel WHERE {
      ${quien}
      { ?s p:P166 ?st. ?st ps:P166 ?award. BIND("w" AS ?k) }
      UNION
      { ?s p:P1411 ?st. ?st ps:P1411 ?award. BIND("n" AS ?k) }
      OPTIONAL { ?st pq:P585 ?d. }
      OPTIONAL { ?st pq:P805 ?cer. ?cer wdt:P585 ?d2. }
      OPTIONAL { ?st pq:P1686 ?work. }
      BIND(COALESCE(?d, ?d2) AS ?y)
      SERVICE wikibase:label { bd:serviceParam wikibase:language "${IDIOMAS[lang]}". }
    } LIMIT 600`;
    const res = await fetch(`${ENDPOINT}?format=json&query=${encodeURIComponent(query)}`, {
      headers: { 'user-agent': UA, accept: 'application/sparql-results+json' },
      // La consulta con etiquetas tarda de 4 a 12 s: se pide al llegar a la sección, no frena la ficha.
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) throw new Error(`Wikidata ${res.status}`);
    const data = (await res.json()) as { results: { bindings: Fila[] } };
    return agrupaPremios(data.results.bindings);
  });
}
