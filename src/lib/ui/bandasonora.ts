/**
 * Banda sonora en la ficha de película (lib/soundtrack.ts). La ficha ya trae
 * enlaces de BÚSQUEDA en cada sitio, que funcionan sin esperar a nada; al
 * llegar a la sección se pide /api/soundtrack y los que tengan álbum
 * identificado pasan a ser enlaces DIRECTOS (en ocre), con el nombre del álbum bajo el compositor.
 *
 * El bloque lleva `data-src` y `data-t` ({ open }); cada enlace,
 * `data-bso-k` (spotify, apple, deezer, youtube, discogs, rym) y `data-name`.
 */
type Respuesta = { album: string | null; escuchar: Record<string, string>; disco: Record<string, string> };
type Textos = { open: string };

export function cargaBandaSonora(bloque: HTMLElement | null): void {
  if (!bloque?.dataset.src) return;
  const T = JSON.parse(bloque.dataset.t || '{}') as Textos;
  const pide = async () => {
    try {
      const r = await fetch(bloque.dataset.src!, { headers: { accept: 'application/json' } });
      if (!r.ok) return; // se quedan las búsquedas
      const d = (await r.json()) as Respuesta;
      const directos = { ...d.escuchar, ...d.disco };
      // Solo se aceptan enlaces https a los sitios esperados.
      const fiable = /^https:\/\/(open\.spotify\.com|music\.apple\.com|www\.deezer\.com|music\.youtube\.com|www\.discogs\.com|rateyourmusic\.com)\//;
      bloque.querySelectorAll<HTMLAnchorElement>('[data-bso-k]').forEach((a) => {
        const url = directos[a.dataset.bsoK!];
        if (!url || !fiable.test(url)) return;
        a.href = url;
        a.title = (T.open || '').replace('{s}', a.dataset.name ?? '');
        a.dataset.directo = '';
      });
      const album = bloque.querySelector<HTMLElement>('[data-bso-album]');
      if (album && d.album) {
        // La tarjeta ya se titula «Banda sonora»: aquí basta el nombre del disco.
        album.textContent = d.album;
        album.hidden = false;
      }
    } catch {
      /* sin red: se quedan las búsquedas */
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
    obs.observe(bloque);
  } else void pide();
}
