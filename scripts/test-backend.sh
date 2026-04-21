#!/bin/bash
set -e

# Backend Test Runner for Encore.go
#
# IMPORTANT: Encore apps require the Encore runtime for sqldb.NewDatabase.
# Plain `go test ./...` WILL FAIL with "encore apps must be run using the encore command".
# Always use this script or `encore test` directly.

if ! docker info >/dev/null 2>&1; then
  echo "ERROR: Docker daemon is required for encore test."
  echo "Please start Docker Desktop or the Docker daemon."
  exit 1
fi

cd "$(dirname "$0")/../services/backend"
encore test "$@"
