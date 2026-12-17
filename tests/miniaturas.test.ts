import { expect, it } from 'vitest';
import { stat } from 'node:fs/promises';
import sharp from 'sharp';
import { getStaticPaths, GET } from '../src/pages/cinema/mini/[...imagen]';

it('genera miniaturas ligeras en las tres colecciones sin deformar las imágenes', async () => {
  const rutas = await getStaticPaths();
  expect(new Set(rutas.map(r => r.params.imagen)).size).toBe(rutas.length);
  for (const tipo of ['cinema', 'covers', 'library']) {
    const ruta = rutas.find(r => r.params.imagen.startsWith(tipo + '/'))!;
    const original = await sharp(ruta.props.origen).metadata();
    const res = await GET(ruta);
    expect(res.headers.get('Content-Type')).toBe('image/webp');
    const datos = Buffer.from(await res.arrayBuffer());
    const mini = await sharp(datos).metadata();
    expect(mini.width).toBe(Math.min(400, original.width));
    expect(Math.abs(mini.height - original.height * mini.width / original.width)).toBeLessThan(1);
    expect(datos.length).toBeLessThanOrEqual((await stat(ruta.props.origen)).size);
  }
});
