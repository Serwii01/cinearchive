import { hoyMadrid } from './hoy';

/**
 * Qué es «novedad» en portada y en el teletipo (la barra amarilla).
 *
 * Cada jueves entran películas, libros y revistas con `alta` (lib/alta.ts). Si
 * la portada siguiera eligiendo una muestra repartida del catálogo, lo que
 * acaba de llegar casi nunca saldría en ella: con 160 películas, dos nuevas
 * tienen poco que hacer. Por eso lo que entró en la última semana va delante y
 * lleva su marca; el resto del hueco se rellena como antes.
 */
export interface ConEntrada {
  /** Alta programada (AAAA-MM-DD): el día en que aparece en la web. */
  alta?: string;
  /** Día en que se añadió sin programar (la hemeroteca ya lo apuntaba). */
  added?: string;
}

/** Una semana: de un jueves al siguiente, en que la releva la tanda nueva. */
export const DIAS_NOVEDAD = 7;

/** Día en que la pieza entró en la web, o '' si no consta. */
export const entrada = (x: ConEntrada): string => x.alta ?? x.added ?? '';

/** El día `n` días antes de `dia` (AAAA-MM-DD). A mediodía UTC: sin saltos por horario de verano. */
export function diasAntes(dia: string, n: number): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

/** ¿Entró hoy o en los `dias - 1` días anteriores? Lo de fecha futura no: aún no existe. */
export function esNovedad(x: ConEntrada, hoy: string = hoyMadrid(), dias: number = DIAS_NOVEDAD): boolean {
  const e = entrada(x);
  return e !== '' && e <= hoy && e > diasAntes(hoy, dias);
}

/** Las novedades de una lista, la más reciente primero (a igual día, en el orden de la lista). */
export function novedades<T extends ConEntrada>(lista: readonly T[], hoy: string = hoyMadrid(), dias: number = DIAS_NOVEDAD): T[] {
  return lista
    .map((item, i) => ({ item, i }))
    .filter(({ item }) => esNovedad(item, hoy, dias))
    .sort((a, b) => entrada(b.item).localeCompare(entrada(a.item)) || a.i - b.i)
    .map(({ item }) => item);
}

/**
 * `n` piezas para un escaparate: primero las novedades de `lista` y después
 * las de `relleno` que no estén ya, en su orden.
 */
export function escaparate<T extends ConEntrada>(
  lista: readonly T[],
  relleno: readonly T[],
  n: number,
  hoy: string = hoyMadrid(),
): T[] {
  const out = novedades(lista, hoy).slice(0, n);
  for (const x of relleno) {
    if (out.length >= n) break;
    if (!out.includes(x)) out.push(x);
  }
  return out;
}
