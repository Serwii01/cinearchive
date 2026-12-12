/**
 * Conecta un formulario de filtros con su lista (la lógica pura está en
 * lib/filtros.ts). El formulario lleva campos con `name` (q, decada, orden…);
 * cada elemento de la lista, sus data-* (search, year, title, alta…) y un
 * data-idx con su posición de partida. Sin JavaScript se ve la lista entera.
 */
import { pasa, comparador, leerUrl, escribirUrl } from '../filtros';

export interface MontarFiltros {
  form: HTMLFormElement | null;
  /** El contenedor cuyos hijos se filtran y se reordenan. */
  lista: HTMLElement | null;
  /** Prefijo en la URL, para dos listas en la misma página. */
  prefijo: string;
  contador?: HTMLElement | null;
  vacio?: HTMLElement | null;
  limpiar?: HTMLElement | null;
}

export function montarFiltros({ form, lista, prefijo, contador, vacio, limpiar }: MontarFiltros): void {
  if (!form || !lista) return;
  const celdas = Array.from(lista.children) as HTMLElement[];
  const campos = Array.from(form.elements)
    .map((e) => (e as HTMLInputElement).name)
    .filter((n): n is string => !!n);
  const campo = (n: string) => form.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement | null;
  // Lo que trae cada campo de entrada: el orden por defecto no se escribe en la URL.
  const porDefecto = Object.fromEntries(campos.map((n) => [n, campo(n)?.value ?? '']));

  const aplicar = (guardar = true) => {
    const v = Object.fromEntries(campos.map((n) => [n, campo(n)?.value ?? '']));
    const { orden = '', ...filtros } = v;
    let visibles = 0;
    for (const c of celdas) {
      const ok = pasa(c.dataset, filtros);
      c.hidden = !ok;
      if (ok) visibles++;
    }
    // Reordenar moviendo los nodos: así la rejilla .ruled sigue cuadrando.
    if ('orden' in v) {
      const cmp = comparador(orden);
      const ordenadas = celdas.slice().sort((a, b) => cmp(a.dataset, b.dataset));
      lista.append(...ordenadas);
    }
    if (contador) contador.textContent = String(visibles);
    vacio?.classList.toggle('hidden', visibles !== 0);
    const filtrando = Object.entries(filtros).some(([, x]) => x) || orden !== (porDefecto.orden ?? '');
    limpiar?.classList.toggle('hidden', !filtrando);
    if (guardar) history.replaceState(history.state, '', escribirUrl(new URL(location.href), v, prefijo, porDefecto));
  };

  const inicial = leerUrl(new URLSearchParams(location.search), campos, prefijo);
  for (const n of campos) {
    const el = campo(n);
    if (el && inicial[n]) el.value = inicial[n];
  }
  aplicar(false);

  form.addEventListener('input', () => aplicar());
  form.addEventListener('change', () => aplicar());
  form.addEventListener('submit', (e) => e.preventDefault());
  // El reset vacía los campos después del evento: se aplica en el siguiente turno.
  form.addEventListener('reset', () => setTimeout(() => aplicar()));
}
