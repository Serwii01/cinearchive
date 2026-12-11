/**
 * Pone al día la barra amarilla en las páginas prerenderizadas: la suya es la
 * del día en que se compiló y no vería la tanda del jueves (ver
 * /api/teletipo). En las del servidor no hace falta y Ticker.astro no carga
 * esto. Si la petición falla, se queda la barra que había: nada se rompe.
 */
export async function teletipoAlDia(barra: HTMLElement | null): Promise<void> {
  if (!barra) return;
  const lang = barra.dataset.teletipo ?? 'es';
  let items: unknown;
  try {
    const r = await fetch(`/api/teletipo?lang=${encodeURIComponent(lang)}`);
    if (!r.ok) return;
    items = await r.json();
  } catch {
    return;
  }
  if (!Array.isArray(items) || items.length === 0) return;
  const textos = items.map(String);
  if (textos.join('\n') === barra.dataset.items) return; // ya estaba al día

  const grupos = barra.querySelectorAll<HTMLElement>('.marquee__group');
  for (const grupo of grupos) {
    // Se copia la clase del primer elemento para no repetir aquí el estilo.
    const clase = grupo.firstElementChild?.className ?? '';
    const sepClase = grupo.firstElementChild?.lastElementChild?.className ?? '';
    grupo.replaceChildren(
      ...textos.map((texto) => {
        const el = document.createElement('span');
        el.className = clase;
        el.textContent = texto;
        const sep = document.createElement('span');
        sep.className = sepClase;
        sep.textContent = '/';
        el.append(sep);
        return el;
      }),
    );
  }
  barra.dataset.items = textos.join('\n');
}
