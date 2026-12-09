/**
 * Premios y candidaturas (Wikidata, lib/premios.ts) en la ficha de una película
 * o de una persona: se piden al llegar a la sección, para no retrasar la página
 * por una consulta lenta que mucha gente no llega a ver. Compartido por las dos
 * fichas desde el 9-12-2026; antes vivía solo en la de película.
 *
 * La sección lleva `data-src` (la URL de /api/awards) y `data-t` (los textos:
 * wins, noms, showAll); dentro, `[data-premios]` (donde se pinta) y
 * `[data-premios-fuente]` (la nota de la fuente, oculta hasta que hay datos).
 * Si dentro ya hay una lista (el palmarés de la web), la sección se queda
 * aunque Wikidata no tenga nada.
 */
type Premio = { award: string; year: number | null; work?: string };
type Textos = { wins: string; noms: string; showAll: string };

const VISIBLES = 10;

function columna(titulo: string, lista: Premio[], T: Textos): HTMLElement {
  const div = document.createElement('div');
  const h = document.createElement('p');
  h.className = 'label';
  h.textContent = `${titulo} · ${lista.length}`;
  const ul = document.createElement('ul');
  ul.className = 'mt-2 flex flex-col gap-1.5';
  lista.forEach((pr, i) => {
    const li = document.createElement('li');
    li.className = 'text-body-md leading-snug text-ink';
    li.hidden = i >= VISIBLES;
    li.textContent = pr.award;
    const extra = [pr.year, pr.work].filter(Boolean).join(' · ');
    if (extra) {
      const s = document.createElement('span');
      s.className = 'font-mono text-meta-data text-muted';
      s.textContent = ` · ${extra}`;
      li.append(s);
    }
    ul.append(li);
  });
  div.append(h, ul);
  if (lista.length > VISIBLES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'label mt-2 underline decoration-ochre underline-offset-2 hover:text-ochre-dim';
    b.textContent = (T.showAll || '').replace('{n}', String(lista.length));
    b.addEventListener('click', () => {
      ul.querySelectorAll('li').forEach((li) => (li.hidden = false));
      b.remove();
    });
    div.append(b);
  }
  return div;
}

export function cargaPremios(seccion: HTMLElement | null): void {
  if (!seccion?.dataset.src) return;
  const T = JSON.parse(seccion.dataset.t || '{}') as Textos;
  const caja = seccion.querySelector<HTMLElement>('[data-premios]');
  if (!caja) return;
  const hayPalmares = !!seccion.querySelector('ul');
  const sinNada = () => {
    // Sin nada en Wikidata: si tampoco hay palmarés, fuera la sección entera.
    if (hayPalmares) caja.remove();
    else seccion.remove();
  };
  const pide = async () => {
    try {
      const r = await fetch(seccion.dataset.src!);
      if (!r.ok) throw new Error();
      const d = (await r.json()) as { wins: Premio[]; nominations: Premio[] };
      if (!d.wins.length && !d.nominations.length) return sinNada();
      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 gap-6 sm:grid-cols-2';
      if (d.wins.length) grid.append(columna(T.wins, d.wins, T));
      if (d.nominations.length) grid.append(columna(T.noms, d.nominations, T));
      caja.replaceChildren(grid);
      const fuente = seccion.querySelector<HTMLElement>('[data-premios-fuente]');
      if (fuente) fuente.hidden = false;
    } catch {
      sinNada();
    }
  };
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (e) => {
        if (!e.some((x) => x.isIntersecting)) return;
        obs.disconnect();
        void pide();
      },
      { rootMargin: '400px' },
    );
    obs.observe(seccion);
  } else void pide();
}
