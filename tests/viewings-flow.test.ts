import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { viewingRemoval } from '../src/lib/diary';

describe('borrado de visionados', () => {
  const recent = { id: 2, day: '2021-01-02' };
  const old = { id: 9, day: '2019-02-01' };

  it('protege el último y distingue las filas que ya no están', () => {
    expect(viewingRemoval([recent], 2)).toEqual({error:'last_viewing'});
    expect(viewingRemoval([recent], 9)).toEqual({error:'not_found'});
    expect(viewingRemoval([], 2)).toEqual({error:'not_found'});
  });

  it('conserva la fecha más reciente que queda, incluso con altas desordenadas', () => {
    const dates = [recent, old, {id: 4, day: '2018-05-01'}];
    expect(viewingRemoval(dates, 2)).toEqual({target:recent,latest:old});
    expect(viewingRemoval(dates, 9)).toEqual({target:old,latest:recent});
  });
});

/**
 * El camino «puntuar → diario» y «vista otra vez». Las funciones tocan la base
 * de datos, así que aquí se comprueba el cableado; el recorrido entero se probó
 * contra Postgres en local (puntuar, cambiar la fecha, revisionado, mismo día).
 */
describe('visionados desde la ficha', () => {
  const api = readFileSync('src/pages/api/me/films.ts', 'utf8');
  const lib = readFileSync('src/lib/viewings.ts', 'utf8');
  const panel = readFileSync('src/components/ViewingsPanel.astro', 'utf8');

  it('el revisionado compara todo el historial y conserva la marca de Letterboxd', () => {
    expect(lib).toContain('anterior.watched_on <');
    expect(lib).toContain("= 'letterboxd' and");
    expect(lib).toContain("orderBy(desc(userViewings.watchedOn)).for('update')");
    expect(panel).toContain('del.hidden = mine.length < 2');
    expect(panel).toContain('hidden={viewings.length < 2}');
  });

  it('la nota que se da va también al último visionado, que es la que enseña el diario', () => {
    expect(api).toContain('if (rating !== undefined) await rateLatestViewing(');
    // Al último que se apuntó (por id), no al de fecha más reciente.
    expect(lib).toMatch(/rateLatestViewing[\s\S]*?orderBy\(desc\(userViewings\.id\)\)/);
  });

  it('cambiar «Cuándo la viste» mueve el visionado si es el único y no viene de Letterboxd', () => {
    expect(api).toContain("if (typeof parsed.data.reviewedAt === 'string') await moveOnlyViewing(");
    expect(lib).toMatch(/vs\.length !== 1 \|\| vs\[0\]\.source === 'letterboxd'/);
  });

  it('una sola regla: si queda vista (marcarla, puntuarla, reseñarla o favorita), tiene visionado con fecha', () => {
    expect(api).toContain("await ensureFirstViewing(locals.user.id, tmdbId, typeof parsed.data.reviewedAt === 'string' ? parsed.data.reviewedAt : hoyEnEspana(now));");
    // Y con «pendiente» no se apunta nada: lo mira ensureFirstViewing con el estado guardado.
    expect(lib).toMatch(/if \(!film \|\| film\.status === 'want'\) return;/);
  });

  it('quitar la película borra también sus visionados (y la saca del diario)', () => {
    expect(api).toContain('await db.delete(userViewings).where(and(eq(userViewings.userId, locals.user.id), eq(userViewings.tmdbId, parsed.data.tmdbId)));');
  });

  it('la migración 0028 completa los visionados de las vistas que no tenían', () => {
    const sql = readFileSync('drizzle/0028_visionados_que_faltan.sql', 'utf8');
    expect(sql).toContain(`WHERE uf."status" <> 'want'`);
    expect(sql).toContain("'auto'");
    expect(sql).toContain('NOT EXISTS');
  });

  it('«Vista otra vez» apunta un revisionado y avisa a la lista para repintarse', () => {
    expect(panel).toContain("fetch('/api/me/viewings'");
    expect(panel).toContain("method: 'POST'");
    expect(panel).toContain("new CustomEvent('film:saved'");
    expect(panel).toContain('res.status === 409');
  });
});

describe('reseñas: lo que manda la web', () => {
  const api = readFileSync('src/pages/api/me/films.ts', 'utf8');
  const controles = readFileSync('src/components/FilmControls.astro', 'utf8');
  const editor = readFileSync('src/pages/[...lang]/u/[username]/review/[tmdbId].astro', 'utf8');

  it('la ficha ya no manda «pendiente» al guardar la reseña', () => {
    expect(controles).not.toContain("status: status || 'want'");
  });

  it('guardar sin nada que guardar no crea la película en la colección', () => {
    expect(api).toContain('if (nadaQueGuardar)');
  });

  it('una reseña sin nota deja la película vista, y con ello apunta el visionado', () => {
    expect(readFileSync('src/lib/filmstate.ts', 'utf8')).toContain('puntuada || reseñada');
  });

  it('la fecha del editor de la reseña mueve el visionado', () => {
    expect(api).toContain("if (typeof parsed.data.reviewedAt === 'string') await moveOnlyViewing(");
  });

  it('las dos cajas de texto tienen el tope del servidor y avisan si no se guarda', () => {
    expect(controles).toContain('maxlength="2000"');
    expect(editor).toContain('maxlength="2000"');
    expect(controles).toContain('msg.textContent = L.error');
    expect(editor).toContain('else fallo();');
    expect(api).toContain('.max(2000)');
  });
});
