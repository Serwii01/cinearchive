import { describe, expect, it } from 'vitest';
import { busquedas, coincide, deWikidata, normaliza, partirDiscogs, quiereBandaSonora, titulosDeBusqueda, type PeliculaBso } from '../src/lib/soundtrack';

const peli = (titulos: string[], compositores: string[] = [], year: number | null = null): PeliculaBso => ({ imdb: null, titulos, year, compositores });

describe('normaliza', () => {
  it('quita tildes, signos y mayúsculas', () => {
    expect(normaliza('Le Fabuleux Destin d’Amélie Poulain!')).toBe('le fabuleux destin damelie poulain');
    expect(normaliza('Stage & Screen')).toBe('stage and screen');
  });
});

describe('coincide (¿es la banda sonora de esta película?)', () => {
  const origen = peli(['Inception', 'Origen'], ['Hans Zimmer'], 2010);

  it('acepta el álbum del compositor con el título de la película', () => {
    expect(coincide({ title: 'Inception (Music from the Motion Picture)', artist: 'Hans Zimmer', year: 2010 }, origen)).toBe(true);
  });

  it('descarta remezclas y recopilatorios de otros', () => {
    expect(coincide({ title: 'Inception (Junkie XL Remix)', artist: 'Hans Zimmer' }, origen)).toBe(false);
    expect(
      coincide({ title: 'Hans Zimmer: Film Music Medley (From the Films "Inception", "Interstellar")', artist: 'Claudio Ferrarini' }, origen),
    ).toBe(false);
  });

  it('no confunde un título que solo contiene la palabra («Starlight Inception»)', () => {
    expect(coincide({ title: 'Starlight Inception', artist: 'David Arkenstone', year: 2016 }, origen)).toBe(false);
  });

  it('descarta un grupo de música que se llama como la película', () => {
    const colmena = peli(['El espíritu de la colmena'], ['Luis de Pablo'], 1973);
    expect(coincide({ title: 'Poetas - EP', artist: 'El espíritu de la colmena', genero: 'Alternativa' }, colmena)).toBe(false);
    expect(coincide({ title: 'El espíritu de la colmena', artist: 'El espíritu de la colmena', genero: 'Rock' }, colmena)).toBe(false);
  });

  it('acepta el nombre del compositor escrito de otra forma', () => {
    const parasitos = peli(['Parasite', 'Parásitos'], ['Jung Jae-il'], 2019);
    expect(coincide({ title: 'Parasite', artist: 'Jung Jaeil' }, parasitos)).toBe(true);
    expect(coincide({ title: 'Parasite (Original Soundtrack)', artist: 'Jung Jae Il & Choi Woo Shik', genero: 'Banda sonora' }, parasitos)).toBe(true);
  });

  it('sin compositor (canciones), basta con que se presente como banda sonora', () => {
    const pulp = peli(['Pulp Fiction'], [], 1994);
    expect(coincide({ title: 'Pulp Fiction (Music from the Motion Picture)', artist: 'Various Artists' }, pulp)).toBe(true);
    expect(coincide({ title: 'Pulp Fiction', artist: 'Some Band', genero: 'Rock' }, pulp)).toBe(false);
  });

  it('el género de la fuente cuenta como banda sonora', () => {
    const p = peli(['Amélie'], [], 2001);
    expect(coincide({ title: 'Amélie', artist: 'Various', genero: 'Soundtrack' }, p)).toBe(true);
  });

  it('un título muy corto solo vale con el compositor', () => {
    const up = peli(['Up'], ['Michael Giacchino'], 2009);
    expect(coincide({ title: 'Up (Original Motion Picture Soundtrack)', artist: 'Michael Giacchino' }, up)).toBe(true);
    expect(coincide({ title: 'Up (Original Soundtrack)', artist: 'Otro Artista' }, up)).toBe(false);
  });

  it('un disco anterior a la película no es su banda sonora', () => {
    expect(coincide({ title: 'Inception Soundtrack', artist: 'Hans Zimmer', year: 1995 }, origen)).toBe(false);
  });
});

