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

  it('no mezcla los ids de dos discos: se queda con el que tiene más enlaces y nunca con un single en RYM', () => {
    const b = deWikidata([
      { album: { value: 'Q1' }, albumLabel: { value: 'The Power of Love' }, rym: { value: 'single/huey_lewis_and_the_news/the_power_of_love___bad_is_bad' } },
      { album: { value: 'Q2' }, albumLabel: { value: 'Back to the Future: Music from the Motion Picture Soundtrack' }, discogs: { value: '74169' }, deezer: { value: '1234' } },
    ]);
    expect(b.album).toBe('Back to the Future: Music from the Motion Picture Soundtrack');
    expect(b.disco.discogs).toBe('https://www.discogs.com/master/74169');
    expect(b.disco.rym).toBeUndefined();
    expect(b.escuchar.deezer).toBe('https://www.deezer.com/album/1234');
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

// ------------------------------------------------- ficha del disco
import { deDeezer, deDiscogs, deItunes, idDe, portadaValida, segundos } from '../src/lib/soundtrack';

describe('ficha del disco', () => {
  it('lee el álbum de Deezer: sello, fecha, intérpretes y cortes', () => {
    const f = deDeezer({
      cover_medium: 'https://cdn-images.dzcdn.net/images/cover/abc/250x250-000000-80-0-0.jpg',
      release_date: '2010-07-09',
      label: 'Watertower Music',
      duration: 2953,
      contributors: [{ name: 'Hans Zimmer', role: 'Main' }, { name: 'Otro', role: 'Featured' }],
      tracks: { data: [{ title: 'Half Remembered Dream', duration: 71 }, { title: '', duration: 10 }, { title: 'Time', duration: 275 }] },
    });
    expect(f).toMatchObject({ fecha: '2010-07-09', sello: 'Watertower Music', artistas: ['Hans Zimmer'], duracion: 2953, fuente: 'deezer' });
    expect(f.portada).toMatch(/^https:\/\/cdn-images\.dzcdn\.net\//);
    expect(f.cortes).toEqual([
      { n: 1, titulo: 'Half Remembered Dream', dur: 71 },
      { n: 2, titulo: 'Time', dur: 275 },
    ]);
  });

  it('lee Apple: ordena por disco y corte, suma la duración y agranda la portada', () => {
    const f = deItunes([
      { wrapperType: 'collection', artistName: 'Hans Zimmer', releaseDate: '2010-07-09T07:00:00Z', artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/x/100x100bb.jpg' },
      { wrapperType: 'track', trackName: 'B', trackNumber: 1, discNumber: 2, trackTimeMillis: 60_000 },
      { wrapperType: 'track', trackName: 'A', trackNumber: 2, discNumber: 1, trackTimeMillis: 30_400 },
    ])!;
    expect(f.cortes.map((c) => c.titulo)).toEqual(['A', 'B']);
    expect(f).toMatchObject({ fecha: '2010-07-09', sello: null, duracion: 90, fuente: 'apple' });
    expect(f.portada).toBe('https://is1-ssl.mzstatic.com/image/thumb/x/300x300bb.jpg');
    expect(deItunes([])).toBeNull();
  });

  it('lee Discogs: solo cortes (no encabezados), año y artista sin el número de homónimo', () => {
    const f = deDiscogs({
      year: 1977,
      artists: [{ name: 'John Williams (4)' }],
      images: [{ type: 'secondary', uri: 'https://i.discogs.com/b.jpg' }, { type: 'primary', uri150: 'https://i.discogs.com/a.jpg' }],
      tracklist: [{ type_: 'heading', title: 'Cara A' }, { type_: 'track', title: 'Main Title', duration: '5:20' }, { title: 'Sin duración', duration: '' }],
    });
    expect(f).toMatchObject({ fecha: '1977', artistas: ['John Williams'], portada: 'https://i.discogs.com/a.jpg', duracion: 320 });
    expect(f.cortes).toEqual([
      { n: 1, titulo: 'Main Title', dur: 320 },
      { n: 2, titulo: 'Sin duración', dur: null },
    ]);
  });

  it('no deja pasar portadas de otros servidores (la CSP no las admitiría)', () => {
    expect(portadaValida('https://cdn-images.dzcdn.net/x.jpg')).toBe(true);
    expect(portadaValida('https://is5-ssl.mzstatic.com/x.jpg')).toBe(true);
    expect(portadaValida('http://cdn-images.dzcdn.net/x.jpg')).toBe(false);
    expect(portadaValida('https://evil.example/x.jpg')).toBe(false);
    expect(deDeezer({ cover_medium: 'https://evil.example/x.jpg' }).portada).toBeNull();
  });

  it('convierte duraciones y saca ids de los enlaces', () => {
    expect(segundos('2:34')).toBe(154);
    expect(segundos('1:02:03')).toBe(3723);
    expect(segundos('')).toBeNull();
    expect(idDe('https://www.deezer.com/album/601778', 'album')).toBe('601778');
    expect(idDe('https://music.apple.com/es/album/380349905', 'album')).toBe('380349905');
    expect(idDe('https://www.discogs.com/master/90350', 'master')).toBe('90350');
    expect(idDe(undefined, 'album')).toBeNull();
  });
});

// ------------------------------------------------- fragmentos de 30 s
import { MUESTRA_APPLE, MUESTRA_DEEZER } from '../src/lib/soundtrack';

describe('fragmentos de 30 s', () => {
  it('de Deezer guarda el id del corte (su URL caduca), y solo si hay fragmento', () => {
    const f = deDeezer({
      tracks: {
        data: [
          { id: 3135556, title: 'Con', duration: 30, preview: 'https://cdnt-preview.dzcdn.net/api/1/1/x.mp3?hdnea=exp=1' },
          { id: 3135557, title: 'Sin', duration: 30, preview: '' },
        ],
      },
    });
    expect(f.cortes[0]).toMatchObject({ dz: 3135556 });
    expect(f.cortes[0]).not.toHaveProperty('muestra');
    expect(f.cortes[1]).not.toHaveProperty('dz');
  });

  it('de Apple guarda la URL, solo si es de su servidor de fragmentos', () => {
    const buena = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e0/x/mzaf_1.plus.aac.p.m4a';
    const f = deItunes([
      { wrapperType: 'collection', artistName: 'X' },
      { wrapperType: 'track', trackName: 'A', trackNumber: 1, previewUrl: buena },
      { wrapperType: 'track', trackName: 'B', trackNumber: 2, previewUrl: 'https://malo.example/x.m4a' },
    ])!;
    expect(f.cortes[0].muestra).toBe(buena);
    expect(f.cortes[1]).not.toHaveProperty('muestra');
  });

  it('las URL de fragmento aceptadas caben en la CSP del Caddyfile', () => {
    expect(MUESTRA_DEEZER.test('https://cdnt-preview.dzcdn.net/api/1/1/6/a/x.mp3?hdnea=exp=1~hmac=ab')).toBe(true);
    expect(MUESTRA_DEEZER.test('https://cdns-preview-d.dzcdn.net/stream/c-x-5.mp3')).toBe(true);
    expect(MUESTRA_DEEZER.test('https://dzcdn.net.malo.example/x.mp3')).toBe(false);
    expect(MUESTRA_APPLE.test('http://audio-ssl.itunes.apple.com/x.m4a')).toBe(false);
  });
});
