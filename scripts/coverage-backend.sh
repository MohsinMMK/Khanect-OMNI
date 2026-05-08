#!/usr/bin/env bash
set -e

echo "# Backend Coverage Report"
echo ""
echo "| Package | Coverage |"
echo "|---------|----------|"

# Pure Go packages (no Encore runtime)
for pkg in rbac auth tenant security auditlog; do
    cov=$(cd services/backend && go test -short -coverprofile=/dev/null ./$pkg/... 2>&1 | grep -oP '^coverage: \K[0-9.]+' || echo "N/A")
    echo "| $pkg | ${cov}% |"
done

echo ""
echo "Note: Encore packages require 'encore test' with Docker for full coverage."
echo "Run: cd services/backend && encore test -coverprofile=coverage.out ./..."
