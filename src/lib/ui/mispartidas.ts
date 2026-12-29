import { aviso } from './partida';
/**
 * «Con tu cuenta» en /games (lib/partidas.ts): cifras de cada juego, insignias
 * y la clasificación de la semana con la gente que sigues. La página es
 * estática; esto pide /api/me/games y, sin sesión (401), muestra el aviso de invitado.
 * Todo con textContent: los nombres de usuario no se pintan como HTML.
 */
type Cifras = { jugadas: number; aciertos: number; racha: number; mejorRacha: number; media: number | null; mejor: number | null };
type Datos = {
  cifras: Record<string, Cifras>;
  insignias: string[];
  clasificacion: { username: string; puntos: number; aciertos: number; intentos: number; yo: boolean }[];
};

const JUEGOS = ['fotograma', 'clasicos', 'reparto', 'cronologia', 'anyo', 'nota'];
const INSIGNIAS = ['debut', 'semana', 'primera', 'ojo', 'reparto', 'cronista', 'anyo', 'nota'];

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, clase = '', texto = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto) e.textContent = texto;
  return e;
};

export async function misPartidas(root: HTMLElement | null): Promise<void> {
  if (!root) return;
  let d: Datos;
  try {
    const r = await fetch('/api/me/games');
    if (r.status === 401) return aviso('guest');
    if (!r.ok) return aviso('failed');
    d = (await r.json()) as Datos;
  } catch {
    return aviso('failed');
  }
  aviso('member');
  const T = JSON.parse(root.dataset.t!) as Record<string, string>;
  const coma = (n: number) => String(n).replace('.', root.dataset.lang === 'en' ? '.' : ',');

  // Cifras: una fila por juego jugado.
  const cuerpo = root.querySelector('[data-cifras]')!;
  const filas = JUEGOS.filter((g) => d.cifras[g]?.jugadas).map((g) => {
    const c = d.cifras[g];
    const tr = el('tr', 'border-t border-ink/30');
    // Año y Nota no se aciertan o fallan: enseñan media y mejor marca.
    const celdas =
      g === 'anyo'
        ? [c.jugadas, `${T['games.average']} ${coma(c.media ?? 0)}`, `${T['games.best']} ${c.mejor ?? 0}`]
        : g === 'nota'
          ? [c.jugadas, '', `${T['games.best']} ${c.mejor ?? 0}`]
          : [c.jugadas, `${c.aciertos}`, `${c.racha} · ${c.mejorRacha}`];
    tr.append(el('th', 'py-2 pr-3 text-left font-normal text-ink', T[`games.${g}`]), ...celdas.map((v) => el('td', 'py-2 pr-3 text-right', String(v))));
    return tr;
  });
  root.querySelector('table')!.hidden = !filas.length;
  root.querySelector<HTMLElement>('[data-empty]')!.hidden = !!filas.length;
  cuerpo.replaceChildren(...filas);

  // Insignias: todas, las ganadas en tinta y las demás atenuadas.
  const lista = root.querySelector('[data-insignias]')!;
  const ganadas = new Set(d.insignias);
  lista.replaceChildren(
    ...INSIGNIAS.map((i) => {
      const li = el('li', `border p-3 ${ganadas.has(i) ? 'border-ink border-l-4 border-l-ochre bg-surface' : 'border-ink/30 text-muted'}`);
      li.append(el('span', 'block font-display text-body-lg', T[`games.badge.${i}`]), el('span', 'block font-mono text-meta-data', T[`games.badgeDesc.${i}`]));
      if (!ganadas.has(i)) li.setAttribute('aria-disabled', 'true');
      return li;
    }),
  );

  // Clasificación de la semana.
  const ol = root.querySelector('[data-ranking]')!;
  const perfil = root.dataset.perfil!;
  ol.replaceChildren(
    ...d.clasificacion.map((f, n) => {
      const li = el('li', `grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-3 border-t border-ink/30 py-2 ${f.yo ? 'font-bold' : ''}`);
      const a = el('a', '', `@${f.username}`);
      a.href = perfil.replace('__', encodeURIComponent(f.username));
      const quien = el('span', 'break-words');
      quien.append(a);
      if (f.yo) quien.append(` (${T['games.you']})`);
      li.append(el('span', 'text-muted', String(n + 1)), quien, el('span', 'text-right', T['games.pointsN'].replace('{n}', String(f.puntos))));
      return li;
    }),
  );
  root.querySelector<HTMLElement>('[data-solo]')!.hidden = d.clasificacion.some((f) => !f.yo);
  root.hidden = false;
  if (location.hash === '#ranking') root.scrollIntoView();
}
