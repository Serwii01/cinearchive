/**
 * Apunta en la cuenta el resultado de un reto al terminarlo (lib/partidas.ts).
 * Sin sesión, el servidor contesta 204 y no guarda nada. Va en segundo plano y
 * con keepalive (quien cierra la pestaña nada más acabar no lo pierde); si
 * falla, el juego sigue: las cifras del navegador no dependen de esto.
 */
export function apuntaPartida(game: 'fotograma' | 'reparto' | 'cronologia' | 'anyo' | 'nota', day: number | undefined, solved: boolean, score: number): void {
  fetch('/api/me/games', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ game, day, solved, score }),
    keepalive: true,
  }).catch(() => {});
}
