import { inicioPlato, leerPlato, type Decorado } from './plato3d';

export const FPS = 24,
  MAX_MARCAS = 8;
export const transiciones = ['smooth', 'linear', 'cut'] as const;
export type Transicion = (typeof transiciones)[number];
export type Paso = { plato: Decorado; segundos: number; modo: Transicion };
export function paso(plato = inicioPlato()): Paso {
  return { plato, segundos: 3, modo: 'smooth' };
}

export function leerToma(datos: string): Paso[] {
  const viejo = leerPlato(datos);
  if (viejo) return [paso(viejo)];
  try {
    const lista = JSON.parse(datos);
    if (!Array.isArray(lista) || !lista.length || lista.length > MAX_MARCAS) return [paso()];
    const toma: Paso[] = [];
    for (const p of lista) {
      const plato = leerPlato(JSON.stringify(p.plato));
      if (
        !plato ||
        !Number.isInteger(p.segundos) ||
        p.segundos < 1 ||
        p.segundos > 8 ||
        !transiciones.includes(p.modo)
      )
        return [paso()];
      toma.push({ plato, segundos: p.segundos, modo: p.modo });
    }
    return toma;
  } catch {
    return [paso()];
  }
}

export function instante(toma: Paso[], i = toma.length - 1) {
  return toma.slice(0, i).reduce((n, p) => n + p.segundos * FPS, 0);
}

// Se mantiene la escala del intérprete y se corrige la altura del asiento
// ajustando la silla al tamaño de la figura.
export function sentar(plato: Decorado, actor: number, silla: number) {
  const o = plato.objetos[actor],
    s = plato.objetos[silla];
  if (o?.tipo !== 'actor' || s?.tipo !== 'chair') return;
  o.x = s.x;
  o.z = s.z;
  o.giro = s.giro;
  o.asiento = 1;
  s.escala = o.escala;
}

export function mirar(plato: Decorado, actor: number, destino: number) {
  const o = plato.objetos[actor],
    d = plato.objetos[destino];
  if (o?.tipo !== 'actor' || actor === destino) return;
  const objetivo = d ?? plato.cam;
  const dx = objetivo.x - o.x,
    dz = objetivo.z - o.z;
  if (Math.hypot(dx, dz) < 0.05) return;
  const angulo = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const giro = ((angulo - o.giro + 540) % 360) - 180;
  o.mirada = Math.round(Math.max(-75, Math.min(75, giro)));
  const ojos = ((1.58 - 0.325 * (o.asiento ?? 0)) * o.escala) / 100;
  const y = d
    ? ((d.tipo === 'actor' ? 1.58 - 0.325 * (d.asiento ?? 0) : centros[d.tipo]) * d.escala) / 100
    : plato.cam.height;
  o.barbilla = Math.round(
    Math.max(-30, Math.min(30, (Math.atan2(y - ojos, Math.hypot(dx, dz)) * 180) / Math.PI)),
  );
}

export function fotograma(toma: Paso[], numero: number): Decorado {
  let f = Math.max(0, Math.round(numero));
  let i = 0;
  while (i < toma.length - 1 && f >= toma[i].segundos * FPS) {
    f -= toma[i].segundos * FPS;
    i++;
  }
  const { plato: a, modo, segundos } = toma[i];
  if (!f || i === toma.length - 1 || modo === 'cut') return a;
  const b = toma[i + 1].plato;
  const u = f / (segundos * FPS);
  const t = modo === 'smooth' ? u * u * (3 - 2 * u) : u;
  const mezcla = (x: number, y: number) => x + (y - x) * t;
  // El paso de 179° a -179° solo recorre dos grados.
  const giro = (x: number, y: number) => ((x + (((y - x + 540) % 360) - 180) * t + 540) % 360) - 180;
  const posicion = (x: Decorado['cam'] | Decorado['objetos'][number], y: typeof x) => ({
    x: mezcla(x.x, y.x),
    z: mezcla(x.z, y.z),
    giro: giro(x.giro, y.giro),
  });
  const c = a.cam,
    d = b.cam;
  return {
    cam: {
      ...posicion(c, d),
      lens: mezcla(c.lens, d.lens),
      height: mezcla(c.height, d.height),
      tilt: mezcla(c.tilt, d.tilt),
      direction: giro(c.direction, d.direction),
      fill: mezcla(c.fill, d.fill),
    },
    objetos: a.objetos.map((o, j) => {
      // Las escenas antiguas conservan el orden. Las copias nuevas tienen identidad propia.
      const fin = o.id ? b.objetos.find((p) => p.id === o.id) : b.objetos[j];
      if (fin?.tipo !== o.tipo) return o;
      const p = { ...o, ...posicion(o, fin), escala: mezcla(o.escala, fin.escala) };
      if (o.tipo !== 'actor') return p;
      p.mirada = mezcla(o.mirada ?? 0, fin.mirada ?? 0);
      p.barbilla = mezcla(o.barbilla ?? 0, fin.barbilla ?? 0);
      // Al sentarse, bajar el cuerpo solo al llegar a la silla. Al levantarse, invertir el orden.
      const origen = o.asiento ?? 0,
        destino = fin.asiento ?? 0;
      const distancia = (Math.hypot(fin.x - o.x, fin.z - o.z) * 100) / o.escala;
      const reserva = origen === destino ? 0 : Math.min(1, 0.6 / (distancia + 0.3));
      const sentarse = destino > origen;
      const marcha =
        reserva === 1 ? 0 : Math.max(0, Math.min(1, (t - (sentarse ? 0 : reserva)) / (1 - reserva)));
      p.asiento = reserva ? Math.max(0, 1 - (sentarse ? 1 - t : t) / reserva) : origen;
      if (reserva && distancia > 0) {
        const avance = reserva === 1 ? t : marcha;
        p.x = o.x + (fin.x - o.x) * avance;
        p.z = o.z + (fin.z - o.z) * avance;
      }
      if (distancia > 0.02 && !p.asiento) {
        const pasos = Math.max(1, Math.round(distancia / 0.58));
        const fase = marcha * pasos * Math.PI;
        const amplitud = Math.min(1, distancia / (pasos * 0.58));
        p.paso = Math.sin(fase) * amplitud;
        p.alza = Math.cos(fase) * Math.min(1, Math.min(marcha, 1 - marcha) * pasos * 4) * amplitud;
      }
      return p;
    }),
  };
}

const centros = { actor: 1.35, table: 0.75, chair: 0.5, box: 0.35, plant: 0.63, lamp: 1, panel: 1.1 };
export function apuntar(plato: Decorado, indice: number) {
  const o = plato.objetos[indice],
    c = plato.cam;
  const x = o.x - c.x,
    z = o.z - c.z,
    distancia = Math.hypot(x, z);
  if (distancia < 0.1) return;
  const y = ((centros[o.tipo] - 0.325 * (o.asiento ?? 0)) * o.escala) / 100;
  c.giro = Math.round((Math.atan2(x, z) * 180) / Math.PI);
  c.tilt = Math.max(-45, Math.min(45, Math.round((Math.atan2(y - c.height, distancia) * 180) / Math.PI)));
}
