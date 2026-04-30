# Project State

**Last Updated:** 2026-04-30

## Current Position

**Milestone:** v0.6-op — Production Hardening
**Phase:** 01 — Admin Dashboard Real-Time Data
**Status:** In progress
**Last Activity:** 2026-04-30 — Split stats row into 4 independent widgets; added Today's Appointments card

## Phase Status

| Phase | Name | Status | Requirements |
|-------|------|--------|-------------|
| 01 | Admin Dashboard Real-Time Data | 🔄 Active | DASH-01 through DASH-06 |
| 02 | OpenFGA Enforce Rollout | ⏸️ Blocked | AUTH-01 through AUTH-04 |
| 03 | ABDM Integration E2E | 🔄 Ready | ABDM-01 through ABDM-03 |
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
- Chart widgets still use hardcoded mock data — to be addressed in Phase 01

### Active Technical Debt
- `statistics-data.ts` uses unbounded `Promise.all` (12 parallel Supabase queries)
- `reports/service.go` is 1,423-line monolith with zero tests
- `skipLibCheck: true` in all tsconfigs
- Mobile apps use hardcoded hex colors (violates design system)

## Next Actions

1. **Phase 01:** Wire real APIs to chart widgets (Inpatient Trend, Dept Occupancy, Wait Time, Revenue)
2. **Phase 01:** Add alerts-feed and bed-occupancy widgets
3. **Phase 01:** Implement SSE for real-time dashboard updates
4. After Phase 01 complete → `/gsd-plan-phase 02` when OpenFGA unblocked
