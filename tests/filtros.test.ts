import { describe, it, expect } from 'vitest';
import { norm, pasa, pasaDiario, comparador, leerUrl, escribirUrl, type Datos } from '../src/lib/filtros';

describe('norm', () => {
  it('quita tildes y mayúsculas', () => {
    expect(norm('  Cinéa ')).toBe('cinea');
    expect(norm('MÉXICO')).toBe('mexico');
  });
});

describe('pasa', () => {
  const revista: Datos = { search: 'Photoplay Jul–Dic 1923 Photoplay Publishing (Chicago)', decada: '1920', pais: 'USA', lang: 'en' };

  it('sin filtros pasa todo', () => {
    expect(pasa(revista, {})).toBe(true);
    expect(pasa(revista, { q: '', decada: '' })).toBe(true);
  });

  it('el texto busca sin tildes ni mayúsculas', () => {
    expect(pasa(revista, { q: 'chicago' })).toBe(true);
    expect(pasa(revista, { q: 'PHOTOPLAY' })).toBe(true);
    expect(pasa({ search: 'Cinéa' }, { q: 'cinea' })).toBe(true);
    expect(pasa(revista, { q: 'cinea' })).toBe(false);
  });

  it('los demás campos tienen que coincidir todos', () => {
    expect(pasa(revista, { decada: '1920', pais: 'USA' })).toBe(true);
    expect(pasa(revista, { decada: '1920', pais: 'Francia' })).toBe(false);
    expect(pasa({ search: 'x' }, { pais: 'USA' })).toBe(false);
  });
});

describe('comparador', () => {
  const lista: Datos[] = [
    { idx: '0', year: '1923', title: 'Photoplay', author: 'Varios' },
    { idx: '1', year: '1914', title: 'Moving Picture World', author: 'Chalmers' },
    { idx: '2', year: '1922', title: 'Cinéa', author: 'Delluc', alta: '2026-12-31' },
    { idx: '3', year: '1922', title: 'Ábaco', author: 'Álvarez', alta: '2027-01-14' },
  ];
  const ids = (orden: string) => lista.slice().sort(comparador(orden)).map((d) => d.idx);

  it('idx: tal como venían del servidor', () => {
    expect(ids('idx')).toEqual(['0', '1', '2', '3']);
  });

  it('por año, de antiguo a reciente y al revés; empate, como venían', () => {
    expect(ids('old')).toEqual(['1', '2', '3', '0']);
    expect(ids('new')).toEqual(['0', '2', '3', '1']);
    expect(ids('')).toEqual(ids('old'));
  });

  it('recién llegados: lo de alta más nueva primero y el fondo detrás', () => {
    expect(ids('added')).toEqual(['3', '2', '0', '1']);
  });

  it('recién llegados sin fecha: manda la posición en los datos (lo último añadido, primero)', () => {
    const sinFecha: Datos[] = [
      { idx: '0', pos: '10' },
      { idx: '1', pos: '99' },
      { idx: '2', pos: '3', alta: '2026-12-17' },
    ];
    expect(sinFecha.slice().sort(comparador('added')).map((d) => d.idx)).toEqual(['2', '1', '0']);
  });

  it('por título y por autor, sin que las tildes lo descoloquen', () => {
    expect(ids('title')).toEqual(['3', '2', '1', '0']);
    expect(ids('author')).toEqual(['3', '1', '2', '0']);
  });
});

describe('URL', () => {
  it('lee con prefijo y deja vacío lo que no está', () => {
    const p = new URLSearchParams('h-q=cinea&h-decada=1920&b-q=chaplin');
    expect(leerUrl(p, ['q', 'decada', 'pais'], 'h-')).toEqual({ q: 'cinea', decada: '1920', pais: '' });
    expect(leerUrl(p, ['q'], 'b-')).toEqual({ q: 'chaplin' });
  });

  it('escribe solo lo que cambia y no toca lo de otras listas', () => {
    const url = new URL('https://cinearchive.es/archive?b-q=chaplin&h-pais=USA');
    escribirUrl(url, { q: 'cinea', pais: '', orden: 'old' }, 'h-', { orden: 'old' });
    expect(url.searchParams.get('h-q')).toBe('cinea');
    expect(url.searchParams.has('h-pais')).toBe(false);
    expect(url.searchParams.has('h-orden')).toBe(false);
    expect(url.searchParams.get('b-q')).toBe('chaplin');
  });
});

describe('pasaDiario', () => {
  const vista: Datos = { search: 'Oppenheimer Christopher Nolan 2023', nota: '4.5', rewatch: '0' };
  const otraVez: Datos = { search: 'Vértigo Alfred Hitchcock 1958', nota: '5', rewatch: '1' };
  const sinNota: Datos = { search: 'Cabiria Giovanni Pastrone 1914', nota: '', rewatch: '0' };

  it('sin filtros pasa todo', () => {
    for (const d of [vista, otraVez, sinNota]) expect(pasaDiario(d, {})).toBe(true);
  });

  it('busca por título, director o año, sin tildes', () => {
    expect(pasaDiario(vista, { q: 'nolan' })).toBe(true);
    expect(pasaDiario(otraVez, { q: 'vertigo' })).toBe(true);
    expect(pasaDiario(sinNota, { q: '1914' })).toBe(true);
    expect(pasaDiario(vista, { q: 'hitchcock' })).toBe(false);
  });

  it('nota mínima, solo cinco estrellas y sin nota', () => {
    expect(pasaDiario(vista, { nota: '4' })).toBe(true);
    expect(pasaDiario(vista, { nota: '5' })).toBe(false);
    expect(pasaDiario(otraVez, { nota: '5' })).toBe(true);
    expect(pasaDiario(sinNota, { nota: '3' })).toBe(false);
    expect(pasaDiario(sinNota, { nota: 'sin' })).toBe(true);
    expect(pasaDiario(vista, { nota: 'sin' })).toBe(false);
  });

  it('primera vez o revisionados', () => {
    expect(pasaDiario(vista, { tipo: 'primera' })).toBe(true);
    expect(pasaDiario(otraVez, { tipo: 'primera' })).toBe(false);
    expect(pasaDiario(otraVez, { tipo: 'revisionado' })).toBe(true);
    expect(pasaDiario(vista, { tipo: 'revisionado' })).toBe(false);
  });
});
