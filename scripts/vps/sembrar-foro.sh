#!/usr/bin/env bash
# Siembra los primeros hilos del foro con la cuenta de la web (@cinearchive).
#
#   scripts/vps/sembrar-foro.sh
#
# Corre dentro del contenedor `app`, que ya trae scripts/ y la DATABASE_URL:
# hace falta haber desplegado la versión que incluye scripts/foro-semilla.json.
# Se puede repetir sin miedo: los hilos que ya existen no se duplican.
set -euo pipefail

cd "$(dirname "$0")/../.."
docker compose exec -T app node scripts/sembrar-foro.mjs
