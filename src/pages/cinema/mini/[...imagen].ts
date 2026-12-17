import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

// Se calculan al compilar, incluidas las altas futuras. En el VPS solo se
// sirven archivos estáticos. El origen viene del inventario, nunca de la URL.
export const prerender = true;

export async function getStaticPaths() {
  const rutas = [];
  for (const tipo of ['cinema', 'covers', 'library']) {
    const dir = join(process.cwd(), 'public', tipo);
    for (const f of await readdir(dir, { withFileTypes: true })) {
      if (!f.isFile() || !f.name.endsWith('.webp')) continue;
      rutas.push({ params: { imagen: tipo + '/' + f.name }, props: { origen: join(dir, f.name) } });
    }
  }
  return rutas;
}

export async function GET({ props }: { props: { origen: string } }) {
  const original = await readFile(props.origen);
  const imagen = sharp(original);
  const { width } = await imagen.metadata();
  const mini = width > 400 ? await imagen.resize(400).webp({ quality: 80 }).toBuffer() : original;
  return new Response(new Uint8Array(mini.length < original.length ? mini : original), {
    headers: { 'Content-Type': 'image/webp' },
  });
}
