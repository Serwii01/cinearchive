import { describe, expect, it } from 'vitest';
import {
  cambioCurso,
  claveEvaluada,
  corregir,
  LECCIONES,
  progresoEvaluado,
  resumenCurso,
} from '../src/lib/aprendizaje';
import { fundamentos } from '../src/data/fundamentos';
import { aplicacion } from '../src/data/aplicacion';
import { ultimoAutobus } from '../src/data/ultimo-autobus';

const fila = (lesson: string, completed: boolean, t = 0) => ({ lesson, completed, updatedAt: new Date(t) });

describe('Campus de CineArchive', () => {
  it('ofrece un caso distinto por tema, con una explicación independiente del examen', () => {
    expect(Object.keys(ultimoAutobus).sort()).toEqual(Object.keys(fundamentos).sort());
    for (const lang of Object.keys(ultimoAutobus) as (keyof typeof ultimoAutobus)[]) {
      const casos = ultimoAutobus[lang];
      const situaciones = new Set<string>();
      for (const id of LECCIONES) {
        expect(casos[id]).toHaveLength(fundamentos[lang][id].temas.length);
        casos[id].forEach(({ caso, razonamiento }, i) => {
          expect(caso.trim()).not.toBe('');
          expect(caso).not.toBe(fundamentos[lang][id].temas[i].pregunta);
          expect(razonamiento.trim()).not.toBe('');
          expect(razonamiento).not.toBe(fundamentos[lang][id].temas[i].explicacion);
          situaciones.add(caso);
        });
      }
      expect(situaciones.size).toBe(LECCIONES.length * 3);
    }
  });
  it('solo las evaluaciones superadas cuentan para aprobar', () => {
    const previa = fila('camera', true);
    expect(progresoEvaluado([previa]).porcentaje).toBe(0);
    expect(progresoEvaluado([previa, fila(claveEvaluada('camera'), true)]).porcentaje).toBe(14);
    expect(progresoEvaluado(LECCIONES.map((id) => fila(claveEvaluada(id), true))).porcentaje).toBe(100);
  });
  it('rechaza la antigua marca manual y los envíos incompletos', () => {
    const base = { lang: 'ca', lesson: 'camera', action: 'grade', q0: '1', q1: '2' };
    const seis = { ...base, q2: '0', q3: '2', q4: '0', q5: '1' };
    expect(cambioCurso.safeParse(seis).success).toBe(true);
    expect(cambioCurso.safeParse({ ...base, q2: '0' }).success).toBe(false);
    expect(cambioCurso.safeParse({ ...seis, q5: '3' }).success).toBe(false);
    expect(corregir('camera', '120')).toBeNull();
    expect(cambioCurso.safeParse(base).success).toBe(false);
    expect(cambioCurso.safeParse({ ...base, q2: '3' }).success).toBe(false);
    expect(cambioCurso.safeParse({ lang: 'es', lesson: 'camera', action: 'complete' }).success).toBe(false);
    expect(corregir('camera', '12')).toBeNull();
  });
  it('exige seis aciertos y señala el concepto que hay que revisar', () => {
    const claves = {
      camera: '120201',
      script: '012120',
      edit: '201012',
      lighting: '120021',
      sound: '201102',
      staging: '102201',
      meaning: '021021',
    };
    for (const id of LECCIONES) {
      expect(corregir(id, claves[id])?.aprobado).toBe(true);
      for (let i = 0; i < 6; i++) {
        const intento = claves[id].split('');
        intento[i] = String((Number(intento[i]) + 1) % 3);
        const resultado = corregir(id, intento.join(''));
        expect(resultado?.total).toBe(5);
        expect(resultado?.aciertos[i]).toBe(false);
        expect(resultado?.aprobado).toBe(false);
      }
    }
  });
  it('cada pregunta tiene texto de estudio y corrección en los cinco idiomas', () => {
    for (const lang of Object.keys(fundamentos) as (keyof typeof fundamentos)[]) {
      const preguntas = new Set<string>();
      for (const id of LECCIONES) {
        expect(aplicacion[lang][id]).toHaveLength(fundamentos[lang][id].temas.length);
        for (const tema of [...fundamentos[lang][id].temas, ...aplicacion[lang][id]]) {
          expect(new Set(tema.opciones).size).toBe(3);
          for (const texto of [tema.pregunta, tema.explicacion, ...tema.opciones]) expect(texto.trim()).toBeTruthy();
          preguntas.add(tema.pregunta);
        }
      }
      expect(preguntas.size).toBe(42);
    }
    expect(Object.keys(fundamentos).sort()).toEqual(['ca', 'en', 'es', 'eu', 'gl']);
    for (const curso of Object.values(fundamentos))
      for (const id of LECCIONES) {
        const unidad = curso[id];
        expect(unidad.temas).toHaveLength(3);
        expect(unidad.temas.some((tema) => tema.ampliacion?.trim())).toBe(true);
        for (const tema of unidad.temas) {
          expect(new Set(tema.opciones).size).toBe(3);
          for (const texto of [
            unidad.objetivo,
            unidad.guia,
            unidad.ejemplo,
            unidad.practica,
            tema.titulo,
            tema.texto,
            tema.pregunta,
            tema.explicacion,
            ...tema.opciones,
          ]) {
            expect(texto.trim().length).toBeGreaterThan(0);
            expect(texto).not.toContain('http');
          }
        }
      }
  });
  it('empieza por cámara sin contar la visita como una lección completada', () => {
    expect(resumenCurso([])).toMatchObject({ porcentaje: 0, siguiente: 'camera' });
  });
  it('retoma la última lección abierta, incluso si se empezó fuera de orden', () => {
    const curso = resumenCurso([fila('edit', false, 5), fila('camera', false, 2), fila('lighting', true, 6)]);
    expect(curso.siguiente).toBe('edit');
    expect(curso.porcentaje).toBe(14);
  });
  it('conserva los cinco aprobados previos y ofrece el ensayo de puesta en escena', () => {
    const previas = ['camera', 'script', 'edit', 'lighting', 'sound'] as const;
    const curso = progresoEvaluado(previas.map((id) => fila(claveEvaluada(id), true)));
    expect(curso.hechas.size).toBe(5);
    expect(curso.porcentaje).toBe(71);
    expect(curso.siguiente).toBe('staging');
    const seis = progresoEvaluado([
      ...previas.map((id) => fila(claveEvaluada(id), true)),
      fila(claveEvaluada('staging'), true),
    ]);
    expect(seis.porcentaje).toBe(86);
    expect(seis.siguiente).toBe('meaning');
  });
  it('cuenta solo las lecciones vigentes y sin duplicados', () => {
    const curso = resumenCurso([fila('camera', true), fila('camera', true), fila('vieja', true)]);
    expect(curso.siguiente).toBe('script');
    expect(curso.hechas.size).toBe(1);
  });
  it('permite completar y repasar el curso', () => {
    const curso = resumenCurso(LECCIONES.map((id) => fila(id, true)));
    expect(curso.porcentaje).toBe(100);
    expect(curso.siguiente).toBeUndefined();
  });
  it('rechaza cuentas impuestas, lecciones inventadas y destinos externos', () => {
    const valido = { lesson: 'camera', action: 'open', lang: 'eu' };
    expect(cambioCurso.safeParse(valido).success).toBe(true);
    for (const extra of [
      { userId: 'otra' },
      { lesson: 'otra' },
      { action: 'delete' },
      { lang: '//example.org' },
    ]) {
      expect(cambioCurso.safeParse({ ...valido, ...extra }).success).toBe(false);
    }
  });
});
