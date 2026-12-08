/**
 * Reparto y equipo COMPLETOS de una película, para «Ver todo el reparto» de la
 * ficha. La ficha guarda en films_cache solo los diez primeros actores y una
 * docena de cargos (lo que pinta sin pedir nada); el resto —cientos de
 * entradas en una superproducción— se pide aquí, cuando alguien lo abre, y se
 * guarda unas horas en memoria. Solo servidor.
 */
import { createMemo } from './memo';
import { registerCache } from './cache-registry';

export interface CastCredit {
  id: number;
  name: string;
  character: string;
  profile: string | null;
}
export interface CrewCredit {
  id: number;
  name: string;
  job: string;
  department: string;
  profile: string | null;
}
export interface FullCredits {
  cast: CastCredit[];
  /** Por departamento, en el orden de DEPARTMENTS; dentro, cada persona una vez con todos sus cargos. */
  crew: { department: string; people: { id: number; name: string; jobs: string[]; profile: string | null }[] }[];
}

/** Orden de los departamentos del equipo: lo que más se busca primero. */
export const DEPARTMENTS = ['Directing', 'Writing', 'Production', 'Camera', 'Editing', 'Sound', 'Art', 'Costume & Make-Up', 'Visual Effects', 'Lighting', 'Crew'] as const;

/** Dentro de cada departamento, los cargos principales arriba. */
const JOB_RANK: Record<string, number> = {
  Director: 0, Screenplay: 1, Writer: 1, Novel: 2, Story: 2, Producer: 3, 'Executive Producer': 4,
  'Director of Photography': 0, Editor: 0, 'Original Music Composer': 0, 'Production Design': 0, 'Costume Design': 0, Casting: 5,
};

/** Agrupa el crew de TMDB por departamento y junta los cargos de una misma persona. Pura (tiene tests). */
export function agrupaEquipo(crew: { id: number; name: string; job: string; department: string; profile_path?: string | null }[]): FullCredits['crew'] {
  const porDep = new Map<string, Map<number, { id: number; name: string; jobs: string[]; profile: string | null; rank: number }>>();
  for (const c of crew) {
    const dep = (DEPARTMENTS as readonly string[]).includes(c.department) ? c.department : 'Crew';
    if (!porDep.has(dep)) porDep.set(dep, new Map());
    const gente = porDep.get(dep)!;
    const ya = gente.get(c.id);
    const rank = JOB_RANK[c.job] ?? 9;
    if (ya) {
      if (!ya.jobs.includes(c.job)) ya.jobs.push(c.job);
      ya.rank = Math.min(ya.rank, rank);
    } else gente.set(c.id, { id: c.id, name: c.name, jobs: [c.job], profile: c.profile_path ?? null, rank });
  }
  return DEPARTMENTS.filter((d) => porDep.has(d)).map((department) => ({
    department,
    people: [...porDep.get(department)!.values()].sort((a, b) => a.rank - b.rank).map(({ rank: _r, ...p }) => p),
  }));
}

const memo = createMemo<FullCredits>(6 * 3600_000, 300);
registerCache({ id: 'film-credits', label: 'Repartos completos de las fichas', ttlMs: 6 * 3600_000, maxKeys: 300, size: () => memo.size, clear: () => memo.clear() });

/** Créditos completos (TMDB /movie/:id/credits), con memoria de 6 h. */
export function getFullCredits(tmdbId: number): Promise<FullCredits> {
  return memo.get(String(tmdbId), async () => {
    const key = process.env.TMDB_API_KEY;
    if (!key) throw new Error('TMDB_API_KEY');
    const res = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}/credits?api_key=${key}`, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`TMDB ${res.status}`);
    const d = (await res.json()) as {
      cast?: { id: number; name: string; character?: string; profile_path?: string | null; order?: number }[];
      crew?: { id: number; name: string; job: string; department: string; profile_path?: string | null }[];
    };
    return {
      cast: (d.cast ?? [])
        .slice()
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
        .map((c) => ({ id: c.id, name: c.name, character: c.character ?? '', profile: c.profile_path ?? null })),
      crew: agrupaEquipo(d.crew ?? []),
    };
  });
}
