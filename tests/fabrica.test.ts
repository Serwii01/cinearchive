import { expect, it } from 'vitest';
import material from '../src/data/cursos.json';
import { cursos, claveCurso, evaluarCurso } from '../src/lib/cursos';
import { inicio, leerProyecto, tiempos } from '../src/lib/montaje';

it('ofrece las nueve prácticas en cada idioma y conserva sus claves',()=>{
  const keys=new Set<string>();
  for(const curso of cursos) {
    for(const lang of Object.values(material)){
      expect(lang[curso.id].lessons).toHaveLength(3);
      lang[curso.id].lessons.forEach((lesson,i)=>{
        expect(lesson.options).toHaveLength(2);
        expect(lesson.why.length).toBeGreaterThan(25);
        keys.add(claveCurso(curso,i));
        expect(evaluarCurso(curso.slug,i,curso.respuestas[i])?.completed).toBe(true);
        expect(evaluarCurso(curso.slug,i,1-curso.respuestas[i])?.completed).toBe(false);
      });
    }
  }
  expect(keys.size).toBe(9);
  expect(evaluarCurso('otro',0,1)).toBeNull();
  expect(evaluarCurso(cursos[0].slug,-1,1)).toBeNull();
  expect(evaluarCurso(cursos[0].slug,1,2)).toBeNull();
});
it('mantiene los cortes en ambas versiones y solo adelanta o retrasa los pasos',()=>{
  const p=inicio();
  expect(tiempos(p)).toEqual({inicio:[0,3,7],total:12,pasos:6,listo:false});
  p.version='B';
  p.shots.forEach(s=>s.note='Acción');
  expect(tiempos(leerProyecto(JSON.stringify(p)))).toEqual({inicio:[0,3,7],total:12,pasos:8,listo:true});
  p.shots[0].seconds=5;
  expect(tiempos(p).listo).toBe(false);
});
it('rechaza archivos con imágenes remotas, duraciones imposibles o planos incompletos',()=>{
  const p=inicio();
  p.shots[0].image='https://example.org/a';
  expect(()=>leerProyecto(JSON.stringify(p))).toThrow();
  delete p.shots[0].image;
  p.shots[1].seconds=-1;
  expect(()=>leerProyecto(JSON.stringify(p))).toThrow();
  p.shots.pop();
  expect(()=>leerProyecto(JSON.stringify(p))).toThrow();
});

it.runIf(process.env.TEST_JUEGOS_DB==='1' && new URL(process.env.DATABASE_URL!).hostname==='127.0.0.1')('un repaso fallido no borra el aprobado ni afecta a Fundamentos',async()=>{
  const { db }=await import('../src/db/client');
  const { learningProgress,user }=await import('../src/db/schema');
  const { eq }=await import('drizzle-orm');
  const { POST }=await import('../src/pages/api/me/cursos');
  const { progresoEvaluado }=await import('../src/lib/aprendizaje');
  const id=crypto.randomUUID();
  await db.insert(user).values({id,name:'Prueba',email:id+'@example.invalid'});
  try {
    for(const c of cursos) for(const [index,right] of c.respuestas.entries()) for(const answer of [right,1-right]){
      const request=new Request('http://localhost/api/me/cursos',{method:'POST',headers:{origin:'http://localhost'},body:JSON.stringify({slug:c.slug,index,answer})});
      const res=await POST({request,locals:{user:{id}}} as unknown as Parameters<typeof POST>[0]);
      expect(await res.json()).toEqual({correct:answer===right,account:true});
    }
    const rows=await db.select().from(learningProgress).where(eq(learningProgress.userId,id));
    expect(rows.filter(row=>row.completed)).toHaveLength(9);
    expect(progresoEvaluado(rows).porcentaje).toBe(0);
  } finally {await db.delete(user).where(eq(user.id,id));}
});
