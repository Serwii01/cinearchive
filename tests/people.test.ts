import { describe, it, expect } from 'vitest';
import { actedFilms, clean, slimPerson, writingFilms, type FilmographyEntry } from '../src/lib/people';
import { personaConPeso } from '../src/lib/indexable';

const E = (id: number, title: string, votes: number, date: string, role = ''): FilmographyEntry => ({ id, title, year: date.slice(0, 4), poster: null, role, date, votes, rating: 0 });

describe('filmografía de una persona', () => {
  it('conserva los papeles, la relevancia y los datos de recomendaciones al aligerar los créditos', () => {
    const film = {
      id: 1, title: 'A', poster_path: '/a.jpg', release_date: '2021-01-02',
      vote_count: 5000, vote_average: 8, overview: 'Sinopsis', genre_ids: [18], backdrop_path: '/f.jpg',
    };
    const director = { ...film, job: 'Director', department: 'Directing' };
    const person = {
      id: 2, name: 'Ana', biography: 'Bio', birthday: null, deathday: null, place_of_birth: null,
      profile_path: null, known_for_department: 'Acting',
      movie_credits: {
        cast: [{ ...film, order: 0, character: 'Luisa' }],
        crew: [director, { ...film, department: 'Writing', job: 'Screenplay' }],
      },
    };
    const cached = slimPerson(person);
    expect(actedFilms(cached)).toEqual(actedFilms(person));
    expect(writingFilms(cached)).toEqual(writingFilms(person));
    expect(personaConPeso({ cast: cached.movie_credits.cast, crew: [] })).toBe(true);
    expect(cached.movie_credits.crew[0]).toEqual(director);
    expect(cached.movie_credits.cast[0]).not.toHaveProperty('overview');
    expect(cached.movie_credits.crew[1]).not.toHaveProperty('genre_ids');
  });

  it('sin duplicados (junta los cargos), sin títulos vacíos, de la más conocida a la menos y sin tope', () => {
    const muchas = Array.from({ length: 80 }, (_, i) => E(100 + i, `P${i}`, i, '2000-01-01'));
    const r = clean([E(1, 'A', 10, '2001-01-01', 'Producer'), E(1, 'A', 10, '2001-01-01', 'Executive Producer'), E(2, '', 99, '2002-01-01'), E(3, 'C', 500, '1990-01-01'), ...muchas]);
    expect(r.length).toBe(82);
    expect(r[0].title).toBe('C');
    expect(r.find((e) => e.id === 1)!.role).toBe('Producer · Executive Producer');
    expect(r.some((e) => e.id === 2)).toBe(false);
  });
});
