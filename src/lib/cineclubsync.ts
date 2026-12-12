/**
 * Sincronía del cineclub en el navegador (pura, con tests). Separada de
 * cineclub.ts porque esa trae la lista de películas y no hace falta en cliente.
 */

/**
 * Segundos de desfase que se toleran antes de recolocar el vídeo. Menos, y se
 * notarían saltos con cada pequeño atasco de red; más, y en el chat se
 * comentaría una escena que a alguien aún no le ha llegado.
 */
export const DERIVA_MAX = 2.5;

/** Segundos de diferencia entre donde va el vídeo y donde va la sala. */
export function driftSeconds(current: number, target: number): number {
  return Math.abs(current - target);
}

/** Duración como reloj: «5:07», «1:05:07». Para lo que va de película. */
export function reloj(s: number): string {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
  return `${h ? `${h}:` : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(x).padStart(2, '0')}`;
}

/**
 * Lo que falta para la sesión. Con más de un día por delante, los días aparte
 * («6 días 05:01:31»): en horas salía «149:01:31», que no se entiende. El
 * nombre de la unidad lo pone Intl en cada idioma, sin pasar por ui.ts.
 */
export function cuentaAtras(s: number, lang: string): string {
  const d = Math.floor(s / 86400);
  if (d < 1) return reloj(s);
  const resto = s - d * 86400;
  const h = Math.floor(resto / 3600), m = Math.floor((resto % 3600) / 60), x = Math.floor(resto % 60);
  const dias = new Intl.NumberFormat(lang, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(d);
  return `${dias} ${[h, m, x].map((n) => String(n).padStart(2, '0')).join(':')}`;
}
