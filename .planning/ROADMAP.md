# Roadmap

## Milestones

- ✅ **v1.0 Production Hardening** — Phases 1-7 (shipped 2026-03-12)
- ✅ **v2.16 Mobile & Compliance Enhancement** — Phases 8-18 (shipped 2026-03-20)

## Phases

<details>
<summary>✅ v1.0 Production Hardening (Phases 1-7) — SHIPPED 2026-03-12</summary>

- [x] Phase 1: Production Hardening (3/3 plans)
- [x] Phase 2: OpenFGA Enforce Rollout (3/3 plans)
- [x] Phase 3: Mobile Type Safety (3/3 plans)
- [x] Phase 4: Release Workflow Cleanup (3/3 plans)
- [x] Phase 5: OpenFGA Parity Closure (3/3 plans)
- [x] Phase 6: Self-Hosted Supabase On BLR1 (infra)
- [x] Phase 7: OpenFGA Enforce Readiness (3/3 plans)

</details>

<details>
<summary>✅ v2.16 Mobile & Compliance Enhancement (Phases 8-18) — SHIPPED 2026-03-20</summary>

- [x] Phase 8: Remove Retell & Foundation
- [x] Phase 9: Voice Session & Context Management (4/4 plans)
- [x] Phase 10: Sarvam Clients & Circuit Breaker (4/4 plans)
- [x] Phase 11: Voice Gateway — LiveKit SFU (3 plans)
- [x] Phase 12: Escalation & Safety (2 plans)
- [x] Phase 13: Adapters & Observability (4/4 plans)
- [x] Phase 14: Exotel Integration — DEFERRED
- [x] Phase 15: Clinical Agent Access & Foundation (4 plans)
- [x] Phase 16: Billing Agent Implementation (3/3 plans)
- [x] Phase 17: Compliance Agent Implementation (3 plans)
- [x] Phase 18: Mobile & Compliance Enhancement (3/3 plans)

</details>

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 1-7 | v1.0 | 21 | Complete | 2026-03-12 |
| 8-18 | v2.16 | 45 | Complete | 2026-03-20 |

## Archives

- `milestones/v2.16-ROADMAP.md` — Full phase details for v2.16
- `milestones/v2.16-REQUIREMENTS.md` — Requirements with traceability

## Verification Commands

```bash
# Backend tests
go test ./services/backend/agent/...

# Full verification
pnpm nx run-many -t lint,typecheck,test,build --all

# Web specific
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
```
