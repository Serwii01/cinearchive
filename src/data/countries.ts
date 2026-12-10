/** Países (ISO 3166-1 alfa-2) para el filtro de Descubrir y el selector de región. */
export interface Country {
  code: string;
  es: string;
  en: string;
}

export const COUNTRIES: Country[] = [
  { code: 'ES', es: 'España', en: 'Spain' },
  { code: 'US', es: 'Estados Unidos', en: 'United States' },
  { code: 'GB', es: 'Reino Unido', en: 'United Kingdom' },
  { code: 'FR', es: 'Francia', en: 'France' },
  { code: 'IT', es: 'Italia', en: 'Italy' },
  { code: 'DE', es: 'Alemania', en: 'Germany' },
  { code: 'JP', es: 'Japón', en: 'Japan' },
  { code: 'KR', es: 'Corea del Sur', en: 'South Korea' },
  { code: 'MX', es: 'México', en: 'Mexico' },
  { code: 'AR', es: 'Argentina', en: 'Argentina' },
  { code: 'BR', es: 'Brasil', en: 'Brazil' },
  { code: 'IN', es: 'India', en: 'India' },
  { code: 'SE', es: 'Suecia', en: 'Sweden' },
  { code: 'DK', es: 'Dinamarca', en: 'Denmark' },
  { code: 'CA', es: 'Canadá', en: 'Canada' },
  { code: 'AU', es: 'Australia', en: 'Australia' },
  { code: 'CN', es: 'China', en: 'China' },
  { code: 'RU', es: 'Rusia', en: 'Russia' },
];

/**
 * Nombre del país en el idioma de la página. Castellano e inglés salen de la
 * tabla; gallego, euskera y catalán, de Intl (antes caían en el código: «en
 * ES» en la descripción de cada ficha). Un país que no está en la tabla
 * también sale de Intl, para que la ficha de una película polaca no diga «PL».
 */
export const countryName = (code: string, lang: string): string => {
  const fila = COUNTRIES.find((c) => c.code === code);
  if ((lang === 'es' || lang === 'en') && fila) return fila[lang];
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? fila?.es ?? code;
  } catch {
    return fila?.es ?? code;
  }
};

/**
 * Regiones que ofrece el selector de "dónde ver". TMDB/JustWatch cubre 131, pero
 * solo se guardan estas en films_cache: el bloque en bruto pesa 45-90 kB por
 * película y guardarlo entero duplicaría la tabla. Ampliar la lista es gratis en
 * peticiones; solo cuesta unos kB por ficha.
 */
export const WATCH_REGIONS = ['ES', 'US', 'GB', 'FR', 'IT', 'DE', 'MX', 'AR', 'BR'] as const;
export const isWatchRegion = (r: string): boolean => (WATCH_REGIONS as readonly string[]).includes(r);
