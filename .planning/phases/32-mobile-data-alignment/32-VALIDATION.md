---
phase: 32
slug: mobile-data-alignment
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-28
---

# Phase 32 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (data-layer), jest (mobile apps) |
| **Config file** | `packages/data-layer/vitest.config.ts`, `apps/mobile-patient/jest.config.js`, `apps/mobile-staff/jest.config.js` |
| **Quick run command** | `pnpm --filter @khanect/data-layer exec vitest run` |
| **Full suite command** | `pnpm --filter @khanect/data-layer exec vitest run && pnpm --filter @khanect/mobile-patient test && pnpm --filter @khanect/mobile-staff test` |
| **Estimated runtime** | ~45 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green + typecheck
- **Max feedback latency:** 45 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 32-01-01 | 01 | 1 | ALIGN-01 | unit | `vitest run contracts` | ❌ W0 | ⬜ pending |
| 32-01-02 | 01 | 1 | ALIGN-01 | unit | `vitest run runtime` | ❌ W0 | ⬜ pending |
| 32-02-01 | 02 | 2 | ALIGN-01 | unit | `jest --testPathPattern patient` | ❌ W0 | ⬜ pending |
| 32-02-02 | 02 | 2 | ALIGN-01 | unit | `jest --testPathPattern staff` | ❌ W0 | ⬜ pending |
| 32-03-01 | 03 | 3 | ALIGN-01 | integration | `jest --testPathPattern sync` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] New contract validation test stubs (tasks, wards, alerts)
- [ ] Runtime wiring test stubs (domain adapter tests)
- [ ] Mobile app data-layer integration test stubs
- [ ] Sync→TQ invalidation test stubs
