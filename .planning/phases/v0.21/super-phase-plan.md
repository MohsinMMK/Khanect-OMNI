# Super-Phase: v0.21 Telemedicine & Remote Care

## Context
Video consultations, remote monitoring, digital SOAP, virtual wards, tele-ICU, caregiver connect, remote vitals, digital referrals, tele schedules, tele recordings, tele billing.

## Wave 1 — Backend (Parallel, disjoint files)
| Worker | Task | Output Files |
|--------|------|-------------|
| W1 | Migration 020: 12 tables with RLS, FKs, triggers, indexes | `migrations/020_telemedicine.{up,down}.sql` |
| W2 | Types: 12 structs + response wrappers | `types_telemedicine.go` |
| W3 | API: 12 list endpoints with tenant scoping, rows.Err, scan errors | `api_telemedicine.go` |

## Wave 2 — Frontend (Parallel, disjoint files)
| Worker | Task | Output Files |
|--------|------|-------------|
| W4 | 12 lazy route shells under `/telemedicine/*` | `routes/_authenticated._provider.telemedicine.*.lazy.tsx` |
| W5 | Auth types: `telemedicine.read`, `telemedicine.write`, tuples | `auth/types.ts`, `auth/tuples.ts` |

## Wave 3 — Integration + Verify (Serial)
- Run go build, encore check, tsc, vp lint, test:run
- Fix any failures

## Wave 4 — Review (Parallel, fresh context)
- Reviewer 1: correctness, tenant isolation, RLS, RBAC, schema alignment
- Reviewer 2: patterns, validation

## Wave 5 — Fix (Serial, only if blockers)
- Apply reviewer fixes

## Phase 6 — Complete
- SUMMARY.md, commit, STATE.md, tag v0.21
