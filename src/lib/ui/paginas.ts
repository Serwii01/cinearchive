/**
 * Paginación en el navegador para listas largas ya pintadas (reparto completo
 * de una ficha, filmografía de una persona): enseña una página de elementos y
 * oculta el resto, con «Anterior · Página n de total · Siguiente». Solo
 * navegador. Las páginas se calculan aparte (paginaDe, con tests).
 */

/** Total de páginas y la página válida más cercana. Pura (tiene tests). */
export function paginaDe(total: number, porPagina: number, pedida: number): { pagina: number; paginas: number } {
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  return { pagina: Math.min(Math.max(1, pedida), paginas), paginas };
}

export interface Paginador {
  /** Vuelve a la primera página con otra lista (tras ordenar o filtrar). */
  pon(items: HTMLElement[]): void;
}

export function paginador(o: {
  items: HTMLElement[];
  porPagina: number;
  nav: HTMLElement;
  T: { prev: string; next: string; pageOf: string };
  /** Adónde llevar la vista al cambiar de página (el principio de la lista). */
  arriba?: HTMLElement;
}): Paginador {
  let items = o.items;
  let actual = 1;
  const boton = (texto: string, al: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'label border border-ink px-3 py-2 transition-colors hover:bg-ink hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink';
    b.textContent = texto;
    b.addEventListener('click', al);
    return b;
  };
  function ir(n: number, mover = false) {
    const { pagina, paginas } = paginaDe(items.length, o.porPagina, n);
    actual = pagina;
    const desde = (pagina - 1) * o.porPagina;
    items.forEach((el, i) => (el.hidden = i < desde || i >= desde + o.porPagina));
    o.nav.hidden = paginas <= 1;
    const ant = boton(`← ${o.T.prev}`, () => ir(actual - 1, true));
    ant.disabled = pagina === 1;
    const sig = boton(`${o.T.next} →`, () => ir(actual + 1, true));
    sig.disabled = pagina === paginas;
    const txt = document.createElement('span');
    txt.className = 'font-mono text-meta-data text-muted';
    txt.textContent = o.T.pageOf.replace('{n}', String(pagina)).replace('{total}', String(paginas));
    o.nav.replaceChildren(ant, txt, sig);
    if (mover && o.arriba && o.arriba.getBoundingClientRect().top < 0) o.arriba.scrollIntoView({ block: 'start' });
  }
  ir(1);
  return {
    pon(nuevos) {
      items = nuevos;
      ir(1);
    },
  };
}
