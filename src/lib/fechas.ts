/**
 * Fechas en el idioma de la página. Es Intl.DateTimeFormat salvo en euskera:
 * ahí ICU no sabe declinar y escribe «1928(e)ko azaroaren 11(a)» o
 * «azaroa 11(a), igandea», con los paréntesis a la vista. Aquí se pone el
 * sufijo que toca según cómo se lee el año (1928ko, 1921eko) y el día de la
 * semana delante, como se escribe en euskera («igandea, azaroaren 11»).
 * Sin dependencias: lo usan también los scripts del navegador.
 */

/** Unidades que en euskera acaban en consonante (bat, bost, hamar, hamabost) y piden -eko. */
const CON_E = new Set([1, 5, 10, 15]);

/** Si un número, leído en euskera, acaba en consonante (bat, bost, hamar, ehun) y pide la -e- de unión. */
export function acabaEnConsonante(numero: number): boolean {
  const n = numero % 100;
  if (n === 0) return numero % 1000 !== 0; // …ehun sí; mila no
  const resto = n < 20 ? n : n % 20; // 20, 40, 60, 80 son hogei, berrogei…: acaban en vocal
  return resto !== 0 && CON_E.has(resto);
}

/** Sufijo de «de» para un año: 1928ko, 1921eko, 1930eko (hogeita hamar), 1900eko (ehun). */
export function sufijoAnyo(anyo: number): 'ko' | 'eko' {
  return acabaEnConsonante(anyo) ? 'eko' : 'ko';
}

/**
 * Declina los números de los textos de la interfaz en euskera, escritos con la
 * -e- opcional como manda la costumbre ante lo desconocido: «{year}(e)an» con
 * 2026 → «2026an», con 1921 → «1921ean»; «11(e)tik» → «11tik». Lo que no es un
 * número («{user}(e)k») se queda como está: no se sabe cómo acaba un nombre.
 */
export function declinaNumeros(texto: string): string {
  return texto.replace(/(\d+)\(e\)/g, (_, n: string) => (acabaEnConsonante(Number(n)) ? `${n}e` : n));
}

/** Quita los marcadores de ICU: «1928(e)ko» → «1928ko», «11(a)» → «11». */
function limpiaEuskera(s: string): string {
  return s
    .replace(/(\d+)\(e\)ko/g, (_, y: string) => `${y}${sufijoAnyo(Number(y))}`)
    .replace(/\((?:a|e)\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export type FormateadorFecha = { format(fecha: Date): string };

/** Como `new Intl.DateTimeFormat(locale, opciones)`, pero con el euskera bien escrito. */
export function fechaFmt(locale: string, opciones: Intl.DateTimeFormatOptions = {}): FormateadorFecha {
  const intl = new Intl.DateTimeFormat(locale, opciones);
  if (!/^eu\b/i.test(locale)) return intl;

  const { weekday, hour, minute, ...resto } = opciones;
  const conHora = hour !== undefined || minute !== undefined;
  // Sin día de la semana ni hora basta con limpiar lo que da ICU.
  if (!weekday && !conHora) return { format: (f) => limpiaEuskera(intl.format(f)) };

  const tz = opciones.timeZone;
  const tieneFecha = ['year', 'month', 'day', 'dateStyle'].some((k) => k in resto);
  const fecha = tieneFecha ? new Intl.DateTimeFormat(locale, resto) : null;
  const dia = weekday ? new Intl.DateTimeFormat(locale, { weekday, timeZone: tz }) : null;
  const reloj = conHora
    ? new Intl.DateTimeFormat(locale, { hour: hour ?? '2-digit', minute: minute ?? '2-digit', hourCycle: 'h23', timeZone: tz })
    : null;
  return {
    format(f) {
      const trozos = [dia?.format(f), fecha && limpiaEuskera(fecha.format(f))].filter(Boolean).join(', ');
      return reloj ? (trozos ? `${trozos}, ${reloj.format(f)}` : reloj.format(f)) : trozos;
    },
  };
}
