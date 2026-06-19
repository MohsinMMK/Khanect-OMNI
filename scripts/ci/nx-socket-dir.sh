#!/usr/bin/env bash
# Resolve a short Nx socket directory. Nx 23 plugin workers use Unix sockets;
# deep workspace paths can exceed macOS/Linux socket path limits.
set -euo pipefail

if [[ -n "${NX_SOCKET_DIR:-}" ]]; then
  printf '%s\n' "$NX_SOCKET_DIR"
  exit 0
fi

sanitize() {
  tr -cd '[:alnum:]_.-' <<<"$1"
}

if [[ -n "${GITHUB_RUN_ID:-}" ]]; then
  suffix="$(sanitize "${1:-${GITHUB_JOB:-job}}")"
  printf '/tmp/nx-khanect-%s-%s-%s\n' "$GITHUB_RUN_ID" "${GITHUB_RUN_ATTEMPT:-1}" "${suffix:-job}"
else
  uid="$(id -u 2>/dev/null || printf 'local')"
  suffix="$(sanitize "${1:-local}")"
  printf '/tmp/nx-khanect-%s-%s\n' "$uid" "${suffix:-local}"
fi
