import { fechaFmt } from '../fechas';
/**
 * Banda sonora en la ficha de película (lib/soundtrack.ts). La ficha ya trae
 * el compositor y enlaces de BÚSQUEDA en cada sitio, que funcionan sin esperar
 * a nada; al llegar al recuadro se pide /api/soundtrack y:
 *  - los sitios con álbum identificado pasan a enlace DIRECTO (`data-directo`,
 *    que la leyenda del pie explica: cuadro ocre);
 *  - se rellena la ficha del disco: título, portada, intérpretes, fecha,
 *    sello, cortes con su duración y la lista de cortes;
 *  - al pie, de dónde salen los datos.
 * Todo con textContent: nada de lo que llega de fuera se pinta como HTML.
 *
 * El bloque lleva `data-src` y `data-t` (textos y `locale`); cada enlace,
 * `data-bso-k` (spotify, apple, deezer, youtube, discogs, rym) y `data-name`.
 */
type Corte = { n: number; titulo: string; dur: number | null; dz?: number; muestra?: string };
type Ficha = {
  portada: string | null;
  fecha: string | null;
  sello: string | null;
  artistas: string[];
  cortes: Corte[];
  duracion: number | null;
  fuente: 'deezer' | 'apple' | 'discogs';
};
type Respuesta = {
  album: string | null;
  escuchar: Record<string, string>;
  disco: Record<string, string>;
  ficha?: Ficha | null;
  fuentes?: string[];
};
type Textos = {
  locale: string;
  open: string;
  coverAlt: string;
  sources: string;
  dataFrom: string;
  notFound: string;
  and: string;
  play?: string;
  stop?: string;
  composers?: string[];
};

// Los fragmentos de Apple van directos; los de Deezer, por /api/soundtrack/muestra.
const MUESTRA_APPLE = /^https:\/\/audio-ssl\.itunes\.apple\.com\//;

/** Triángulo (escuchar) o cuadrado (parar), en SVG: sin emojis ni fuentes de iconos. */
function icono(parar: boolean): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 10 10');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'h-2.5 w-2.5 fill-current');
  const forma = document.createElementNS(ns, parar ? 'rect' : 'path');
  if (parar) {
    forma.setAttribute('x', '1');
    forma.setAttribute('y', '1');
    forma.setAttribute('width', '8');
    forma.setAttribute('height', '8');
  } else forma.setAttribute('d', 'M2 1 L9 5 L2 9 Z');
  svg.append(forma);
  return svg;
}

/**
 * Un solo <audio> para toda la lista: al pulsar otro corte, el anterior se
 * para. El audio no se pide hasta pulsar (preload none): nada sale hacia
 * Deezer ni Apple por solo abrir la ficha.
 */
function reproductor(T: Textos) {
  let audio: HTMLAudioElement | null = null;
  let activo: { boton: HTMLButtonElement; titulo: string } | null = null;
  const marca = (boton: HTMLButtonElement, titulo: string, sonando: boolean) => {
    boton.replaceChildren(icono(sonando));
    boton.setAttribute('aria-pressed', String(sonando));
    boton.setAttribute('aria-label', (sonando ? T.stop : T.play)?.replace('{s}', titulo) ?? titulo);
  };
  const para = () => {
    audio?.pause();
    if (activo) marca(activo.boton, activo.titulo, false);
    activo = null;
  };
  return (c: Corte): HTMLButtonElement | null => {
    const src = c.dz ? `/api/soundtrack/muestra?dz=${c.dz}` : c.muestra && MUESTRA_APPLE.test(c.muestra) ? c.muestra : null;
    if (!src || !T.play) return null;
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'flex h-5 w-5 items-center justify-center border border-ink text-ink hover:bg-ink hover:text-background';
    marca(boton, c.titulo, false);
    boton.addEventListener('click', () => {
      const era = activo?.boton === boton;
      para();
      if (era) return;
      if (!audio) {
        audio = new Audio();
        audio.preload = 'none';
        audio.addEventListener('ended', para);
        audio.addEventListener('error', para);
      }
      audio.src = src;
      activo = { boton, titulo: c.titulo };
      marca(boton, c.titulo, true);
      audio.play().catch(para);
    });
    return boton;
  };
}

const NOMBRES: Record<string, string> = { wikidata: 'Wikidata', deezer: 'Deezer', apple: 'Apple Music', discogs: 'Discogs' };
// Solo enlaces https a los sitios esperados y portadas de los servidores que admite la CSP.
const FIABLE = /^https:\/\/(open\.spotify\.com|music\.apple\.com|www\.deezer\.com|music\.youtube\.com|www\.discogs\.com|rateyourmusic\.com)\//;
const PORTADA = /^https:\/\/(cdn-images\.dzcdn\.net|e-cdns-images\.dzcdn\.net|is\d+-ssl\.mzstatic\.com|i\.discogs\.com)\//;

/** «Wikidata, Deezer y Apple Music». */
function lista(xs: string[], y: string): string {
  return xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')}${y}${xs[xs.length - 1]}`;
}

