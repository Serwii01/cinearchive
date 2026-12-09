/**
 * Nombre de un país (ISO 3166-1 alfa-2) en los cinco idiomas, para el atlas,
 * sus páginas de movimiento y el filtro de país de Descubrir. Sale del propio
 * Node (ICU), salvo estos: el de Hong Kong llega como «RAE de Hong Kong
 * (China)», demasiado largo para una tarjeta; y Palestina y el Sáhara
 * Occidental se nombran así por decisión de Sergio (9-12-2026): ICU dice
 * «Territorios Palestinos» y, según la versión, no siempre da el Sáhara en
 * euskera. Pura (tiene tests).
 */
import type { Lang } from '../i18n/ui';

const NOMBRES: Record<string, Record<Lang, string>> = {
  HK: { es: 'Hong Kong', en: 'Hong Kong', gl: 'Hong Kong', eu: 'Hong Kong', ca: 'Hong Kong' },
  PS: { es: 'Palestina', en: 'Palestine', gl: 'Palestina', eu: 'Palestina', ca: 'Palestina' },
  EH: { es: 'Sáhara Occidental', en: 'Western Sahara', gl: 'Sáhara Occidental', eu: 'Mendebaldeko Sahara', ca: 'Sàhara Occidental' },
};

const cache = new Map<Lang, Intl.DisplayNames>();

export function regionName(iso: string, lang: Lang): string {
  const fijo = NOMBRES[iso]?.[lang];
  if (fijo) return fijo;
  let names = cache.get(lang);
  if (!names) cache.set(lang, (names = new Intl.DisplayNames([lang], { type: 'region' })));
  try {
    return names.of(iso) ?? iso;
  } catch {
    return iso; // código mal formado: mejor el código que romper la página
  }
}

/** ¿Es un código de país con forma válida? (Descubrir lo recibe por la URL.) */
export const isIsoCountry = (code: string | null | undefined): code is string => !!code && /^[A-Z]{2}$/.test(code);
