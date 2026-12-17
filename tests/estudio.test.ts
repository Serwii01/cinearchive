import { describe, it, expect } from 'vitest';
import { puntoPlano } from '../src/lib/ui/estudio';
import { apuntar, mirar, sentar, fotograma, instante, leerToma, paso } from '../src/lib/ui/secuencia';
import { escena, postura, inicioPlato, leerPlato, limitar, MAX_PIEZAS, piezas } from '../src/lib/ui/plato3d';

describe('Dirección de intérpretes', () => {
  it('sitúa la cadera sobre el asiento y apoya ambos pies en el suelo', () => {
    const s = inicioPlato();
    sentar(s, 0, 1);
    const o = s.objetos[0];
    expect(o).toMatchObject({ x: 1.2, z: 0.3, giro: -32, asiento: 1 });
    const p = postura(o);
    for (const [a, b] of [p.izq, p.der]) {
      expect(0.89 - p.baja - 0.41 * Math.cos(a) - 0.42 * Math.cos(b)).toBeCloseTo(0.06, 5);
      expect(0.41 * Math.sin(a) + 0.42 * Math.sin(b)).toBeCloseTo(0.405, 5);
    }
    mirar(s, 0, -1);
    expect(Math.abs(o.mirada!)).toBeLessThanOrEqual(75);
    expect(o.barbilla).toBeGreaterThan(0);
    expect(leerPlato(JSON.stringify(s))).toEqual(s);
    o.mirada = 90;
    expect(leerPlato(JSON.stringify(s))).toBeNull();
  });
  it('mueve las piernas en oposición y solo se sienta al llegar', () => {
    const a = paso(),
      b = paso();
    a.modo = 'linear';
    sentar(b.plato, 0, 1);
    const andando = fotograma([a, b], 10).objetos[0];
    const p = postura(andando);
    expect(p.izq[0]).not.toEqual(p.der[0]);
    expect(andando.asiento).toBe(0);
    const llegada = fotograma([a, b], 68).objetos[0];
    expect(llegada.x).toBeCloseTo(1.2);
    expect(llegada.asiento).toBeGreaterThan(0);
    expect(llegada.asiento).toBeLessThan(1);
    expect(a.plato.objetos[0].asiento).toBeUndefined();
  });
});

describe('Dirección de la toma', () => {
  it('conserva el plató anterior y descarta duraciones y secuencias inválidas', () => {
    const s = inicioPlato();
    expect(leerToma(JSON.stringify(s))).toEqual([paso(s)]);
    const a = paso();
    a.segundos = -1;
    expect(leerToma(JSON.stringify([a]))).toEqual([paso()]);
    expect(leerToma(JSON.stringify(Array(9).fill(paso())))).toEqual([paso()]);
  });
  it('calcula el fotograma exacto del corte y el giro más corto', () => {
    const a = paso(),
      b = paso(),
      c = paso();
    a.plato.cam.giro = 179;
    b.plato.cam.giro = -179;
    b.modo = 'cut';
    b.segundos = 1;
    c.plato.cam.z = -3;
    const t = [a, b, c];
    expect(instante(t)).toBe(96);
    expect(Math.abs(fotograma(t, 36).cam.giro)).toBe(180);
    expect(fotograma(t, 72)).toEqual(b.plato);
    expect(fotograma(t, 95)).toEqual(b.plato);
    expect(fotograma(t, 96)).toEqual(c.plato);
  });
  it('sigue a cada intérprete aunque otro desaparezca entre marcas', () => {
    const a = paso(),
      b = paso();
    a.plato.objetos = [
      { ...a.plato.objetos[0], id: 'uno', x: 1 },
      { ...a.plato.objetos[0], id: 'dos', x: 2 },
    ];
    b.plato.objetos = [{ ...a.plato.objetos[1], x: 4 }];
    a.modo = 'linear';
    expect(fotograma([a, b], 18).objetos.map((o) => o.x)).toEqual([1, 2.5]);
    a.modo = 'smooth';
    expect(fotograma([a, b], 18).objetos[1].x).toBeCloseTo(2.3125);
    expect(a.plato.objetos[1].x).toBe(2);
  });
  it('apunta hacia la marca elegida sin alterar la óptica', () => {
    const s = inicioPlato();
    s.objetos[0].x = 0;
    s.cam.height = 1.35;
    apuntar(s, 0);
    expect(s.cam).toMatchObject({ giro: 0, tilt: 0, lens: 32 });
  });
});

describe('Plató libre', () => {
  it('proyecta el plano en metros, limita los bordes y ajusta a decímetros', () => {
    expect(puntoPlano(0.5, 0.5)).toEqual({ x: 0, z: -2.5 });
    expect(puntoPlano(-1, 2)).toEqual({ x: -5.5, z: -7.5 });
    expect(puntoPlano(1, 0)).toEqual({ x: 5.5, z: 2.4 });
    expect(limitar('x', 1.24)).toBe(1.2);
    expect(limitar('escala', 158)).toBe(160);
  });

  it('carga solo escenas válidas y acota la carga de trabajo del visor', () => {
    const set = inicioPlato();
    const leer = () => leerPlato(JSON.stringify(set));
    expect(leer()).toEqual(set);
    expect(leerPlato('{')).toBeNull();
    set.cam.lens = 0;
    expect(leer()).toBeNull();
    set.cam.lens = 35;
    set.objetos = Array(MAX_PIEZAS).fill(set.objetos[0]);
    expect(leer()).toEqual(set);
    set.objetos.push(set.objetos[0]);
    expect(leer()).toBeNull();
    expect(leerPlato(JSON.stringify(inicioPlato()).replace('actor', 'ajeno'))).toBeNull();
  });

  it('comparte mallas completas y conserva la geometría del curso', () => {
    const libre = escena(true),
      guiado = escena();
    expect(libre.fin).toBe(guiado.datos.length / 6);
    expect(libre.datos.subarray(0, guiado.datos.length)).toEqual(guiado.datos);
    for (const pieza of piezas) {
      const [inicio, cantidad] = libre.rangos[pieza];
      expect(cantidad).toBeGreaterThan(0);
      expect(cantidad % 3).toBe(0);
      expect(inicio + cantidad).toBeLessThanOrEqual(libre.datos.length / 6);
    }
    expect(libre.datos.every(Number.isFinite)).toBe(true);
  });
});
