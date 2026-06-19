#!/usr/bin/env bash
# Local verifier for Nx affected CI wiring.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

BASE="${BASE:-HEAD~5}"
HEAD="${HEAD:-HEAD}"

SOCKET_DIR="$(bash scripts/ci/nx-socket-dir.sh verify)"
mkdir -p "$SOCKET_DIR"
export NX_SOCKET_DIR="$SOCKET_DIR"
echo "== Nx socket dir: $NX_SOCKET_DIR =="

echo "== Nx affected projects (base=$BASE head=$HEAD) =="
pnpm exec nx show projects --affected --base="$BASE" --head="$HEAD" || true

echo ""
echo "== Nx affected lint (exclude backend) =="
pnpm exec nx affected -t lint --base="$BASE" --head="$HEAD" --exclude=backend --parallel=2

echo ""
echo "== web-vite in affected set? =="
if pnpm exec nx show projects --affected --base="$BASE" --head="$HEAD" | grep -Fx '@khanect/web-vite' >/dev/null; then
  echo "yes — web-vite shards (2) / e2e would run"
else
  echo "no — web-vite shards (2) / e2e would skip"
fi