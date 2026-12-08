import { describe, it, expect } from 'vitest';
import { clean, type FilmographyEntry } from '../src/lib/people';

const E = (id: number, title: string, votes: number, date: string, role = ''): FilmographyEntry => ({ id, title, year: date.slice(0, 4), poster: null, role, date, votes, rating: 0 });

describe('filmografía de una persona', () => {
  it('sin duplicados (junta los cargos), sin títulos vacíos, de la más conocida a la menos y sin tope', () => {
    const muchas = Array.from({ length: 80 }, (_, i) => E(100 + i, `P${i}`, i, '2000-01-01'));
    const r = clean([E(1, 'A', 10, '2001-01-01', 'Producer'), E(1, 'A', 10, '2001-01-01', 'Executive Producer'), E(2, '', 99, '2002-01-01'), E(3, 'C', 500, '1990-01-01'), ...muchas]);
    expect(r.length).toBe(82);
    expect(r[0].title).toBe('C');
    expect(r.find((e) => e.id === 1)!.role).toBe('Producer · Executive Producer');
    expect(r.some((e) => e.id === 2)).toBe(false);
  });
});
