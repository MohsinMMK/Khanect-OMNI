# Super-Phase: v0.20 Quality Assurance & NABH

## Context
Quality indicators, incident reporting, RCA/CAPA, infection control, medication safety, patient safety goals, clinical audits, NABH checklists, accreditation docs, quality dashboards, peer review, benchmarking.

## Plan

### Wave 1 (Parallel — 5 workers)
| Worker | Task | Output |
|--------|------|--------|
| W1 | Migration 019: 12 QA tables with RLS, triggers, FKs | `migrations/019_quality_nabh.{up,down}.sql` |
| W2 | Types: 12 structs + response wrappers | `types_quality_nabh.go` |
| W3 | API: 12 list endpoints with tenant scoping, rows.Err, scan errors | `api_quality_nabh.go` |
| W4 | Routes: 12 lazy web route shells | `routes/_authenticated._provider.quality.*.lazy.tsx` |
| W5 | Auth: `quality.read` / `quality.write` in types.ts, tuples.ts, RBAC perms | `auth/types.ts`, `auth/tuples.ts`, `rbac/permissions.go` |

### Wave 2 (Serial)
- Integration: verify go build, encore check, tsc, lint

### Wave 3 (Verify)
- Full verification gate

### Wave 4 (Complete)
- SUMMARY.md, commit, STATE.md update, tag
