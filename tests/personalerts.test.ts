import { describe, it, expect } from 'vitest';
import { novedadesPersona, peliculasDe } from '../src/lib/personalerts';

describe('peliculasDe', () => {
  it('dirige, escribe o interpreta; sin repetir, sin producción y sin lo que no tiene fecha', () => {
    const films = peliculasDe({
      movie_credits: {
        cast: [
          { id: 1, release_date: '2020-01-01', character: 'Mr. Brown' },
          { id: 4, release_date: '2026-12-03', character: 'Self' },
          { id: 5, release_date: '2026-05-20', character: '' },
          { id: 6, release_date: '2026-11-25', character: 'Narrator (voice)' },
          { id: 7, release_date: '1999-01-01', character: 'Himself (archive footage)' },
        ],
        crew: [
          { id: 1, job: 'Director', department: 'Directing', release_date: '2020-01-01' },
          { id: 2, job: 'Screenplay', department: 'Writing', release_date: '2024-02-02' },
          { id: 3, job: 'Producer', department: 'Production', release_date: '2021-01-01' },
          { id: 8, job: 'Characters', department: 'Writing', release_date: '2025-01-01' },
          { id: 9, job: 'Director', department: 'Directing', release_date: '' },
        ],
      },
    } as never);
    expect(films).toEqual([
      { id: 1, date: '2020-01-01' },
      { id: 6, date: '2026-11-25' },
      { id: 2, date: '2024-02-02' },
    ]);
  });
});

describe('novedadesPersona', () => {
  const hoy = '2026-12-09';
  const abiertas = new Set([10]);

  it('sin foto anterior no avisa de nada, pero guarda la foto', () => {
    const n = novedadesPersona(null, [{ id: 10, date: '1925-01-01' }], abiertas, hoy);
    expect(n).toEqual({ nuevas: [], abiertasNuevas: [], filmIds: [10], openIds: [10] });
  });

  it('una película nueva por estrenar o reciente es aviso; una vieja recién dada de alta, no', () => {
    const n = novedadesPersona(
      { filmIds: [1], openIds: [] },
      [
        { id: 1, date: '2010-01-01' },
        { id: 3, date: '2027-03-01' },
        { id: 4, date: '2026-02-01' },
        { id: 5, date: '1999-05-05' },
      ],
      abiertas,
      hoy,
    );
    expect(n.nuevas).toEqual([3, 4]);
  });

  it('avisa cuando una suya entra en Cine abierto, una sola vez', () => {
    const primera = novedadesPersona({ filmIds: [10], openIds: [] }, [{ id: 10, date: '1925-01-01' }], abiertas, hoy);
    expect(primera.abiertasNuevas).toEqual([10]);
    const segunda = novedadesPersona({ filmIds: [10], openIds: [10] }, [{ id: 10, date: '1925-01-01' }], abiertas, hoy);
    expect(segunda.abiertasNuevas).toEqual([]);
  });
});
