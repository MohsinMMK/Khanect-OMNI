# Super-Phase: v0.20 Quality Assurance & NABH

## Context
Quality indicators, incident reporting, RCA/CAPA, infection control, medication safety, patient safety goals, clinical audits, NABH checklists, accreditation docs, quality dashboards, peer review, benchmarking.

## Wave 1 — Backend (Parallel, disjoint files)
| Worker | Task | Output Files |
|--------|------|-------------|
| W1 | Migration 019: 12 tables with RLS, FKs, triggers, indexes | `migrations/019_quality_nabh.{up,down}.sql` |
| W2 | Types: 12 structs + response wrappers | `types_quality_nabh.go` |
| W3 | API: 12 list endpoints with tenant scoping, rows.Err, scan errors | `api_quality_nabh.go` |

## Wave 2 — Frontend (Parallel, disjoint files)
| Worker | Task | Output Files |
|--------|------|-------------|
| W4 | 12 lazy route shells under `/quality/*` | `routes/_authenticated._provider.quality.*.lazy.tsx` |
| W5 | Auth types: `quality.read`, `quality.write`, tuples | `auth/types.ts`, `auth/tuples.ts` |

## Wave 3 — Integration + Verify (Serial)
- Run go build, encore check, tsc, vp lint, test:run
- Fix any failures

## Wave 4 — Review (Parallel, fresh context)
- Reviewer 1: correctness, tenant isolation, RLS, RBAC
- Reviewer 2: patterns, tests, validation

## Wave 5 — Fix (Serial, only if blockers)
- Apply reviewer fixes

## Phase 6 — Complete
- SUMMARY.md, commit, STATE.md, tag v0.20
