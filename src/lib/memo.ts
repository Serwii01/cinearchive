/**
 * Caché en memoria con caducidad (TTL), para no repetir trabajo caro entre
 * peticiones: consultas a BD y llamadas a APIs externas que devuelven lo mismo
 * durante minutos u horas.
 *
 * Igual que el rate limiter, vive en el proceso Node del VPS (una instancia). Si
 * algún día se escalara a varias, migrar a Redis. Por eso se acota el tamaño: la
 * caché nunca debe convertirse en una fuga de memoria.
 */

// Para índices públicos costosos. Solo se conserva una versión y, mientras
// se renueva, los lectores siguen recibiendo el último resultado correcto.
export function refreshingValue<T>(load: () => Promise<T>, ttl = 6 * 3600_000) {
  let last: { value: T; expires: number } | undefined;
  let pending: Promise<T> | undefined;
  return async (): Promise<T> => {
    if (last && Date.now() < last.expires) return last.value;
    if (!pending) {
      pending = Promise.resolve().then(load).then(value => {
        last = { value, expires: Date.now() + ttl };
        return value;
      }).finally(() => { pending = undefined });
      // En frío el fallo llega al solicitante. En caliente evitamos que los
      // rastreadores saturen la base repitiendo el intento en cada petición.
      if (last) void pending.catch(() => {
        if (last) last.expires = Date.now() + 60_000;
      });
    }
    return last ? last.value : pending;
  };
}

interface Entry<T> {
  value: T;
  expires: number;
}

export interface Memo<T> {
  /** Devuelve el valor cacheado, o lo calcula con `fn` y lo guarda. */
  get(key: string, fn: () => Promise<T>): Promise<T>;
  /** Invalida una clave (o toda la caché si no se pasa clave). */
  clear(key?: string): void;
  /** Nº de entradas vivas (para diagnóstico). */
  readonly size: number;
}

/**
 * Crea una caché con TTL fijo. `maxKeys` es la cota dura: al alcanzarla se hace
 * una purga de lo caducado y, si aún no baja, se descartan las entradas más
 * antiguas (el Map de JS conserva el orden de inserción).
 *
 * Las promesas en vuelo se cachean también, así que N peticiones simultáneas a
 * la misma clave disparan UNA sola llamada (evita la estampida de caché). Si la
 * promesa falla, la entrada se retira para poder reintentar en la siguiente.
 */
export function createMemo<T>(ttlMs: number, maxKeys = 500): Memo<T> {
  const map = new Map<string, Entry<Promise<T>>>();

  function evict(now: number): void {
    for (const [k, e] of map) {
      if (e.expires <= now) map.delete(k);
    }
    while (map.size >= maxKeys) {
      const oldest = map.keys().next();
      if (oldest.done) break;
      map.delete(oldest.value);
    }
  }

  return {
    get(key, fn) {
      const now = Date.now();
      const hit = map.get(key);
      if (hit && hit.expires > now) return hit.value;

      if (map.size >= maxKeys) evict(now);

      const value = fn().catch((err) => {
        map.delete(key); // no se cachean los fallos: la siguiente petición reintenta
        throw err;
      });
      map.set(key, { value, expires: now + ttlMs });
      return value;
    },
    clear(key) {
      if (key === undefined) map.clear();
      else map.delete(key);
    },
    get size() {
      return map.size;
    },
  };
}
