# Super-Phase: v0.16 Patient Engagement & Portal

## Context
Patient-facing portal features for self-service: registration, booking, payments, records, prescriptions, dependents, consent, feedback, articles, analytics. Dual-track design: web (cream canvas, teal, hairlines, no shadows) + mobile (off-white, black pills, soft shadows, mint accents).

## Plan

### Wave 1 (Parallel — 5 workers)
| Worker | Task | Output Files |
|--------|------|-------------|
| W1 | Backend schema: 12 portal tables migration | `migrations/012_patient_portal.{up,down}.sql` |
| W2 | Backend types: structs + response wrappers | `types_portal.go` |
| W3 | Backend API: 12 list endpoints with tenant scoping + RBAC | `api_portal.go` |
| W4 | Web routes: 12 lazy route shells | `routes/_authenticated._provider.portal.*.lazy.tsx` |
| W5 | Auth types: `portal.read`, `portal.write` | `apps/web-vite/app/lib/auth/types.ts` |

### Wave 2 (Serial — 1 worker)
- Integration: server functions, mobile screens, verify gate

### Wave 3 (Verify)
- `go build ./...`
- `encore check --tests`
- `tsc --noEmit`
- `vp lint`
- `pnpm test:run`

## Success Criteria
- All 12 portal domains have backend list endpoints
- All 12 portal domains have web route shells
- Auth types updated with `portal.read` / `portal.write`
- All verification gates pass
