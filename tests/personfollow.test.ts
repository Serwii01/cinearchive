import { describe, expect, it } from 'vitest';
import { deptLabelKey } from '../src/lib/personfollow';
import { ui } from '../src/i18n/ui';

describe('deptLabelKey (oficio en la lista «Figuras» del perfil)', () => {
  it('traduce los oficios principales de TMDB', () => {
    expect(deptLabelKey('Acting')).toBe('search.dept.acting');
    expect(deptLabelKey('Directing')).toBe('search.dept.directing');
    expect(deptLabelKey('Writing')).toBe('search.dept.writing');
    expect(deptLabelKey('Production')).toBe('search.dept.production');
  });

  it('el resto del equipo va como «Equipo técnico»', () => {
    expect(deptLabelKey('Sound')).toBe('search.dept.other');
    expect(deptLabelKey('Camera')).toBe('search.dept.other');
  });

  it('sin oficio no pone etiqueta', () => {
    expect(deptLabelKey(null)).toBeNull();
    expect(deptLabelKey('')).toBeNull();
  });

  it('todas las claves existen en los 5 idiomas', () => {
    const claves = ['Acting', 'Directing', 'Writing', 'Production', 'Sound'].map((d) => deptLabelKey(d)!);
    for (const lang of Object.keys(ui) as (keyof typeof ui)[]) {
      for (const k of [...claves, 'profile.figures', 'profile.figuresTitle', 'profile.noFigures']) {
        expect((ui[lang] as Record<string, string>)[k], `${lang}:${k}`).toBeTruthy();
      }
    }
  });
});
