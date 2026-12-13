import { z } from 'zod';

// Estas claves persisten en la cuenta. Cambiar de idioma o reordenar el programa
// nunca debe borrar una lección ni adjudicar su progreso a otra.
export const LECCIONES = ['camera', 'script', 'edit', 'lighting', 'sound', 'staging', 'meaning'] as const;
export type Leccion = (typeof LECCIONES)[number];

const base = z.object({
  lesson: z.enum(LECCIONES),
  lang: z.enum(['es', 'en', 'gl', 'eu', 'ca']),
});
const opcion = z.enum(['0', '1', '2']);
export const cambioCurso = z.discriminatedUnion('action', [
  base.extend({ action: z.literal('open') }).strict(),
  base.extend({ action: z.literal('grade'), q0: opcion, q1: opcion, q2: opcion, q3: opcion, q4: opcion, q5: opcion }).strict(),
]);

// Las marcas manuales de la primera versión no acreditan una evaluación.
export const claveEvaluada = (id: Leccion) => 'fundamentos-v1/' + id;
const soluciones: Record<Leccion, [number, number, number, number, number, number]> = {
  camera: [1, 2, 0, 2, 0, 1],
  script: [0, 1, 2, 1, 2, 0],
  edit: [2, 0, 1, 0, 1, 2],
  lighting: [1, 2, 0, 0, 2, 1],
  sound: [2, 0, 1, 1, 0, 2],
  staging: [1, 0, 2, 2, 0, 1],
  meaning: [0, 2, 1, 0, 2, 1],
};

export function corregir(id: Leccion, respuestas: string) {
  if (!/^[012]{6}$/.test(respuestas)) return null;
  const aciertos = soluciones[id].map((correcta, i) => correcta === Number(respuestas[i]));
  return { aciertos, total: aciertos.filter(Boolean).length, aprobado: aciertos.every(Boolean) };
}

type Registro = { lesson: string; completed: boolean; updatedAt: Date };

export function progresoEvaluado(filas: Registro[]) {
  return resumenCurso(
    LECCIONES.flatMap((id) => {
      const actual = filas.find((f) => f.lesson === claveEvaluada(id));
      const fila = actual ?? filas.find((f) => f.lesson === id);
      return fila ? [{ ...fila, lesson: id, completed: actual?.completed ?? false }] : [];
    }),
  );
}

export function resumenCurso(filas: Registro[]) {
  const validas = filas.filter((f): f is Registro & { lesson: Leccion } =>
    LECCIONES.some((id) => id === f.lesson),
  );
  const hechas = new Set(validas.filter((f) => f.completed).map((f) => f.lesson));
  const abiertas = validas
    .filter((f) => !f.completed)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  return {
    hechas,
    iniciadas: new Set(abiertas.map((f) => f.lesson)),
    porcentaje: Math.round((100 * hechas.size) / LECCIONES.length),
    siguiente: abiertas[0]?.lesson ?? LECCIONES.find((id) => !hechas.has(id)),
  };
}
