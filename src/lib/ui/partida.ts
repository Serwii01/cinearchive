import type { Juego } from '../partidas';

export function aviso(tipo: 'guest' | 'member' | 'failed' | 'saved' | 'conflict') {
  const box = document.querySelector<HTMLElement>('[data-game-account]');
  if (!box) return;
  box.querySelector('[data-message]')!.textContent = box.querySelector<HTMLTemplateElement>('[data-' + tipo + ']')!.content.textContent;
  box.querySelector<HTMLElement>('[data-enter]')!.hidden = tipo !== 'guest';
  box.querySelector<HTMLElement>('[data-standings]')!.hidden = tipo === 'guest' || tipo === 'failed' || tipo === 'conflict';
  box.hidden = false;
}

type Cuenta = { authenticated: boolean; userId?: string; revision: number; day: number; state?: unknown; stats: { best: number } };

// En páginas estáticas se resuelve primero la sesión. Nunca se importa la partida
// del navegador de un invitado a la cuenta de otra persona en el mismo equipo.
export function partida(game: Juego, lang: string, endless = false) {
  let cuenta: Cuenta | undefined;
  const memoria = new Map<string, unknown>();
  const inicio = async () => {
    try {
      const r = await fetch('/api/me/games?game=' + game, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error();
      cuenta = await r.json() as Cuenta;
      aviso(cuenta.authenticated ? 'member' : 'guest');
    } catch { aviso('failed'); }
  };

  function lee<T>(key: string, fallback: T): T {
    if (memoria.has(key)) return memoria.get(key) as T;
    if (cuenta?.authenticated && !endless) {
      if (key.includes(':stats:')) return cuenta.stats as T;
      if (game === 'nota') return cuenta.stats.best as T;
      return key.endsWith(':' + cuenta.day) ? (cuenta.state as T ?? fallback) : fallback;
    }
    if (!cuenta) return fallback;
    try {
      return JSON.parse(localStorage.getItem(localKey(key)) ?? 'null') ?? fallback;
    } catch { return fallback; }
  }
  const localKey = (key: string) => cuenta?.userId ? key + ':' + cuenta.userId : key;
  let cola = Promise.resolve();
  let conflicto = false;
  function guarda(key: string, value: unknown) {
    memoria.set(key, value);
    const userId = cuenta?.userId;
    if (!cuenta) return;
    if (!userId || endless) {
      try { localStorage.setItem(localKey(key), JSON.stringify(value)); } catch { /* modo privado */ }
      return;
    }
    if (key.includes(':stats:') || game === 'nota') return;
    const day = Number(key.split(':').at(-1));
    const state = structuredClone(value);
    // Enviar en orden incluso al arrastrar varias tarjetas consecutivas.
    cola = cola.then(async () => {
      if (conflicto) return;
      const revision = cuenta!.revision;
      const r = await fetch('/api/me/games', {
        method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ userId, game, lang, state, day, revision }),
      });
      if (r.status === 409 || r.status === 401) conflicto = true;
      if (!r.ok) throw new Error();
      cuenta!.revision++;
      aviso('saved');
    }).catch(() => aviso(conflicto ? 'conflict' : 'failed'));
  }
  return { inicio, lee, guarda, usuario: () => cuenta?.userId };
}
