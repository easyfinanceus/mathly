#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
PORT="${1:-4173}"

if [ ! -d "$DIST_DIR" ]; then
  echo "dist не найден. Сначала запусти: bash scripts/build.sh"
  exit 1
fi

echo "Локальный просмотр запущен:"
echo "http://localhost:$PORT"
cd "$DIST_DIR"
python3 -m http.server "$PORT"
