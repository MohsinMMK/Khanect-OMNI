#!/usr/bin/env bash
# Resolve a persistent Nx cache directory for self-hosted CI runners.
# Override with NX_CACHE_DIRECTORY when needed.

set -euo pipefail

if [[ -n "${NX_CACHE_DIRECTORY:-}" ]]; then
  printf '%s\n' "$NX_CACHE_DIRECTORY"
  exit 0
fi

if [[ -n "${RUNNER_TOOL_CACHE:-}" ]]; then
  printf '%s/nx-khanect\n' "$RUNNER_TOOL_CACHE"
  exit 0
fi

if [[ -d /home/runner ]]; then
  printf '%s\n' "/home/runner/.cache/nx-khanect"
  exit 0
fi

printf '%s\n' "${HOME}/.cache/nx-khanect"