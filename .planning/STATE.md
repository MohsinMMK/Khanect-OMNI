# Project State

**Last Updated:** 2026-04-30

## Current Position

**Milestone:** v0.6-op — Production Hardening
**Phase:** 03 — ABDM Integration E2E
**Status:** Complete
**Last Activity:** 2026-04-30 — Added /abdm/health endpoint, E2E sandbox test suite, sandbox setup runbook

## Phase Status

| Phase | Name | Status | Requirements |
|-------|------|--------|-------------|
| 01 | Admin Dashboard Real-Time Data | ✅ Complete | DASH-01 through DASH-06 |
| 02 | OpenFGA Enforce Rollout | ⏸️ Blocked | AUTH-01 through AUTH-04 |
| 03 | ABDM Integration E2E | ✅ Complete | ABDM-01 through ABDM-03 |
| 04 | Reports Service Refactor | 📋 Planned | REPT-01 through REPT-04 |

## Blockers

| Blocker | Impact | Resolution Path |
|---------|--------|----------------|
| Operator review of OpenFGA shadow logs | Phase 02 cannot start | User to review logs, approve enforce flip |
| ~~ABDM sandbox credentials~~ | ~~Phase 03 cannot start~~ | **RESOLVED 2026-04-30** — credentials obtained |
| Apple/Google Developer accounts | Mobile store submission | User to create developer accounts |

## Accumulated Context

### Recent Decisions (2026-04-30)
- Sidebar dropdown groups use empty labels for single-dropdown groups to prevent duplicate text
- Widget system: 8 widgets (4 stats + 4 charts), each independently placeable
- Stats widgets query `statisticsOverviewQueryOptions` (single round-trip)
- ~~Chart widgets still use hardcoded mock data~~ — **RESOLVED 2026-04-30** — wired to real APIs via DashboardStatsResult.charts

### Active Technical Debt
- ~~`statistics-data.ts` uses unbounded `Promise.all`~~ — **RESOLVED 2026-04-30** — replaced with sequential await
- `reports/service.go` is 1,423-line monolith with zero tests
- `skipLibCheck: true` in all tsconfigs
- Mobile apps use hardcoded hex colors (violates design system)

## Next Actions

1. **Phase 02:** OpenFGA Enforce Rollout — blocked on operator review of shadow logs
2. **Phase 04:** Reports Service Refactor — planned, needs CloudNativePG read replicas
