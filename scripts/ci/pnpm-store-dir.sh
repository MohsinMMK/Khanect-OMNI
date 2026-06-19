#!/usr/bin/env bash
# Resolve a persistent pnpm store for self-hosted CI runners.
# Each runner machine gets its own store (safe across concurrent jobs on that host).
# Override with PNPM_STORE_DIR when needed.

set -euo pipefail

if [[ -n "${PNPM_STORE_DIR:-}" ]]; then
  printf '%s\n' "$PNPM_STORE_DIR"
  exit 0
fi

if [[ -d /home/runner ]]; then
  printf '%s\n' "/home/runner/.pnpm-store"
  exit 0
fi

printf '%s\n' "${HOME}/.pnpm-store"