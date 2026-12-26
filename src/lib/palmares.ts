import { useTranslations, type Lang } from '../i18n/ui';
import festivals from '../data/festivals.json';
import { years, keys, categoryYears, section, source, edition, type Category, type Candidate } from './goya';
import { awards } from './awards';

export type Festival = 'goya' | keyof typeof festivals;
type Film = { title:string; id?:number|null; external?:string };
type Entry = Candidate & { es?:string; external?: string; also?:Film[] };
type Group = { key:string; section:string; name:string; entries:Entry[] };
type DateInfo = { source?:string; year:number; code:string; number:number; highlights:(Film & {
  credit:string; titles?:Partial<Record<Lang,string>> | null
})[] };
type CategoryInfo = { key:string; section:string; name:string; codes:string[] };
export const archives:Record<Festival,{editions:DateInfo[]; categories:CategoryInfo[]}> = {
  ...festivals,
  goya:{
    editions:years.map(year=>({year,code:String(year),number:year-1986,
      highlights:awards.find(a=>a.key==='goya')!.winners.filter(w=>w.year===year)
        .map(w=>({title:w.title,id:w.tmdbId,credit:w.director??'',titles:w.titles}))})),
    categories:keys.map(key=>({key,section:section(key),name:key,codes:categoryYears(key).map(String)})),
  },
};

const files = import.meta.glob<{groups:Group[]}>('../data/international/*/*.json',{import:'default'});
export async function groupsFor(f:Festival, code:string):Promise<Group[]> {
  if(f==='goya') return (await edition(Number(code))).groups.map(g=>({...g,name:g.key,section:section(g.key)}));
  return (await files['../data/international/'+f+'/'+code+'.json']()).groups;
}

// Cada premio usa el concurso del jurado que lo concede. Los premios de
// trayectoria y los que cruzan varias secciones mantienen su propio palmarés.
function competitionSection(festival: Festival, group: Group): string | undefined {
  const {key,section} = group;
  if (section === 'selection') return;
  if (festival === 'sansebastian') {
    if (/perla-del-cantabrico|nuevos-realizadores|primera-obra|documental-de-creacion|critica-internacional/.test(key)) return;
    if (section === 'shorts') return 'selection-en-competition-courts';
    return 'selection-en-competition';
  }
  if (festival !== 'cannes') return;
  if (key.includes('un-certain-regard')) return 'selection-un-certain-regard';
  if (/^(palme-d-or-du-court-metrage|mention-speciale-court-metrage)$/.test(key)) return 'selection-en-competition-courts';
  if (/^prix-de-la-cinef$|^(premier|deuxieme|troisieme)-prix-de-la-cinef$/.test(key)) return 'selection-la-cinef';
  if (/^(palme-d-or|grand-prix(?:-du-jury|-special-du-jury)?|prix-du-jury|prix-special(?:-du-jury)?|mention-speciale|prix-de-la-mise-en-scene|prix-du-scenario|prix-d-interpretation-(?:feminine|masculine)|prix-du-meilleur-second-role.*|meilleur-role-de-composition-.*)$/.test(key)) {
    return 'selection-en-competition';
  }
}

function competitionTitles(entry: Entry): Set<string> {
  const clean = (title: string) => title.normalize('NFD').replace(/\p{M}/gu,'')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  return new Set([entry.title, entry.es ?? ''].flatMap(title => title.split(/\s+\/\s+/))
    .flatMap(title => [title, title.replace(/\s*\([^)]*\)/g,''), ...Array.from(title.matchAll(/\(([^)]+)\)/g), match => match[1])])
    .map(clean).filter(Boolean));
}

export function groupsWithCompetition(festival: Festival, groups: Group[]): Group[] {
  return groups.map(group => {
    const selectionKey = competitionSection(festival, group);
    if (!selectionKey) return group;
    const selection = groups.find(candidate => candidate.key === selectionKey);
    if (!selection) return group;
    const winners = group.entries.filter(entry => entry.win);
    const winnerTitles = new Set(winners.flatMap(entry => [...competitionTitles(entry)]));
    const winnerIds = new Set(winners.map(entry => entry.id).filter(Boolean));
    const nominees = selection.entries.filter(entry => !winnerIds.has(entry.id)
      && ![...competitionTitles(entry)].some(title => winnerTitles.has(title)));
    return { ...group, entries: [...group.entries, ...nominees] };
  });
}

export function official(f:Festival, date:DateInfo, key:string) {
  if(f==='goya') return source(date.year,key as Category);
  if(f==='sansebastian' && key.startsWith('selection-')) {
    return 'https://www.sansebastianfestival.com/'+date.year+'/secciones_y_peliculas/8/es';
  }
  if(date.source) return date.source;
  // La Academia numera las URL por ceremonia, incluso las dos celebradas en 1930.
  if(f==='oscars') return 'https://www.oscars.org/oscars/ceremonies/'+(1928+date.number);
  return 'https://www.festival-cannes.com/retrospective/'+date.year+'/'+(key.startsWith('selection-')?'selection':'palmares')+'/';
}

const labels = {
  'best-picture':'mejor-pelicula',directing:'mejor-direccion',
  'actor-in-a-leading-role':'mejor-actor-protagonista','actress-in-a-leading-role':'mejor-actriz-protagonista',
  'actor-in-a-supporting-role':'mejor-actor-de-reparto','actress-in-a-supporting-role':'mejor-actriz-de-reparto',
  'animated-feature-film':'mejor-pelicula-de-animacion','short-film-animated':'mejor-cortometraje-de-animacion',
  casting:'casting',cinematography:'mejor-direccion-de-fotografia','costume-design':'mejor-diseno-de-vestuario',
  'documentary-feature':'mejor-pelicula-documental','documentary-short-subject':'mejor-cortometraje-documental',
  'film-editing':'mejor-montaje','international-feature-film':'international','short-film-live-action':'mejor-cortometraje-de-ficcion',
  'makeup-and-hairstyling':'mejor-maquillaje-y-peluqueria','music-original-score':'mejor-musica-original',
  'music-original-song':'mejor-cancion-original','art-direction':'mejor-direccion-artistica','sound-mixing':'mejor-sonido',
  'visual-effects':'mejores-efectos-especiales','writing-adapted-screenplay':'mejor-guion-adaptado',
  'writing-original-screenplay':'mejor-guion-original','honorary-award':'honorary',
  'palme-d-or':'palme','grand-prix':'grand','prix-du-jury':'jury','prix-de-la-mise-en-scene':'mejor-direccion',
  'prix-du-scenario':'mejor-guion','prix-d-interpretation-feminine':'actress','prix-d-interpretation-masculine':'actor',
  'palme-d-or-du-court-metrage':'shortPalme','selection-en-competition':'comp','selection-hors-competition':'out',
  'selection-en-competition-courts':'shortComp','selection-seances-speciales':'specialShows',
} as const;

export function prizeLabel(f:Festival,key:string,lang:Lang,original?:string) {
  const t = useTranslations(lang);
  if(f==='goya') return t(`prize.${key as Category}`);
  // El premio principal de Cannes cambió de nombre en varias etapas.
  if(key==='palme-d-or' && original?.startsWith('Grand Prix')) return original;
  const label = labels[key as keyof typeof labels];
  return label ? t(`prize.${label}`) : original ?? archives[f].categories.find(g=>g.key===key)?.name ?? key;
}
