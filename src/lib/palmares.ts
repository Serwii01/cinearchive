import { useTranslations, type Lang } from '../i18n/ui';
import festivals from '../data/festivals.json';
import { years, keys, categoryYears, section, source, edition, type Category, type Candidate } from './goya';
import { awards } from './awards';

export type Festival = 'goya' | keyof typeof festivals;
type Film = { title:string; id?:number|null; external?:string };
type Entry = Candidate & { es?:string; external?: string; also?:Film[] };
type Group = { key:string; section:string; name:string; entries:Entry[] };
type DateInfo = { year:number; code:string; number:number; highlights:(Film & {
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

export function official(f:Festival, date:DateInfo, key:string) {
  if(f==='goya') return source(date.year,key as Category);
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
