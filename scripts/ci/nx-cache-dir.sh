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
  if [[ -n "${RUNNER_NAME:-}" ]]; then
    printf '%s\n' "/home/runner/.cache/nx-khanect/${RUNNER_NAME}"
  else
    printf '%s\n' "/home/runner/.cache/nx-khanect"
  fi
  exit 0
fi

printf '%s\n' "${HOME}/.cache/nx-khanect"