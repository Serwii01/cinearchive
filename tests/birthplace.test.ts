import { describe, it, expect } from 'vitest';
import { lugarDeNacimiento, traducirPais } from '../src/lib/birthplace';

describe('lugar de nacimiento', () => {
  it('traduce solo el país y deja ciudad y región', () => {
    expect(lugarDeNacimiento('Rimini, Emilia-Romagna, Italy', 'es')).toBe('Rimini, Emilia-Romagna, Italia');
    expect(lugarDeNacimiento('Rimini, Emilia-Romagna, Italy', 'eu')).toBe('Rimini, Emilia-Romagna, Italia');
    expect(lugarDeNacimiento('Knoxville, Tennessee, USA', 'es')).toBe('Knoxville, Tennessee, Estados Unidos');
    expect(lugarDeNacimiento('London, England, UK', 'ca')).toBe('London, England, Regne Unit');
  });

  it('en inglés queda igual salvo los alias', () => {
    expect(lugarDeNacimiento('Paris, France', 'en')).toBe('Paris, France');
    expect(lugarDeNacimiento('Knoxville, Tennessee, USA', 'en')).toBe('Knoxville, Tennessee, United States');
  });

  it('los países históricos no se cambian por el de hoy', () => {
    expect(lugarDeNacimiento('Riga, Latvia, Soviet Union', 'es')).toBe('Riga, Latvia, Unión Soviética');
    expect(lugarDeNacimiento('Hamburg, West Germany', 'gl')).toBe('Hamburg, Alemaña Occidental');
    expect(lugarDeNacimiento('Liverpool, England', 'es')).toBe('Liverpool, Inglaterra');
  });

  it('quita la aclaración entre corchetes cuando traduce', () => {
    expect(lugarDeNacimiento('Kiev, Russian Empire [now Ukraine]', 'es')).toBe('Kiev, Imperio ruso');
  });

  it('con «the» delante y con nombres que Intl escribe distinto', () => {
    expect(traducirPais('The Netherlands', 'es')).toBe('Países Bajos');
    expect(traducirPais('Czech Republic', 'es')).toMatch(/Chequia|República Checa/);
    expect(traducirPais('Turkey', 'es')).toBe('Turquía');
  });

  it('si no reconoce el país, deja el texto como venía', () => {
    expect(lugarDeNacimiento('Somewhere, Atlantis', 'es')).toBe('Somewhere, Atlantis');
    expect(lugarDeNacimiento('Madrid', 'es')).toBe('Madrid');
    expect(lugarDeNacimiento('  ', 'es')).toBeNull();
    expect(lugarDeNacimiento(null, 'es')).toBeNull();
  });
});
