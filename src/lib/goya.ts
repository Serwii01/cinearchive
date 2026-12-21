import { useTranslations, type Lang } from '../i18n/ui';
import categories from '../data/goya-years.json';
import festivals from '../data/festivals.json';
import { slugify } from './slug';

export type Category = keyof typeof categories;
export type Candidate = { title: string; credit: string; win: boolean; id?: number; poster?: string | null };
export type Group = { key: Category; entries: Candidate[] };
export type Edition = { year: number; groups: Group[] };

export const years = categories['mejor-pelicula'].slice().reverse();
export const keys = Object.keys(categories) as Category[];
export const categoryYears = (key: Category) => categories[key].slice().reverse();
export const decade = (year: number) => Math.floor(year / 10) * 10;
export const decades = (dates: number[]) => [...new Set(dates.map(decade))].sort((a,b) => b-a);
export const prizePaths = [
  'goya', 'oscars', 'cannes',
  ...Object.entries(festivals).flatMap(([f,data])=>[
    ...data.editions.map(e=>f+'/'+e.code),
    ...data.categories.map(g=>f+'/category/'+g.key),
  ]),
  ...years.map(y => 'goya/' + y),
  ...keys.map(k => 'goya/category/' + k),
];

// El detalle de las candidaturas se carga solo para la edición o década pedida.
const files = import.meta.glob<Edition>('../data/goya/*.json', { import: 'default' });
export function edition(year: number) {
  return files[`../data/goya/${year}.json`]();
}

export const source = (year: number, key: Category) => 'https://www.premiosgoya.com/' + (
  key === 'honor' ? 'los-goya/goyas-de-honor/' + (year < 2017 ? 'page/' + (1+Math.floor((2026-year)/10)) + '/' : '') :
  key === 'internacional' ? 'los-goya/goyas-internacionales/' :
  (year - 1986) + '-edicion/nominaciones/por-categoria/'
);

export async function searchPrizes(query: string) {
  const q = slugify(query);
  if (!q) return [];
  const { default: index } = await import('../data/goya-search.json');
  const results = index.filter(x => slugify(x.year+' '+x.title+' '+x.credit).includes(q))
    .map(x => ({ ...x, path: 'goya/' + x.year + '#' + x.key, festival: 'goya' as const }));
  const { default: raw } = await import('../data/palmares.txt?raw');
  const others = [];
  // Cada línea empieza por el texto normalizado. Solo se desglosan las coincidencias.
  let start = 0;
  while (start < raw.length) {
    const pos = raw.indexOf(q,start);
    if (pos < 0) break;
    const line = raw.lastIndexOf('\n',pos)+1;
    const end = raw.indexOf('\n',pos);
    if (pos < raw.indexOf('\t',line)) {
      const [,fest,code,y,key,title,credit,won] = raw.slice(line,end<0?undefined:end).split('\t');
      const festival = fest as 'oscars'|'cannes';
      others.push({festival,year:Number(y),key,title,credit,win:won.trimEnd()==='1',path:festival+'/'+code+'#'+key});
    }
    if (end < 0) break;
    start = end+1;
  }
  return [...results,...others].sort((a,b) => b.year-a.year);
}

export function section(key: Category) {
  if (key.includes('cortometraje')) return 'shorts';
  if (/actor|actriz/.test(key)) return 'cast';
  if (key === 'honor' || key === 'internacional') return 'special';
  if (key.includes('pelicula') || key === 'mejor-direccion' || key === 'mejor-direccion-novel') return 'main';
  return 'craft';
}

export function creditText(text: string, lang: Lang) {
  const t = useTranslations(lang);
  return text.replaceAll('Dirección:',t('dept.directing')+':')
    .replaceAll('Producción:',t('dept.production')+':')
    .replace(/Compositor(es)?:/g,t('prize.composers')+':')
    .replaceAll('Letra:',t('prize.lyrics')+':').replaceAll('Música:',t('film.music')+':');
}
