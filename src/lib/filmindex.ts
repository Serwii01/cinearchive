import { sql } from 'drizzle-orm';
import { db } from '../db/client';
import type { Lang } from '../i18n/ui';
import { curatedFilmIds, MIN_VOTOS, prizeWinners } from './indexable';
import { refreshingValue } from './memo';
import { filmSlug } from './slug';
import type { Titles } from './titles';

export type IndexFilm = {
  tmdbId: number;
  titles: Titles;
  year: string | null;
  fetchedAt: Date;
};

// La consulta del sitemap lee el JSON de las fichas y en el VPS llegó a tardar
// 21 s. Una sola selección para todas las letras, idiomas y el XML. Las visitas
// simultáneas comparten también la carga en curso. Los errores no se guardan.
const MAX = 2500;
export const indexFilms = refreshingValue(selectFilms);

async function selectFilms(): Promise<IndexFilm[]> {
  const curadas = sql.raw(`ARRAY[${[...curatedFilmIds()].join(',') || '0'}]::int[]`);
  // Un único acceso al JSON comprimido por ficha. El orden del palmarés
  // permite dar prioridad a las últimas ganadoras sin ampliar el índice.
  const premios = '{' + [...prizeWinners].join(',') + '}';
  const res = await db.execute<IndexFilm>(sql`
    select f.tmdb_id as "tmdbId",
           f.titles,
           left(m.release_date, 4) as year,
           f.fetched_at as "fetchedAt"
    from films_cache f
    cross join lateral jsonb_to_record(f.tmdb) as m(adult boolean, overview text, vote_count int, release_date text)
    left join unnest(${premios}::int[]) with ordinality as p(id, puesto) on p.id = f.tmdb_id
    left join (select tmdb_id, count(*) as n from user_films group by tmdb_id) u on u.tmdb_id = f.tmdb_id
    where f.titles is not null
      and coalesce(m.adult, false) = false
      and (
        f.tmdb_id = any(${curadas})
        or (m.overview ~ '[^[:space:]]' and (
          p.id is not null or coalesce(m.vote_count, 0) >= ${MIN_VOTOS}
          -- Lo que solo está aquí: reseñas públicas y conversaciones del foro.
          or exists (select 1 from user_films r join profile p on p.user_id = r.user_id
                      where r.tmdb_id = f.tmdb_id and p.is_private = false
                        and r.note is not null and length(trim(r.note)) > 0)
          or exists (select 1 from forum_cites c where c.kind = 'film' and c.ref = f.tmdb_id::text)
        ))
      )
    order by (f.tmdb_id = any(${curadas})) desc,
             coalesce(p.puesto <= 150, false) desc, coalesce(u.n, 0) desc, (p.id is not null) desc,
             coalesce(m.vote_count, 0) desc, f.tmdb_id
    limit ${MAX}`);
  return res.rows;
}

// Agrupamos las iniciales menos frecuentes para no crear páginas casi vacías.
export const filmGroups = ['0', 'a', 'b-c', 'd', 'e', 'f-h', 'i-k', 'l', 'm-o', 'p-r', 's', 't', 'u-v', 'w-z'];
export const groupLabel = (key: string) => key === '0' ? '0–9 / #' : key.toUpperCase().replace('-', '–');

const articles: Record<Lang, RegExp> = {
  es: /^(?:el|la|los|las)\s+/i,
  en: /^(?:the|a|an)\s+/i,
  gl: /^(?:o|a|os|as|el|la|los|las)\s+/i,
  eu: /^(?:el|la|los|las)\s+/i,
  ca: /^(?:(?:el|la|els|les|los|las)\s+|l['’])/i,
};

function sortKey(title: string, lang: Lang) {
  const clean = title.trim().replace(/^[\p{P}\s]+/u, '');
  return clean.replace(articles[lang], '') || clean;
}

function filmGroup(key: string): string {
  const letter = key.normalize('NFD').toLowerCase().charAt(0);
  return filmGroups.find(key => letter >= key[0] && letter <= key.at(-1)!) ?? '0';
}

export function filmsInGroup(rows: IndexFilm[], lang: Lang, group: string) {
  const compare = new Intl.Collator(lang, { numeric: true, sensitivity: 'base' });
  const result = [];
  for (const { tmdbId, titles, year } of rows) {
    const title = titles[lang] || titles.es || titles.en;
    if (!title) continue;
    const key = sortKey(title, lang);
    if (filmGroup(key) === group) result.push({ title, key, year, slug: filmSlug(tmdbId, title) });
  }
  return result.sort((a, b) => compare.compare(a.key, b.key) || (a.year ?? '').localeCompare(b.year ?? ''));
}
