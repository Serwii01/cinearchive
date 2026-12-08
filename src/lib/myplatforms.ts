/**
 * «Mis plataformas»: el país y las plataformas de cada cuenta, para decir en
 * la ficha «está en tu Netflix» y filtrar los pendientes por «puedo verla ya».
 *
 * No hay datos nuevos: son los mismos ajustes de los avisos de «ya está en tu
 * plataforma» (user_preferences.watch_region y watch_providers, que se eligen
 * en la cuenta). Igual que los avisos, sin plataformas elegidas cuenta
 * cualquiera con suscripción o gratis.
 */
import { eq } from 'drizzle-orm';
import { db } from '../db/client';
import { userPreferences } from '../db/schema';
import { isWatchRegion } from '../data/countries';
import type { WatchAvailability, WatchProvider, WatchType } from './tmdb';

/** Lo que se puede ver ya, sin pagar por la película: suscripción, gratis o con anuncios. */
export const NOW_TYPES: readonly WatchType[] = ['sub', 'free', 'ads'];

export interface WatchPrefs {
  region: string;
  providers: number[];
}

/** País y plataformas de la cuenta; España y ninguna si no hay preferencias. */
export async function getWatchPrefs(userId: string): Promise<WatchPrefs> {
  const [row] = await db
    .select({ region: userPreferences.watchRegion, providers: userPreferences.watchProviders })
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);
  return {
    region: row && isWatchRegion(row.region) ? row.region : 'ES',
    providers: row?.providers ?? [],
  };
}

/**
 * Las plataformas de esta región donde se puede ver ya y que son tuyas. Sin
 * plataformas elegidas, todas las de NOW_TYPES. Sin repetir plataforma.
 */
export function watchNow(watch: Pick<WatchAvailability, 'providers'> | null | undefined, mine: number[]): WatchProvider[] {
  const vistos = new Set<number>();
  const mias = new Set(mine);
  const out: WatchProvider[] = [];
  for (const p of watch?.providers ?? []) {
    if (!NOW_TYPES.includes(p.type) || vistos.has(p.id)) continue;
    if (mias.size && !mias.has(p.id)) continue;
    vistos.add(p.id);
    out.push(p);
  }
  return out;
}

/** ¿Se puede ver ya en ese país? `byRegion` es la columna providers de films_cache. */
export function canWatchNow(byRegion: Record<string, WatchAvailability> | null | undefined, region: string, mine: number[]): boolean {
  return watchNow(byRegion?.[region], mine).length > 0;
}
