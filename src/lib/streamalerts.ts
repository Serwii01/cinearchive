/**
 * Avisos de «ya está en tu plataforma» — la parte pura (tiene tests). La tarea
 * diaria que pregunta a TMDB y escribe los avisos está en streamjob.ts.
 *
 * Solo avisan la suscripción, lo gratis y lo gratis con anuncios: que una
 * película se pueda alquilar o comprar no es una novedad para nadie (casi
 * todas se pueden) y llenaría las notificaciones de ruido.
 */
import type { WatchAvailability, WatchProvider, WatchType } from './tmdb';

export const ALERT_TYPES: ReadonlySet<WatchType> = new Set(['sub', 'free', 'ads']);

/** Las plataformas de una región que cuentan para avisar, sin repetir plataforma. */
export function alertableProviders(av: WatchAvailability | undefined): WatchProvider[] {
  const seen = new Set<number>();
  const out: WatchProvider[] = [];
  for (const p of av?.providers ?? []) {
    if (!ALERT_TYPES.has(p.type) || seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
  }
  return out;
}

/**
 * Las plataformas que hay ahora y no había en la foto anterior. Sin foto
 * anterior (la primera vez que se mira esa película) no hay novedades: lo que
 * ya estaba cuando alguien la apuntó no es un aviso, es lo que dice la ficha.
 */
export function newArrivals(prevIds: readonly number[] | null, now: WatchProvider[]): WatchProvider[] {
  if (prevIds == null) return [];
  const before = new Set(prevIds);
  return now.filter((p) => !before.has(p.id));
}

export interface SnapshotDiff {
  /** Plataformas que acaban de llegar (con su tipo: suscripción, gratis, anuncios). */
  arrivals: WatchProvider[];
  /** Ids de las que se han ido: faltaban ya en la comprobación anterior y siguen sin estar. */
  departures: number[];
  /** Lo que se guarda como foto nueva: lo que hay más lo que falta por primera vez. */
  providerIds: number[];
  /** Las que faltan por primera vez: si mañana siguen sin estar, se avisa. */
  pendingOut: number[];
}

/**
 * Compara la foto anterior con lo que hay ahora. Las llegadas avisan a la
 * primera; las salidas, a la segunda vez que falta una plataforma, porque
 * JustWatch a veces pierde una un día y la recupera al siguiente, y un aviso de
 * «se ha ido» que no es verdad es peor que uno que llega un día tarde.
 *
 * Ni TMDB ni JustWatch dicen cuándo VA a irse una película: solo se puede
 * avisar de que ya se fue. Sin foto anterior no hay nada que avisar.
 */
export function compareSnapshot(
  prevIds: readonly number[] | null,
  prevPending: readonly number[] | null,
  now: WatchProvider[],
): SnapshotDiff {
  const nowIds = new Set(now.map((p) => p.id));
  if (prevIds == null) return { arrivals: [], departures: [], providerIds: [...nowIds], pendingOut: [] };
  const before = new Set(prevIds);
  const pending = new Set(prevPending ?? []);
  const departures: number[] = [];
  const pendingOut: number[] = [];
  for (const id of before) {
    if (nowIds.has(id)) continue;
    if (pending.has(id)) departures.push(id);
    else pendingOut.push(id);
  }
  return {
    arrivals: now.filter((p) => !before.has(p.id)),
    departures,
    providerIds: [...nowIds, ...pendingOut],
    pendingOut,
  };
}

/** ¿Le interesa esta plataforma? Sin plataformas elegidas, todas. */
export function wantsProvider(userProviders: readonly number[], providerId: number): boolean {
  return userProviders.length === 0 || userProviders.includes(providerId);
}
