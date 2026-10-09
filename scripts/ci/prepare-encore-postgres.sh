#!/usr/bin/env bash
# Encore 1.57.5: cli/daemon/sqldb/docker/docker.go, docker.Image.
# Pull explicitly so Docker's actual error reaches CI instead of only exit 1
# from the Encore daemon. Keep the official image and authentication unchanged.
set -euo pipefail

if ! docker info >/dev/null 2>&1; then
  echo "::error::Docker daemon is unavailable; Encore checks and tests require Docker."
  exit 1
fi

echo "Preparing the PostgreSQL image required by Encore 1.57.5"
docker pull encoredotdev/postgres:18
