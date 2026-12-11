import { describe, expect, it } from 'vitest';
import { personaDestacada } from '../src/lib/personadestacada';

// Datos reales de TMDB (11-12-2026): popularidad y votos de su película más vista.
const kubrick = [
  { name: 'Stanley Kubrick', popularity: 3.39, votes: 19832 },
  { name: 'Christiane Kubrick', popularity: 0.63, votes: 7548 },
  { name: 'Vivian Kubrick', popularity: 0.73, votes: 19832 },
];
const lynch = [
  { name: 'David Lynch', popularity: 2.6, votes: 7523 },
  { name: 'Jane Lynch', popularity: 2.97, votes: 13559 },
  { name: 'Lashana Lynch', popularity: 2.06, votes: 17474 },
];

describe('personaDestacada', () => {
  it('el apellido de alguien que destaca abre Personas', () => {
    expect(personaDestacada('kubrick', kubrick)?.name).toBe('Stanley Kubrick');
    expect(personaDestacada('Stanley Kubrick', kubrick)?.name).toBe('Stanley Kubrick');
    expect(personaDestacada('almodovar', [{ name: 'Pedro Almodóvar', popularity: 2.28, votes: 4834 }, { name: 'Robert Almodovar', popularity: 0.39, votes: 5114 }])?.name).toBe(
      'Pedro Almodóvar',
    );
  });

  it('con homónimos a la par no se fuerza nada', () => {
    expect(personaDestacada('lynch', lynch)).toBeNull();
    // Con el nombre completo sí.
    expect(personaDestacada('david lynch', lynch)?.name).toBe('David Lynch');
  });

  it('un nombre de pila o alguien desconocido no cuenta', () => {
    expect(personaDestacada('rocky', [{ name: 'Rocky Carroll', popularity: 1.84, votes: 7742 }])).toBeNull();
    expect(personaDestacada('alien', [{ name: 'Alien Huang', popularity: 0.56, votes: 20 }])).toBeNull();
    expect(personaDestacada('kubrick', [])).toBeNull();
  });
});
