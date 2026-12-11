/**
 * Cuándo el buscador abre «Personas» en vez de «Películas». Al buscar «kubrick»
 * TMDB devuelve primero documentales que llevan su nombre en el título y
 * Stanley Kubrick quedaba en la segunda pestaña. Se abre Personas si la
 * búsqueda es el apellido (o el nombre completo) de alguien conocido que
 * destaca claramente sobre los demás con ese nombre: «kubrick» o «almodóvar» sí;
 * «rocky» no (es un nombre de pila) y «lynch» tampoco (David, Jane y Lashana
 * están a la par). Sin dependencias: corre en el navegador.
 */

export type PersonaBuscada = { name: string; popularity?: number; votes?: number };

/** Votos mínimos de su película más vista para contar como alguien conocido. */
export const VOTOS_MIN = 1000;
/** Cuánto más popular que el siguiente homónimo tiene que ser. */
export const VENTAJA = 2;

const palabras = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** La búsqueda acaba en su apellido y todas sus palabras están en el nombre. */
function encaja(q: string[], nombre: string[]): boolean {
  if (!q.length || !nombre.length) return false;
  return q[q.length - 1] === nombre[nombre.length - 1] && q.every((w) => nombre.includes(w));
}

/** La persona por la que abrir «Personas», o null si no hay una clara. */
export function personaDestacada<T extends PersonaBuscada>(consulta: string, personas: T[]): T | null {
  const q = palabras(consulta);
  const candidatas = personas.filter((p) => encaja(q, palabras(p.name)));
  if (!candidatas.length) return null;
  const [primera, segunda] = [...candidatas].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
  if ((primera.votes ?? 0) < VOTOS_MIN) return null;
  if (segunda && (primera.popularity ?? 0) < VENTAJA * (segunda.popularity ?? 0)) return null;
  return primera;
}
