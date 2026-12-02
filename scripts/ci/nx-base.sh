#!/usr/bin/env bash
# Resolve Nx affected base/head for CI and local verification.
set -euo pipefail

event_name="${1:-local}"
base_ref="${2:-master}"

if [ "$event_name" = "pull_request" ]; then
  echo "origin/${base_ref}"
else
  # Manual runs on master must not compare HEAD to the same remote tip.
  echo "HEAD~1"
fi