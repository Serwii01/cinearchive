/**
 * Filtros de las listas del archivo (hemeroteca, biblioteca…), la parte pura:
 * qué pasa el filtro, en qué orden va y cómo se guarda en la URL. La conexión
 * con la página está en lib/ui/filtros.ts. Copia la forma de Cine abierto: todo
 * en el navegador y el estado en la URL, para compartirlo y para que siga
 * puesto al volver de una ficha.
 */

/** Sin tildes ni mayúsculas: «metropolis» encuentra «Metrópolis». */
export const norm = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Lo que lleva cada elemento de la lista, en sus data-*. */
export type Datos = Record<string, string | undefined>;

/**
 * ¿Pasa el elemento los filtros? `q` busca dentro de `search`; el resto se
 * compara tal cual. Un filtro vacío no filtra.
 */
export function pasa(d: Datos, valores: Record<string, string>): boolean {
  for (const [campo, valor] of Object.entries(valores)) {
    if (!valor) continue;
    if (campo === 'q') {
      if (!norm(d.search ?? '').includes(norm(valor))) return false;
    } else if ((d[campo] ?? '') !== valor) return false;
  }
  return true;
}

export const ORDENES = ['old', 'new', 'added', 'title', 'author'] as const;
export type Orden = (typeof ORDENES)[number];

const num = (s: string | undefined) => Number(s) || 0;
const texto = (a: string | undefined, b: string | undefined) => (a ?? '').localeCompare(b ?? '', 'es', { sensitivity: 'base' });

/**
 * Comparador para ordenar la lista. `idx` es la posición original: deshace los
 * empates para que el orden no baile de una vez a otra.
 * - old / new: por año.
 * - added: lo último en entrar primero. Manda la fecha de entrada (`alta`,
 *   AAAA-MM-DD); sin fecha, la posición en el archivo de datos (`pos`): lo
 *   nuevo se añade siempre al final del JSON, así que más alto es más reciente.
 * - title / author: alfabético, sin tener en cuenta tildes.
 */
export function comparador(orden: string): (a: Datos, b: Datos) => number {
  const desempate = (a: Datos, b: Datos) => num(a.idx) - num(b.idx);
  switch (orden) {
    case 'new':
      return (a, b) => num(b.year) - num(a.year) || desempate(a, b);
    case 'added':
      return (a, b) => (b.alta ?? '').localeCompare(a.alta ?? '') || num(b.pos) - num(a.pos) || desempate(a, b);
    case 'title':
      return (a, b) => texto(a.title, b.title) || desempate(a, b);
    case 'author':
      return (a, b) => texto(a.author, b.author) || texto(a.title, b.title) || desempate(a, b);
    default:
      return (a, b) => num(a.year) - num(b.year) || desempate(a, b);
  }
}

/**
 * Lee los filtros de la URL. Con prefijo (`h-q`, `b-decada`…) dos listas de la
 * misma página no se pisan.
 */
export function leerUrl(params: URLSearchParams, campos: readonly string[], prefijo = ''): Record<string, string> {
  return Object.fromEntries(campos.map((c) => [c, params.get(prefijo + c) ?? '']));
}

/** Escribe los filtros en la URL; los vacíos y los que valen lo de siempre, fuera. */
export function escribirUrl(
  url: URL,
  valores: Record<string, string>,
  prefijo = '',
  porDefecto: Record<string, string> = {},
): URL {
  for (const [c, v] of Object.entries(valores)) {
    if (v && v !== porDefecto[c]) url.searchParams.set(prefijo + c, v);
    else url.searchParams.delete(prefijo + c);
  }
  return url;
}
