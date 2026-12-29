import { expect, it, vi, afterEach } from 'vitest';
import { getFilmPosters } from '../src/lib/tmdb';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('conserva todos los idiomas y los carteles sin etiqueta en una sola consulta', async () => {
  vi.stubEnv('TMDB_API_KEY', 'test');
  const posters = ['ja', 'es', null, 'es'].map((iso_639_1, i) => ({
    file_path: '/' + i + '.jpg', iso_639_1, width: 500, height: 750,
  }));
  const fetcher = vi.fn(async (url: URL) => {
    expect(url.pathname).toBe('/3/movie/42/images');
    expect([...url.searchParams.keys()]).toEqual(['api_key']);
    return Response.json({ posters, logos: [{}] });
  });
  vi.stubGlobal('fetch', fetcher);
  expect(await Promise.all([getFilmPosters(42), getFilmPosters(42)])).toEqual([posters, posters]);
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('permite reintentar tras un fallo de TMDB', async () => {
  vi.stubEnv('TMDB_API_KEY', 'test');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ posters: [] })));
  await expect(getFilmPosters(43)).rejects.toThrow();
  expect(await getFilmPosters(43)).toEqual([]);
});
