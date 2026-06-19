#!/usr/bin/env bash
# Resolve Nx affected base/head for CI and local verification.
set -euo pipefail

event_name="${1:-local}"
base_ref="${2:-master}"

if [ "$event_name" = "pull_request" ]; then
  echo "origin/${base_ref}"
elif [ "$event_name" = "workflow_dispatch" ]; then
  # Manual runs compare against the remote default branch tip.
  echo "origin/${base_ref}"
else
  echo "HEAD~1"
fi