describe('titulosDeBusqueda', () => {
  it('el original primero si va en alfabeto latino', () => {
    expect(titulosDeBusqueda('Inception', 'Origen')).toEqual(['Inception', 'Origen']);
  });
  it('si el original no es latino, el de la web primero', () => {
    expect(titulosDeBusqueda('기생충', 'Parásitos')).toEqual(['Parásitos', '기생충']);
  });
  it('el inglés va detrás del original latino y antes del de la web', () => {
    expect(titulosDeBusqueda('El laberinto del fauno', 'El laberinto del fauno', "Pan's Labyrinth")).toEqual(['El laberinto del fauno', "Pan's Labyrinth"]);
    expect(titulosDeBusqueda('기생충', 'Parásitos', 'Parasite')).toEqual(['Parasite', 'Parásitos', '기생충']);
  });
  it('sin repetidos ni vacíos', () => {
    expect(titulosDeBusqueda('Amélie', 'Amélie')).toEqual(['Amélie']);
    expect(titulosDeBusqueda(null, 'Amélie')).toEqual(['Amélie']);
  });
});

describe('deWikidata', () => {
  it('convierte los ids en enlaces y se queda con el primero de cada sitio', () => {
    const b = deWikidata([
      {
        albumLabel: { value: 'Pulp Fiction – Music from the Motion Picture' },
        spotify: { value: '1pU60EHxly64eWJ7vzKIQ1' },
        discogs: { value: '17468' },
        rym: { value: 'album/javier_navarrete/le_labyrinthe_de_pan' },
      },
      { albumLabel: { value: 'Pulp Fiction – Music from the Motion Picture' }, spotify: { value: '2Rosrqy5gnHaKLrh2ctnVq' }, apple: { value: '883513360' } },
    ]);
    expect(b.album).toBe('Pulp Fiction – Music from the Motion Picture');
    expect(b.escuchar.spotify).toBe('https://open.spotify.com/album/1pU60EHxly64eWJ7vzKIQ1');
    expect(b.escuchar.apple).toBe('https://music.apple.com/es/album/883513360');
    expect(b.disco.discogs).toBe('https://www.discogs.com/master/17468');
    expect(b.disco.rym).toBe('https://rateyourmusic.com/release/album/javier_navarrete/le_labyrinthe_de_pan/');
  });

  it('ignora ids con mala forma y etiquetas que son un Q-id', () => {
    const b = deWikidata([{ albumLabel: { value: 'Q123' }, spotify: { value: 'no-vale' }, deezer: { value: 'abc' } }]);
    expect(b).toEqual({ album: null, escuchar: {}, disco: {} });
  });
});

describe('busquedas y partirDiscogs', () => {
  it('enlaces de búsqueda con el título codificado', () => {
    const b = busquedas({ titulos: ['Amélie'] });
    expect(b.spotify).toBe('https://open.spotify.com/search/Am%C3%A9lie%20soundtrack/albums');
    expect(b.rym).toContain('searchterm=Am%C3%A9lie');
    expect(b.discogs).toContain('genre_exact=Stage+%26+Screen');
    expect(Object.keys(b).sort()).toEqual(['apple', 'deezer', 'discogs', 'rym', 'spotify', 'youtube']);
  });

  it('Discogs: «Artista - Título»', () => {
    expect(partirDiscogs('Hans Zimmer - Inception (Music From The Motion Picture)')).toEqual({
      artist: 'Hans Zimmer',
      title: 'Inception (Music From The Motion Picture)',
    });
    expect(partirDiscogs('Sin artista')).toEqual({ artist: '', title: 'Sin artista' });
  });
});

describe('quiereBandaSonora', () => {
  it('con compositor, siempre (también una muda restaurada)', () => {
    expect(quiereBandaSonora(1922, 1)).toBe(true);
    expect(quiereBandaSonora(null, 2)).toBe(true);
  });
  it('sin compositor, solo desde el cine sonoro', () => {
    expect(quiereBandaSonora(1925, 0)).toBe(false);
    expect(quiereBandaSonora(1994, 0)).toBe(true);
    expect(quiereBandaSonora(null, 0)).toBe(false);
  });
});
