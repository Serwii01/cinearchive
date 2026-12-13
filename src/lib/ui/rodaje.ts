import type { Leccion } from '../aprendizaje';

export type TomaBus = 0 | 1;
export const duracion = 4;
// Puntos de comparación donde ya se aprecia la consecuencia de cada decisión.
export const instanteClave: Record<Leccion, number> = {
  camera: 2.4,
  script: 4,
  edit: 1.8,
  lighting: 1.8,
  sound: 2.3,
  staging: 2.2,
  meaning: 3,
};
const rampa = (t: number, comienzo: number, fin: number) => {
  const x = Math.max(0, Math.min(1, (t - comienzo) / (fin - comienzo)));
  return x * x * (3 - 2 * x);
};

// Una única referencia de tiempo permite comparar las dos decisiones sin mover el cursor.
export function instanteBus(id: Leccion, toma: TomaBus, t: number) {
  const interior = t >= 2;
  const plano =
    id === 'meaning'
      ? toma === 0
        ? interior
          ? 'lector'
          : 'fichar'
        : interior
          ? 'asientos'
          : 'calle'
      : id === 'sound' && interior
        ? 'lector'
        : id === 'lighting' || (id === 'camera' && toma === 1) || (id === 'edit' && t < 1 + toma)
          ? 'rostro'
          : 'calle';
  const delante = id === 'staging';
  const sube = id === 'script' && toma === 0;
  const movimiento = rampa(t, 0.25, 1.8);
  const x = delante
    ? 90 + movimiento * (toma ? 250 : 150)
    : id === 'script'
      ? 350 + movimiento * (sube ? 132 : -130)
      : 150;
  const pasos = delante ? (toma ? 6 : 4) : id === 'script' ? (sube ? 4 : 3) : 0;
  const zancada = Math.sin(movimiento * pasos * Math.PI);
  return {
    plano,
    x,
    rosa: delante ? 240 : id === 'script' ? 142 : 230,
    mostrarRosa: delante || id === 'script' || id === 'meaning',
    opacidad: sube ? 1 - rampa(t, 1.53, 1.88) : 1,
    altura: (sube ? -50 * rampa(t, 1.22, 1.8) : 0) - 4 * zancada ** 2,
    giro: id === 'script' && !sube ? -1 : 1,
    paso: zancada * 19,
    salida: delante ? 0 : 490 * (Math.max(0, t - 2) / 2) ** 2,
    cierre: delante ? 0 : rampa(t, 1.8, 2.15),
    ojos: rampa(t, 1.42, 1.58),
    silueta: id === 'lighting' && toma === 0,
    tarjeta: rampa(interior ? t - 2 : t, 0.2, 1.55),
    sonido: t < 1 + 2 * toma ? 'calle' : 'billete',
  };
}
