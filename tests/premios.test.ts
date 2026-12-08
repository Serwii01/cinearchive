import { describe, it, expect } from 'vitest';
import { agrupaPremios } from '../src/lib/premios';

const F = (k: 'w' | 'n', award: string, y?: string, work?: string) => ({
  k: { value: k },
  awardLabel: { value: award },
  ...(y ? { y: { value: y } } : {}),
  ...(work ? { workLabel: { value: work } } : {}),
});

describe('premios de Wikidata', () => {
  it('separa premios y candidaturas, sin repetidos y del más reciente al más antiguo', () => {
    const p = agrupaPremios([
      F('w', 'Óscar a la mejor película', '1995-03-27T00:00:00Z'),
      F('w', 'Óscar a la mejor película', '1995-03-27T00:00:00Z'),
      F('w', 'Globo de Oro', '1996-01-21T00:00:00Z'),
      F('n', 'BAFTA', '1995-04-23T00:00:00Z'),
      F('n', 'Q12345'),
    ]);
    expect(p.wins.map((x) => `${x.award} ${x.year}`)).toEqual(['Globo de Oro 1996', 'Óscar a la mejor película 1995']);
    expect(p.nominations).toEqual([{ award: 'BAFTA', year: 1995 }]);
  });

  it('una candidatura que acabó en premio solo cuenta como premio, y guarda la obra', () => {
    const p = agrupaPremios([F('w', 'Óscar al mejor director', '2020-02-09T00:00:00Z', 'Parásitos'), F('n', 'Óscar al mejor director', '2020-02-09T00:00:00Z'), F('n', 'César', undefined)]);
    expect(p.wins).toEqual([{ award: 'Óscar al mejor director', year: 2020, work: 'Parásitos' }]);
    expect(p.nominations).toEqual([{ award: 'César', year: null }]);
  });

  it('quita el «Anexo:» de las etiquetas que vienen de listas de Wikipedia', () => {
    const p = agrupaPremios([F('w', 'Anexo:Globo de Oro a la mejor película', '2020-01-05T00:00:00Z')]);
    expect(p.wins[0].award).toBe('Globo de Oro a la mejor película');
  });
});