/** Para comparar nombres: «Jeong Jae-il» y «Jeong Jaeil» son el mismo. */
const clave = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** 154 → «2:34». */
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function fecha(f: string, locale: string): string {
  if (/^\d{4}$/.test(f)) return f;
  const d = new Date(`${f}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? f.slice(0, 4) : fechaFmt(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(d);
}

export function cargaBandaSonora(bloque: HTMLElement | null): void {
  if (!bloque?.dataset.src) return;
  const T = JSON.parse(bloque.dataset.t || '{}') as Textos;
  const $ = <E extends HTMLElement>(sel: string) => bloque.querySelector<E>(sel);
  const estado = $('[data-bso-estado]');

  const campo = (nombre: string, valor: string | null) => {
    const caja = $(`[data-bso-campo="${nombre}"]`);
    const dd = caja?.querySelector('dd');
    if (!caja || !dd || !valor) return;
    dd.textContent = valor;
    caja.hidden = false;
  };

  const pinta = (d: Respuesta) => {
    // Enlaces directos.
    const directos = { ...d.escuchar, ...d.disco };
    bloque.querySelectorAll<HTMLAnchorElement>('[data-bso-k]').forEach((a) => {
      const url = directos[a.dataset.bsoK!];
      if (!url || !FIABLE.test(url)) return;
      a.href = url;
      a.title = (T.open || '').replace('{s}', a.dataset.name ?? '');
      a.dataset.directo = '';
    });

    if (!d.album) {
      if (estado) estado.textContent = T.notFound;
      return;
    }
    const titulo = $('[data-bso-album]');
    if (titulo) {
      titulo.textContent = d.album;
      titulo.hidden = false;
    }
    estado?.remove();

    const f = d.ficha;
    if (f) {
      const caja = $('[data-bso-portada]');
      const img = caja?.querySelector('img');
      if (caja && img && f.portada && PORTADA.test(f.portada)) {
        img.src = f.portada;
        img.alt = T.coverAlt.replace('{s}', d.album);
        img.addEventListener('error', () => (caja.hidden = true), { once: true });
        caja.hidden = false;
      }
      // Intérpretes solo si dicen algo más que «Música» (casi siempre es el compositor).
      const yaDicho = new Set((T.composers ?? []).map(clave));
      const otros = f.artistas.filter((a) => !yaDicho.has(clave(a)));
      campo('artistas', otros.length ? f.artistas.join(', ') : null);
      campo('fecha', f.fecha ? fecha(f.fecha, T.locale) : null);
      campo('sello', f.sello);
      const n = f.cortes.length;
      campo('cortes', n ? String(n) : null);
      campo('duracion', f.duracion ? `${Math.round(f.duracion / 60)} min` : null);
      // Las casillas van de dos en dos: si falta un dato (Apple no da sello),
      // la última se estira para no dejar un hueco en la cuadrícula.
      const medias = [...bloque.querySelectorAll<HTMLElement>('[data-bso-campo]')].filter((c) => !c.hidden && !c.classList.contains('col-span-2'));
      if (medias.length % 2) medias[medias.length - 1].classList.add('col-span-2');

      const plegable = $<HTMLDetailsElement>('[data-bso-lista]');
      const ol = plegable?.querySelector('ol');
      if (plegable && ol && n) {
        const boton = reproductor(T);
        const conMuestras = f.cortes.some((c) => c.dz || c.muestra);
        const filas = f.cortes.map((c) => {
          const li = document.createElement('li');
          li.className = `grid ${conMuestras ? 'grid-cols-[1.25rem_2rem_1fr_auto]' : 'grid-cols-[2.25rem_1fr_auto]'} items-center gap-2 py-1`;
          if (conMuestras) li.append(boton(c) ?? document.createElement('span'));
          const num = document.createElement('span');
          num.className = 'text-muted';
          num.textContent = String(c.n).padStart(2, '0');
          const nom = document.createElement('span');
          nom.className = 'text-ink';
          nom.textContent = c.titulo;
          const dur = document.createElement('span');
          dur.className = 'text-muted';
          dur.textContent = c.dur ? mmss(c.dur) : '';
          li.append(num, nom, dur);
          return li;
        });
        ol.replaceChildren(...filas);
        plegable.hidden = false;
      }
    }

    // Al pie: con qué se identificó el disco y de dónde es la ficha.
    const pie = $('[data-bso-fuentes]');
    const fuentes = (d.fuentes ?? []).map((x) => NOMBRES[x]).filter(Boolean);
    const partes = [
      fuentes.length ? T.sources.replace('{s}', lista(fuentes, T.and)) : '',
      f ? T.dataFrom.replace('{s}', NOMBRES[f.fuente] ?? f.fuente) : '',
    ].filter(Boolean);
    if (pie && partes.length) {
      pie.textContent = partes.join(' ');
      pie.hidden = false;
    }
  };

  const pide = async () => {
    try {
      const r = await fetch(bloque.dataset.src!, { headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      pinta((await r.json()) as Respuesta);
    } catch {
      // Sin red o sin respuesta: se quedan las búsquedas, que ya funcionan.
      if (estado) estado.textContent = T.notFound;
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
