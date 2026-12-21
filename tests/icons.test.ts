import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { iconSvg, ratingSvg } from '../src/lib/ui/icons';
import { starParts } from '../src/lib/stars';

// Algunos móviles colorean incluso los pictogramas sin selector de presentación.
// Se conserva el símbolo legal de copyright en las atribuciones.
const emoji = /(?!©)[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u20E3✓↻✕⌕]/u;
function decode(text: string) {
  return text.replace(/&#x([\da-f]+);|&#(\d+);|\\u\{([\da-f]+)\}|\\u([\da-f]{4})/gi,
    (raw, hex, dec, point, unit) => {
      const n = dec ? Number(dec) : parseInt(hex ?? point ?? unit,16);
      return n <= 0x10ffff ? String.fromCodePoint(n) : raw;
    });
}

it('la interfaz y los datos publicados usan iconos en vez de emojis', () => {
  const found: string[] = [];
  for (const dir of ['src','public']) {
    for (const file of readdirSync(dir,{recursive:true,encoding:'utf8'})) {
      if (!/\.(?:astro|[cm]?[jt]sx?|css|html|json|mdx?|txt|svg|webmanifest)$/i.test(file)) continue;
      const path = join(dir,file);
      const text = decode(readFileSync(path,'utf8'));
      if (!emoji.test(text)) continue;
      text.split('\n').forEach((line,i)=>{
        if (/^\s*(?:\/\/|\/\*|\* |{\s*\/\*)/.test(line)) return;
        if (emoji.test(line)) found.push(path+' '+(i+1));
      });
    }
  }
  expect(found).toEqual([]);
});

it('detecta secuencias, banderas y entidades, incluso sin selector de color',()=>{
  for (const s of ['&#x2197;', '&#9654;', '\\uD83C\\uDDEA\\uD83C\\uDDF8', '1\\uFE0F\\u20E3', '\\u{1F512}']) {
    expect(decode(s)).toMatch(emoji);
  }
  expect('© 2026').not.toMatch(emoji);
});

it('los controles usan trazados SVG y las medias notas mantienen sus cinco posiciones',()=>{
  for (const name of ['external','play','menu','close','search','reply','star'] as const) {
    expect(iconSvg(name)).toMatch(/^<svg aria-hidden="true".*<path d="M/);
  }
  for(let n=1;n<=10;n++){
    const svg=ratingSvg(starParts(n/2));
    expect(svg.match(/<g /g)).toHaveLength(5);
    expect(svg.match(/<path/g)).toHaveLength(5+n%2);
  }
});
