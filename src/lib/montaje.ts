export type Plano = { id: number; seconds: number; note: string; image?: string };
export type Proyecto = { shots: Plano[]; review: string; version: 'A'|'B' };
export function inicio(): Proyecto {
  return { shots: [1,0,2].map((id,i)=>({ id, seconds: i + 3, note: '' })), review: '', version: 'A' };
}

export function leerProyecto(text: string): Proyecto {
  const data = JSON.parse(text);
  if (!Array.isArray(data?.shots) || data.shots.length !== 3 || !['A','B'].includes(data.version) ||
      typeof data.review !== 'string' || data.review.length > 1500) throw new Error('proyecto');
  const shots = data.shots.map((p: Plano) => {
    if (!p || ![0,1,2].includes(p.id) || !Number.isInteger(p.seconds) || p.seconds < 2 || p.seconds > 8 ||
      typeof p.note !== 'string' || p.note.length > 500 ||
      (p.image !== undefined && (typeof p.image !== 'string' || p.image.length > 550000 ||
        !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.image)))) throw new Error('plano');
    return { id:p.id, seconds:p.seconds, note:p.note, image:p.image };
  });
  return { shots, review:data.review, version:data.version };
}

export function tiempos({shots,version}: Proyecto) {
  const corte = shots[0].seconds + shots[1].seconds;
  const total = corte + shots[2].seconds;
  return { inicio:[0, shots[0].seconds, corte], total, pasos:corte+(version==='A'?-1:1),
    listo: total===12 && shots.every(s=>s.note.trim()) };
}
