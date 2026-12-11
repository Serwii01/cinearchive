import { describe, expect, it } from 'vitest';
import { declinaNumeros, fechaFmt, sufijoAnyo } from '../src/lib/fechas';

const d = new Date(Date.UTC(1928, 10, 11, 12)); // domingo, 11 de noviembre de 1928
const utc = { timeZone: 'UTC' } as const;

describe('sufijoAnyo (euskera)', () => {
  it('-ko o -eko según cómo se lee el año', () => {
    expect(sufijoAnyo(1928)).toBe('ko');
    expect(sufijoAnyo(1921)).toBe('eko'); // bat
    expect(sufijoAnyo(1945)).toBe('eko'); // berrogeita bost
    expect(sufijoAnyo(1930)).toBe('eko'); // hogeita hamar
    expect(sufijoAnyo(1940)).toBe('ko'); // berrogei
    expect(sufijoAnyo(1915)).toBe('eko'); // hamabost
    expect(sufijoAnyo(1931)).toBe('ko'); // hogeita hamaika
    expect(sufijoAnyo(1900)).toBe('eko'); // ehun
    expect(sufijoAnyo(2000)).toBe('ko'); // bi mila
    expect(sufijoAnyo(2026)).toBe('ko');
  });
});

describe('fechaFmt', () => {
  it('en euskera, sin los paréntesis de ICU', () => {
    expect(fechaFmt('eu', { ...utc, year: 'numeric', month: 'long', day: 'numeric' }).format(d)).toBe('1928ko azaroaren 11');
    expect(fechaFmt('eu-ES', { ...utc, dateStyle: 'long' }).format(d)).toBe('1928ko azaroaren 11');
    expect(fechaFmt('eu', { ...utc, month: 'long', year: 'numeric' }).format(new Date(Date.UTC(1921, 2, 1)))).toBe('1921eko martxoa');
    expect(fechaFmt('eu', { ...utc, day: 'numeric', month: 'long' }).format(d)).toBe('azaroaren 11');
  });

  it('el día de la semana va delante, y la hora detrás', () => {
    expect(fechaFmt('eu', { ...utc, weekday: 'long', day: 'numeric', month: 'long' }).format(d)).toBe('igandea, azaroaren 11');
    expect(fechaFmt('eu', { ...utc, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(d)).toBe(
      'igandea, azaroaren 11, 12:00',
    );
    expect(fechaFmt('eu', { ...utc, weekday: 'long' }).format(d)).toBe('igandea');
  });

  it('los demás idiomas quedan como Intl', () => {
    const o = { ...utc, year: 'numeric', month: 'long', day: 'numeric' } as const;
    expect(fechaFmt('es-ES', o).format(d)).toBe(new Intl.DateTimeFormat('es-ES', o).format(d));
    expect(fechaFmt('gl', o).format(d)).toBe(new Intl.DateTimeFormat('gl', o).format(d));
  });
});

describe('declinaNumeros (textos de la interfaz en euskera)', () => {
  it('quita o deja la -e- según el número', () => {
    expect(declinaNumeros('ikustaldi 2026(e)an')).toBe('ikustaldi 2026an');
    expect(declinaNumeros('1921(e)an')).toBe('1921ean');
    expect(declinaNumeros('Zinemetan ostirala, abenduaren 11(e)tik')).toBe('Zinemetan ostirala, abenduaren 11tik');
    expect(declinaNumeros('abenduaren 5(e)tik urtarrilaren 3(e)ra')).toBe('abenduaren 5etik urtarrilaren 3ra');
  });

  it('lo que no es un número se queda igual', () => {
    expect(declinaNumeros('@ane(e)k erantzun dizu')).toBe('@ane(e)k erantzun dizu');
  });
});
