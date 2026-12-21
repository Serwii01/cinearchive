/**
 * Iconos pequeños en SVG, con el mismo trazo que la lupa y la campana de la
 * cabecera. Para los sitios donde antes había un emoji: Sergio no quiere
 * emojis en la web, y además cada móvil los pinta a su manera.
 * Vale en el servidor (set:html) y en los scripts del cliente.
 */
export const LOCK_SVG =
  '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" style="display:inline-block;vertical-align:-1px"><rect x="4" y="11" width="16" height="10"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';

/** Corazón de «me gusta»: relleno cuando ya te gusta. */
export const heartSvg = (lleno: boolean) =>
  `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="${lleno ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7.5-4.6-9.5-9.3C1.2 8.6 3.2 5 6.6 5c2.1 0 3.6 1.2 5.4 3.2C13.8 6.2 15.3 5 17.4 5c3.4 0 5.4 3.6 4.1 6.7C19.5 16.4 12 21 12 21z"></path></svg>`;

/**
 * Voto a favor del foro: flecha de trazo recto. El relleno lo pone el CSS
 * (.forum-vote[aria-pressed=true]), así votar no tiene que cambiar el SVG.
 */
export const VOTE_SVG =
  '<svg aria-hidden="true" class="forum-vote-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"><path d="M12 3.5 4 12.5h4.75V20.5h6.5V12.5H20z"></path></svg>';

// El dibujo y el color dependen de la interfaz, no de la fuente del dispositivo.
// Solo se insertan trazados constantes, nunca texto procedente de la web o del usuario.
const paths = {
  external: 'M5 19 19 5M6 5h13v13',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  play: 'M6 4v16l13-8Z',
  menu: 'M2 5h20M2 12h20M2 19h20',
  close: 'M5 5l14 14M19 5 5 19',
  reply: 'M9 4 2 11l7 7M3 11h12q6 0 6 6v3',
  music: 'M10 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM10 18V3q1 5 8 6',
  width: 'M2 12h20M8 6l-6 6 6 6M16 6l6 6-6 6',
  star: 'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z',
  left: 'M21 12H3M11 4l-8 8 8 8',
  right: 'M3 12h18M13 4l8 8-8 8',
  check: 'M3 12l6 6L21 5',
  again: 'M20 5v6h-6M20 11a8 8 0 1 0-1 6',
  plus: 'M3 12h18M12 3v18',
  live: 'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z',
  up: 'M12 21V3M4 11l8-8 8 8',
  down: 'M12 3v18M4 13l8 8 8-8',
  diamond: 'M12 3 21 12 12 21 3 12Z',
  actor: 'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM4 11h16M12 11v4l-5 7M12 15l5 7',
  chair: 'M5 2v20M5 13h14v9M5 6h10',
  table: 'M2 8h20v4H2ZM5 12v9M19 12v9',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10',
  panel: 'M2 4h20v14H2ZM6 18v4M18 18v4',
  lamp: 'M8 3h8l4 10H4ZM12 13v8M7 21h10',
  plant: 'M6 15h12l-2 7H8ZM12 15V8Q12 2 21 2q0 8-9 8M12 13Q3 13 3 5q9 0 9 8',
};

export const externalPath = paths.external;

export function iconSvg(name: keyof typeof paths): string {
  const fill = name === 'star' || name === 'play' || name === 'diamond' || name === 'live';
  return `<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="display:inline-block;vertical-align:-.125em"><path d="${paths[name]}"></path></svg>`;
}

/** Una sola imagen para que las cinco posiciones no se separen al cambiar de línea. */
export function ratingSvg({ full, half }: { full: number; half: boolean }): string {
  const stars = Array.from({length:5}, (_,i) => {
    const dim = i >= full ? ' class="text-outline-variant"' : '';
    const left = half && i === full ? '<path d="M12 2v16l-6.2 3.5 1.2-7-5-5 7-1Z"/>' : '';
    return `<g transform="translate(${i * 24} 0)"><path${dim} d="${paths.star}"/>${left}</g>`;
  });
  return `<svg aria-hidden="true" width="5em" height="1em" viewBox="0 0 120 24" fill="currentColor" style="display:inline-block;vertical-align:-.125em;max-width:100%">${stars.join('')}</svg>`;
}
