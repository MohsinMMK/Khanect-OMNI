#!/usr/bin/env bash
# Resolve an Nx cache directory for CI (GitHub-hosted ephemeral runners).
# Prefer RUNNER_TEMP so the path is always writable; actions/cache restores into it.
# Override with NX_CACHE_DIRECTORY when needed.

set -euo pipefail

if [[ -n "${NX_CACHE_DIRECTORY:-}" ]]; then
  printf '%s\n' "$NX_CACHE_DIRECTORY"
  exit 0
fi

if [[ -n "${RUNNER_TEMP:-}" ]]; then
  printf '%s/nx-khanect\n' "$RUNNER_TEMP"
  exit 0
fi

if [[ -n "${RUNNER_TOOL_CACHE:-}" ]]; then
  printf '%s/nx-khanect\n' "$RUNNER_TOOL_CACHE"
  exit 0
fi

printf '%s\n' "${HOME}/.cache/nx-khanect"
