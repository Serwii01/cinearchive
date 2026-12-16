import type { Article } from '../articles';
import goya2027 from './nominaciones-goya-2027';
import expresionismoAleman from './expresionismo-aleman';
import busterKeaton from './buster-keaton';
import cineNegro from './cine-negro-serie-b';
import pionerosAnimacion from './pioneros-animacion';
import montajeSovietico from './montaje-sovietico';
import vanguardias from './vanguardias';
import chaplinVagabundo from './chaplin-vagabundo';
import serieBTerror from './serie-b-terror';
import cineLibre from './cine-libre';
import screwball from './screwball';
import aventurasDelMudo from './aventuras-del-mudo';
import monstruosDelMudo from './monstruos-del-mudo';

/**
 * Artículos programados: escritos de antemano, cada uno con su fecha de salida
 * (`date`, un jueves por semana). Hasta ese día no se ven en la web
 * (lib/articles.ts, publishedArticles). Uno por archivo para que se lean y se
 * revisen solos; cuando ya hayan salido todos pueden quedarse aquí: no cuestan
 * nada.
 */
export const programados: Article[] = [
  expresionismoAleman,
  busterKeaton,
  goya2027,
  cineNegro,
  pionerosAnimacion,
  montajeSovietico,
  vanguardias,
  chaplinVagabundo,
  serieBTerror,
  cineLibre,
  screwball,
  aventurasDelMudo,
  monstruosDelMudo,
];
