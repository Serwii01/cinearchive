import { describe, it, expect } from 'vitest';
import { camara, evaluarReto, tomaMovil, tomas } from '../src/lib/ui/aprender';
import { escena, posicion } from '../src/lib/ui/plato3d';

describe('Movimientos de cámara', () => {
  it('el travelling y el zoom acaban con la misma escala en Ana y distinta escala en la puerta', () => {
    const viaje = tomaMovil('trackIn', 1);
    const zoom = tomaMovil('opticalZoom', 1);
    expect(viaje.f).toBe(35);
    expect(zoom.d).toBe(5);
    expect(viaje.proyectar(0, 1.78, 0)[1]).toBeCloseTo(zoom.proyectar(0, 1.78, 0)[1]);
    expect(viaje.proyectar(1, 1, 3)[0]).toBeLessThan(zoom.proyectar(1, 1, 3)[0]);
  });
  it('el dolly zoom mantiene el tamaño en el plano del sujeto durante todo el recorrido', () => {
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const { f, d } = tomaMovil('dollyZoom', t);
      expect(f / d).toBeCloseTo(14);
    }
    expect(tomaMovil('dollyZoom', 0).f).toBe(70);
    expect(tomaMovil('dollyZoom', 1).f).toBe(35);
  });
  it('la panorámica mantiene la cámara inmóvil y barre de izquierda a derecha', () => {
    for (const t of [0, 0.5, 1]) {
      const m = tomaMovil('panShot', t);
      expect(m.d).toBe(5);
      expect(m.f).toBe(35);
      expect(m.proyectar(m.destinoX, m.altura, 0)[0]).toBeCloseTo(640);
    }
    expect(tomaMovil('panShot', 0).proyectar(0, 1, 0)[0]).toBeGreaterThan(640);
    expect(tomaMovil('panShot', 1).proyectar(0, 1, 0)[0]).toBeLessThan(640);
  });
});

describe('Retos guiados', () => {
  it('admite distintas ópticas y distancias y detecta los extremos', () => {
    expect(evaluarReto('wide', tomas[0]).pista).toBe('grow');
    expect(evaluarReto('wide', [100, 1, 1.5]).pista).toBe('shrink');
    for (const [f, d] of [
      [55, 6],
      [36, 4],
      [27, 3],
    ]) {
      const resultado = evaluarReto('wide', [f, d, 1.5]);
      expect(resultado.logrado).toBe(true);
      expect(resultado.tamano).toBeGreaterThanOrEqual(75);
      expect(resultado.tamano).toBeLessThanOrEqual(85);
    }
  });
  it('pide bajar la cámara hasta un metro', () => {
    expect(evaluarReto('lowAngle', [40, 3, 1.1]).logrado).toBe(false);
    expect(evaluarReto('lowAngle', [40, 3, 1]).logrado).toBe(true);
  });
  it('distingue la posición del foco y la cantidad de relleno en ambos lados', () => {
    const luz = (angulo: number, relleno: number) => [...tomas[2], 0, angulo, relleno];
    for (const lado of [-1, 1]) {
      expect(evaluarReto('side', luz(lado * 79, 0)).pista).toBe('turnSide');
      expect(evaluarReto('side', luz(lado * 90, 16)).pista).toBe('lessFill');
      expect(evaluarReto('side', luz(lado * 100, 15)).logrado).toBe(true);
      expect(evaluarReto('backlit', luz(lado * 150, 30)).pista).toBe('turnBack');
      expect(evaluarReto('backlit', luz(lado * 180, 24)).pista).toBe('moreFill');
      expect(evaluarReto('backlit', luz(lado * 180, 41)).pista).toBe('lessFill');
      expect(evaluarReto('backlit', luz(lado * 165, 25)).logrado).toBe(true);
    }
  });
});

describe('Plató tridimensional', () => {
  it('conserva la distancia al orbitar y el foco frontal sigue a la cámara', () => {
    for (const angulo of [-60, 0, 60]) {
      const cam = posicion(angulo, 6);
      expect(Math.hypot(...cam)).toBeCloseTo(6);
      const luz = posicion(angulo, 1);
      const lateral = posicion(angulo + 90, 1);
      for (let i = 0; i < 3; i++) expect(cam[i]).toBeCloseTo(luz[i] * 6);
      expect(luz[0] * lateral[0] + luz[2] * lateral[2]).toBeCloseTo(0);
    }
  });

  it('separa la malla de la figura del decorado y genera triángulos completos', () => {
    const { datos, personaje } = escena();
    expect(datos.every(Number.isFinite)).toBe(true);
    expect(datos.length % 18).toBe(0);
    expect(personaje % 3).toBe(0);
    expect(personaje).toBeGreaterThan(0);
    expect(personaje * 6).toBeLessThan(datos.length);
    const alturas = datos.slice(0, personaje * 6).filter((_, i) => i % 6 === 1);
    expect(Math.max(...alturas)).toBeCloseTo(1.78);
    expect(Math.min(...alturas)).toBeGreaterThan(-0.01);
  });
});

describe('Cámara del aula', () => {
  it('una focal de 18 mm abarca 90 grados en horizontal', () => {
    expect(camara(18, 3, 1).campo).toBeCloseTo(Math.PI / 2);
  });

  it('mantiene centrado el objetivo incluso al subir o bajar la cámara', () => {
    for (const h of [0.4, 1.5, 2.4]) {
      const c = camara(50, 3, h);
      expect(c.proyectar(0, c.objetivo, 0)[1]).toBeCloseTo(360);
    }
  });

  it('la cabeza se ve en todas las tomas propuestas y los pies en el plano general', () => {
    for (const [f, d, h] of tomas) {
      const p = camara(f, d, h).proyectar;
      expect(p(0, 1.78, 0)[1]).toBeGreaterThan(0);
      expect(p(0, 1.45, 0)[1]).toBeLessThan(720);
    }
    expect(camara(25, 6, 1.5).proyectar(0, 0, 0)[1]).toBeLessThan(720);
  });

  it('al duplicar focal y distancia conserva la escala en el sujeto pero agranda el fondo', () => {
    const ancho = (f: number, d: number, z: number) => camara(f, d, 1.5).proyectar(1, 1.5, z)[0] - 640;
    expect(ancho(70, 4, 0) / ancho(35, 2, 0)).toBeCloseTo(1, 2);
    expect(ancho(70, 4, 3)).toBeGreaterThan(ancho(35, 2, 3));
  });
});
