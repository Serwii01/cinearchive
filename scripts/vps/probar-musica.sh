#!/usr/bin/env bash
# Comprueba, desde dentro del contenedor `app`, que las fuentes de la banda
# sonora (lib/soundtrack.ts) responden al VPS: Apple (iTunes), Deezer y Discogs
# con DISCOGS_TOKEN. Existe porque en producción Apple no daba nunca enlace
# directo y en local sí; desde aquí se ve si la tienda bloquea la IP del VPS.
# Del token solo se enseña la longitud, nunca el valor.
# Uso, en la carpeta del proyecto: bash scripts/vps/probar-musica.sh
set -euo pipefail
cd "$(dirname "$0")/../.."

docker compose exec -T app node - <<'EOF'
const t = process.env.DISCOGS_TOKEN;
console.log('token', t ? `${t.length} caracteres` : 'NO ESTÁ (la app no lo lee)');
const prueba = async (nombre, url, headers = {}) => {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'CineArchive/1.0 (+https://cinearchive.es)', accept: 'application/json', ...headers }, signal: AbortSignal.timeout(10000) });
    const txt = await r.text();
    console.log(nombre, r.status, txt.slice(0, 160).replace(/\s+/g, ' '));
  } catch (e) {
    console.log(nombre, 'ERROR', e.cause?.code ?? e.name, e.message);
  }
};
await prueba('apple  ', 'https://itunes.apple.com/search?term=Inception+Hans+Zimmer&entity=album&country=ES&limit=3');
await prueba('deezer ', 'https://api.deezer.com/search/album?limit=3&q=Inception+Hans+Zimmer');
await prueba('discogs', 'https://api.discogs.com/database/search?type=master&genre=Stage+%26+Screen&style=Soundtrack&q=Inception&per_page=3', t ? { authorization: `Discogs token=${t}` } : {});
EOF
