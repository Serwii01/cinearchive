import { describe, expect, it } from 'vitest';
import { regionName, isIsoCountry } from '../src/lib/countrynames';

describe('nombres de país', () => {
  it('Palestina y el Sáhara Occidental se nombran igual en todas partes', () => {
    expect(regionName('PS', 'es')).toBe('Palestina');
    expect(regionName('PS', 'en')).toBe('Palestine');
    expect(regionName('EH', 'eu')).toBe('Mendebaldeko Sahara');
    expect(regionName('HK', 'es')).toBe('Hong Kong');
  });

  it('el resto sale de ICU, en el idioma pedido', () => {
    expect(regionName('FR', 'es')).toBe('Francia');
    expect(regionName('FR', 'en')).toBe('France');
  });

  it('solo acepta códigos de dos letras mayúsculas', () => {
    expect(isIsoCountry('MN')).toBe(true);
    expect(isIsoCountry('mn')).toBe(false);
    expect(isIsoCountry('<x>')).toBe(false);
    expect(isIsoCountry(null)).toBe(false);
  });
});
