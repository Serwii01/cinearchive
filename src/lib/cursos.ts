export const cursos = [
  { id: 'documentary', slug: 'documental-de-barrio', mesas: ['camera', 'script', 'sound'], respuestas: [1,0,1] },
  { id: 'actors', slug: 'direccion-de-interpretes', mesas: ['staging', 'studio', 'edit'], respuestas: [0,1,1] },
  { id: 'archive', slug: 'cine-de-archivo', mesas: ['camera', 'meaning', 'sound'], respuestas: [1,1,0] },
] as const;

export type Curso = typeof cursos[number];
export const cursoDe = (slug: string | undefined) => cursos.find(c => c.slug === slug);
export const claveCurso = (curso: Curso, i: number) => 'fabrica-v1/' + curso.id + '/' + i;

export function evaluarCurso(slug: string, indice: number, opcion: number) {
  const curso = cursoDe(slug);
  if (!curso || !Number.isInteger(indice) || indice < 0 || indice >= curso.respuestas.length ||
      (opcion !== 0 && opcion !== 1)) return null;
  return { lesson: claveCurso(curso, indice), completed: curso.respuestas[indice] === opcion };
}
