import { describe, expect, it } from 'vitest';
import data from '../src/data/youtube.json';
import pd from '../src/data/pdfilms.json';
import { enCastellano, idiomasTexto, videoValido, youtubeDe, ytTitulo } from '../src/lib/youtube';

describe('youtube.json', () => {
  const items = data.items as { tmdbId: number; video: string; canal: string; subtitulos: string[]; sinDialogos?: boolean; alta?: string }[];

  it('cada entrada tiene ficha, vídeo válido, canal y subtítulos o es sin diálogos', () => {
    for (const p of items) {
      expect(Number.isInteger(p.tmdbId) && p.tmdbId > 0, String(p.tmdbId)).toBe(true);
      expect(videoValido(p.video), p.video).toBe(true);
      expect(p.canal.trim().length, p.video).toBeGreaterThan(0);
      expect(p.subtitulos.length > 0 || p.sinDialogos === true, p.video).toBe(true);
      for (const s of p.subtitulos) expect(s, p.video).toMatch(/^[a-z]{2}$/);
      if (p.alta) expect(p.alta).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('cada entrada tiene lo que pinta Cine abierto (scripts/fetch-youtube.mjs)', () => {
    for (const p of items as { tmdbId: number; titulo?: string; year?: number; director?: string }[]) {
      expect(p.titulo, String(p.tmdbId)).toBeTruthy();
      expect(p.year, String(p.tmdbId)).toBeGreaterThan(1890);
      expect(p.director, String(p.tmdbId)).toBeTruthy();
    }
  });

  it('ni películas ni vídeos repetidos', () => {
    expect(new Set(items.map((p) => p.tmdbId)).size).toBe(items.length);
    expect(new Set(items.map((p) => p.video)).size).toBe(items.length);
  });

  it('nada que ya esté en Cine abierto (ahí se ve sin salir de la web)', () => {
    const enCine = new Set((pd.items as { tmdbId?: number }[]).map((p) => p.tmdbId).filter(Boolean));
    for (const p of items) expect(enCine.has(p.tmdbId), String(p.tmdbId)).toBe(false);
  });
});

describe('lib/youtube', () => {
  it('videoValido', () => {
    expect(videoValido('4HRopHsl_Hg')).toBe(true);
    expect(videoValido('corto')).toBe(false);
    expect(videoValido('4HRopHsl_Hg"><script')).toBe(false);
  });

  it('youtubeDe encuentra por tmdbId', () => {
    expect(youtubeDe(1398)?.canal).toBe('Mosfilm');
    expect(youtubeDe(-1)).toBeUndefined();
  });

  it('ytTitulo: inglés en /en y, si el castellano está en cirílico, también', () => {
    const p = { tmdbId: 1, video: 'xxxxxxxxxxx', canal: 'Mosfilm', subtitulos: ['en'] };
    expect(ytTitulo({ ...p, titulo: 'Cuando pasan las cigüeñas', title_en: 'The Cranes Are Flying' }, 'es')).toBe('Cuando pasan las cigüeñas');
    expect(ytTitulo({ ...p, titulo: 'Cuando pasan las cigüeñas', title_en: 'The Cranes Are Flying' }, 'en')).toBe('The Cranes Are Flying');
    expect(ytTitulo({ ...p, titulo: 'Мимино', title_en: 'Mimino' }, 'es')).toBe('Mimino');
    expect(ytTitulo({ ...p, titulo: 'Мимино' }, 'gl')).toBe('Мимино');
    expect(enCastellano({ ...p, subtitulos: ['en', 'es'] })).toBe(true);
  });

  it('idiomasTexto en el idioma de la página', () => {
    expect(idiomasTexto(['es'], 'es')).toBe('español');
    expect(idiomasTexto(['en', 'fr'], 'es')).toBe('inglés y francés');
    expect(idiomasTexto(['en', 'fr'], 'en')).toBe('English and French');
    expect(idiomasTexto(['es'], 'ca')).toBe('espanyol');
  });
});
