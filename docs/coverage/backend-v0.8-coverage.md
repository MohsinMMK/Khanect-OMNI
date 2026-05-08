# Backend Coverage Baseline — v0.8

## Target
- 60% coverage on rbac, auth, tenant, reports packages
- Enforcement deferred to v0.9

## Current Snapshot (2026-05-08)
| Package | Coverage | Status |
|---------|----------|--------|
| rbac | ~26.9% | 🔄 Improving |
| auth | BLOCKED | Docker required |
| tenant | ~40.5% | 🔄 Improving |
| reports | ~21% | 🔄 Improving |
| mobile | BLOCKED | Build fixed, Docker required |

## Running Coverage Locally
```bash
# Pure packages
cd services/backend && go test -cover ./rbac/... ./tenant/...

# Full suite (requires Docker)
cd services/backend && encore test -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
```
