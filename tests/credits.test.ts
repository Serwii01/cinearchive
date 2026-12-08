import { describe, it, expect } from 'vitest';
import { agrupaEquipo, DEPARTMENTS } from '../src/lib/credits';

describe('equipo completo', () => {
  it('agrupa por departamento en orden, junta los cargos de una persona y pone arriba los principales', () => {
    const g = agrupaEquipo([
      { id: 3, name: 'Montadora', job: 'Editor', department: 'Editing' },
      { id: 2, name: 'Productora', job: 'Executive Producer', department: 'Production' },
      { id: 1, name: 'Directora', job: 'Screenplay', department: 'Writing' },
      { id: 1, name: 'Directora', job: 'Director', department: 'Directing' },
      { id: 4, name: 'Productor', job: 'Producer', department: 'Production' },
      { id: 4, name: 'Productor', job: 'Casting', department: 'Production' },
      { id: 5, name: 'Rara', job: 'Algo', department: 'Inventado' },
    ]);
    expect(g.map((d) => d.department)).toEqual(['Directing', 'Writing', 'Production', 'Editing', 'Crew']);
    const prod = g.find((d) => d.department === 'Production')!;
    expect(prod.people.map((p) => p.name)).toEqual(['Productor', 'Productora']);
    expect(prod.people[0].jobs).toEqual(['Producer', 'Casting']);
    expect(DEPARTMENTS[0]).toBe('Directing');
  });
});

describe('paginación', () => {
  it('calcula páginas y corrige la pedida', async () => {
    const { paginaDe } = await import('../src/lib/ui/paginas');
    expect(paginaDe(0, 24, 1)).toEqual({ pagina: 1, paginas: 1 });
    expect(paginaDe(49, 24, 2)).toEqual({ pagina: 2, paginas: 3 });
    expect(paginaDe(49, 24, 9)).toEqual({ pagina: 3, paginas: 3 });
    expect(paginaDe(49, 24, 0)).toEqual({ pagina: 1, paginas: 3 });
  });
});
