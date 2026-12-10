/**
 * El lugar de nacimiento de TMDB viene como lo escribió quien lo apuntó, casi
 * siempre en inglés y con el país al final («Rimini, Emilia-Romagna, Italy»).
 * Ciudad y región se dejan como están (traducirlas pediría una fuente por
 * ciudad); el país, que es lo que más chirría en una ficha en castellano, se
 * traduce: del nombre inglés se saca el código ISO y su nombre en el idioma
 * de la página sale de Intl, como en data/countries.ts.
 */
import { countryName } from '../data/countries';

type Nombres = { es: string; en: string; gl: string; eu: string; ca: string };

/**
 * Países que ya no existen o que no tienen código ISO propio. No se cambian por
 * el de hoy: quien nació en la Unión Soviética no nació en Rusia.
 */
const HISTORICOS: Record<string, Nombres> = {
  'soviet union': { es: 'Unión Soviética', en: 'Soviet Union', gl: 'Unión Soviética', eu: 'Sobietar Batasuna', ca: 'Unió Soviètica' },
  ussr: { es: 'Unión Soviética', en: 'Soviet Union', gl: 'Unión Soviética', eu: 'Sobietar Batasuna', ca: 'Unió Soviètica' },
  'russian empire': { es: 'Imperio ruso', en: 'Russian Empire', gl: 'Imperio ruso', eu: 'Errusiar Inperioa', ca: 'Imperi Rus' },
  'west germany': { es: 'Alemania Occidental', en: 'West Germany', gl: 'Alemaña Occidental', eu: 'Mendebaldeko Alemania', ca: 'Alemanya Occidental' },
  'east germany': { es: 'Alemania Oriental', en: 'East Germany', gl: 'Alemaña Oriental', eu: 'Ekialdeko Alemania', ca: 'Alemanya Oriental' },
  czechoslovakia: { es: 'Checoslovaquia', en: 'Czechoslovakia', gl: 'Checoslovaquia', eu: 'Txekoslovakia', ca: 'Txecoslovàquia' },
  yugoslavia: { es: 'Yugoslavia', en: 'Yugoslavia', gl: 'Iugoslavia', eu: 'Jugoslavia', ca: 'Iugoslàvia' },
  'austria-hungary': { es: 'Austria-Hungría', en: 'Austria-Hungary', gl: 'Austria-Hungría', eu: 'Austria-Hungaria', ca: 'Àustria-Hongria' },
  'ottoman empire': { es: 'Imperio otomano', en: 'Ottoman Empire', gl: 'Imperio otomán', eu: 'Otomandar Inperioa', ca: 'Imperi Otomà' },
  'british india': { es: 'India británica', en: 'British India', gl: 'India británica', eu: 'Britainiar India', ca: 'Índia britànica' },
  england: { es: 'Inglaterra', en: 'England', gl: 'Inglaterra', eu: 'Ingalaterra', ca: 'Anglaterra' },
  scotland: { es: 'Escocia', en: 'Scotland', gl: 'Escocia', eu: 'Eskozia', ca: 'Escòcia' },
  wales: { es: 'Gales', en: 'Wales', gl: 'Gales', eu: 'Gales', ca: 'Gal·les' },
  'northern ireland': { es: 'Irlanda del Norte', en: 'Northern Ireland', gl: 'Irlanda do Norte', eu: 'Ipar Irlanda', ca: 'Irlanda del Nord' },
};

/** Cómo se escribe a veces en TMDB un país que Intl llama de otra manera. */
const ALIAS: Record<string, string> = {
  usa: 'US',
  'u.s.a.': 'US',
  'u.s.': 'US',
  us: 'US',
  'united states of america': 'US',
  uk: 'GB',
  'u.k.': 'GB',
  'great britain': 'GB',
  'the netherlands': 'NL',
  holland: 'NL',
  'czech republic': 'CZ',
  'republic of korea': 'KR',
  korea: 'KR',
  burma: 'MM',
  'ivory coast': 'CI',
  turkey: 'TR',
  'people\'s republic of china': 'CN',
  prc: 'CN',
  'hong kong': 'HK',
  'british hong kong': 'HK',
  'democratic republic of the congo': 'CD',
  'republic of ireland': 'IE',
  'vatican city': 'VA',
};

const clave = (s: string) => s.trim().toLowerCase().replace(/[’]/g, "'");

let porNombre: Map<string, string> | null = null;
/** Nombre inglés (en minúsculas) → código, para todos los códigos que Intl conoce. */
function indice(): Map<string, string> {
  if (porNombre) return porNombre;
  porNombre = new Map();
  const en = new Intl.DisplayNames(['en'], { type: 'region' });
  const A = 'A'.charCodeAt(0);
  for (let i = 0; i < 26; i++) {
    for (let j = 0; j < 26; j++) {
      const code = String.fromCharCode(A + i, A + j);
      let nombre: string | undefined;
      try {
        nombre = en.of(code);
      } catch {
        continue;
      }
      // Intl devuelve el propio código cuando no lo conoce.
      if (!nombre || nombre === code) continue;
      porNombre.set(clave(nombre), code);
      // «Myanmar (Burma)» → también «Myanmar».
      const sinParentesis = nombre.replace(/\s*\(.*\)$/, '');
      if (sinParentesis !== nombre && !porNombre.has(clave(sinParentesis))) porNombre.set(clave(sinParentesis), code);
    }
  }
  return porNombre;
}

/** El país, en el idioma de la página; null si no se reconoce (entonces se deja como venía). */
export function traducirPais(pais: string, lang: string): string | null {
  // Con y sin «the» delante («The Netherlands», «the United States»).
  const k = clave(pais);
  const sinThe = k.replace(/^the\s+/, '');
  const historico = HISTORICOS[k] ?? HISTORICOS[sinThe];
  if (historico) return historico[lang as keyof Nombres] ?? historico.es;
  const code = ALIAS[k] ?? ALIAS[sinThe] ?? indice().get(k) ?? indice().get(sinThe);
  return code ? countryName(code, lang) : null;
}

/**
 * «Rimini, Emilia-Romagna, Italy» → «Rimini, Emilia-Romagna, Italia». Solo se
 * toca el último trozo, y solo si es un país conocido: si no, el texto queda
 * tal cual (mejor en inglés que mal traducido).
 */
export function lugarDeNacimiento(lugar: string | null | undefined, lang: string): string | null {
  if (!lugar?.trim()) return null;
  const partes = lugar.split(',');
  const ultimo = partes[partes.length - 1];
  // A veces añaden la actualidad entre corchetes: «Kiev, Russian Empire [now Ukraine]».
  const m = ultimo.match(/^(\s*)([^[\]]+?)(\s*\[.*\])?\s*$/);
  if (!m) return lugar.trim();
  const traducido = traducirPais(m[2], lang);
  if (!traducido) return lugar.trim();
  partes[partes.length - 1] = `${m[1]}${traducido}`;
  return partes.join(',').trim();
}
