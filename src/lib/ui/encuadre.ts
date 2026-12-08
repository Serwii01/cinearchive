/**
 * Deja a la vista la zona de juego (la imagen o el reparto y el campo de
 * respuesta) cuando no cabe: en una pantalla de portátil la cabecera de la web
 * y la del juego empujaban el campo por debajo del borde, y había que subir a
 * ver la imagen y bajar a escribir en cada intento. Solo navegador.
 */
export function encuadra(zona: Element | null, hasta: Element | null): void {
  if (!zona || !hasta) return;
  const arriba = zona.getBoundingClientRect().top;
  const abajo = hasta.getBoundingClientRect().bottom;
  if (arriba >= 0 && abajo <= window.innerHeight) return;
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: window.scrollY + arriba - 12, behavior: quieto ? 'auto' : 'smooth' });
}
