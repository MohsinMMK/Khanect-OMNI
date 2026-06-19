#!/usr/bin/env bash
# Resolve a persistent pnpm store for self-hosted CI runners.
# Each runner registration gets its own store (RUNNER_NAME subdir when set).
# Override with PNPM_STORE_DIR when needed.

set -euo pipefail

if [[ -n "${PNPM_STORE_DIR:-}" ]]; then
  printf '%s\n' "$PNPM_STORE_DIR"
  exit 0
fi

if [[ -d /home/runner ]]; then
  if [[ -n "${RUNNER_NAME:-}" ]]; then
    printf '%s\n' "/home/runner/.pnpm-store/${RUNNER_NAME}"
  else
    printf '%s\n' "/home/runner/.pnpm-store"
  fi
  exit 0
fi

printf '%s\n' "${HOME}/.pnpm-store"