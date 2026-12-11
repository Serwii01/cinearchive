import { hoyMadrid } from './hoy';

/**
 * Altas programadas de películas, libros y revistas: un elemento con `alta`
 * (AAAA-MM-DD) no existe para la web hasta ese día de Madrid, como los
 * artículos con fecha futura (lib/articles.ts). Así se pueden dejar preparadas
 * varias altas y que salga una cada jueves sin desplegar.
 */
export interface ConAlta {
  /** Día en que aparece, AAAA-MM-DD. Sin él, está desde siempre. */
  alta?: string;
}

export const publicado = (item: ConAlta, hoy: string = hoyMadrid()): boolean => !item.alta || item.alta <= hoy;

/**
 * La lista tal como está hoy, recalculada al cambiar el día.
 *
 * Es un Proxy sobre un array, y no una función, porque el catálogo se lee en
 * más de veinte sitios como un array normal (`pdFilms.find`, `books.length`,
 * `for…of`); cambiarlos todos por una llamada era fácil de olvidar en el
 * siguiente. El proceso del servidor vive días entre despliegues: una
 * constante calculada al arrancar se quedaría sin las altas de los jueves.
 */
export function listaDelDia<T extends ConAlta>(todas: T[], ahora: () => number = Date.now): T[] {
  // Sin altas programadas (lo normal), la lista de siempre y sin coste.
  if (!todas.some((i) => i.alta)) return todas;
  let dia = '';
  let actual: T[] = [];
  const hoy = (): T[] => {
    const d = hoyMadrid(ahora());
    if (d !== dia) {
      dia = d;
      actual = todas.filter((i) => publicado(i, d));
    }
    return actual;
  };
  return new Proxy([] as T[], {
    get: (_, prop) => {
      const lista = hoy();
      const v = Reflect.get(lista, prop, lista);
      return typeof v === 'function' ? v.bind(lista) : v;
    },
    has: (_, prop) => Reflect.has(hoy(), prop),
    ownKeys: () => Reflect.ownKeys(hoy()),
    getOwnPropertyDescriptor: (_, prop) => {
      const d = Reflect.getOwnPropertyDescriptor(hoy(), prop);
      // `length` del destino vacío no es configurable: el Proxy debe declararlo igual.
      if (d && prop === 'length') d.configurable = false;
      return d;
    },
    set: () => false, // el catálogo es de solo lectura
  });
}
