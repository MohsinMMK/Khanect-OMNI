---
phase: 32
slug: mobile-data-alignment
status: planned
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-28
---

# Phase 32 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest + tsc |
| **Config file** | `packages/data-layer/vitest.config.ts`, `apps/mobile-patient/vitest.config.ts`, `apps/mobile-staff/vitest.config.ts` |
| **Quick run command** | `pnpm --filter @khanect/data-layer exec vitest run src/__tests__/contracts.test.ts && pnpm --filter @khanect/data-layer exec vitest run src/__tests__/hooks.test.ts` |
| **Full suite command** | `pnpm --filter @khanect/data-layer run typecheck && pnpm --filter @khanect/data-layer exec vitest run && pnpm --filter @khanect/mobile-patient run typecheck && pnpm --filter @khanect/mobile-patient run test:run && pnpm --filter @khanect/mobile-staff run typecheck && pnpm --filter @khanect/mobile-staff run test:run` |
| **Estimated runtime** | ~90 seconds |

---

## Sampling Rate

- **After every task commit:** Run the task-specific automated command for the touched plan.
- **After every plan wave:** Run the full suite command.
- **Before `/gsd:verify-work`:** Run the full suite command and capture the manual Expo smoke checks.
- **Max feedback latency:** 90 seconds for targeted checks

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 32-01-01 | 01 | 1 | ALIGN-01 | contract + hook unit | `pnpm --filter @khanect/data-layer exec vitest run src/__tests__/contracts.test.ts && pnpm --filter @khanect/data-layer exec vitest run src/__tests__/hooks.test.ts && pnpm --filter @khanect/data-layer run typecheck` | Planned | ⬜ pending |
| 32-02-01 | 02 | 2 | ALIGN-01 | runtime unit + mobile compile | `pnpm --filter @khanect/data-layer exec vitest run src/__tests__/create-mobile-runtime.test.ts && pnpm --filter @khanect/mobile-patient run typecheck && pnpm --filter @khanect/mobile-staff run typecheck` | Wave 0 covered | ⬜ pending |
| 32-03-01 | 03 | 3 | ALIGN-01 | app regression | `pnpm --filter @khanect/mobile-patient run test:run && pnpm --filter @khanect/mobile-patient run typecheck` | Existing suite | ⬜ pending |
| 32-04-01 | 04 | 3 | ALIGN-01 | app regression + sync regression | `pnpm --filter @khanect/mobile-staff run test:run && pnpm --filter @khanect/mobile-staff run typecheck` | Existing suite | ⬜ pending |
| 32-05-01 | 05 | 4 | ALIGN-01 | phase verification | `pnpm --filter @khanect/data-layer run typecheck && pnpm --filter @khanect/data-layer exec vitest run && pnpm --filter @khanect/mobile-patient run typecheck && pnpm --filter @khanect/mobile-patient run test:run && pnpm --filter @khanect/mobile-staff run typecheck && pnpm --filter @khanect/mobile-staff run test:run` | Planned | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Final Plan Split

- Plan 32-01: shared contract and hook foundation
- Plan 32-02: runtime wiring and query-client foundation
- Plan 32-03: patient mobile migration
- Plan 32-04: staff mobile migration and sync bridge
- Plan 32-05: verification and closeout

## Wave 0 Requirements

- [x] Extend shared contract coverage for tasks, wards, alerts, patient detail, billing summary, and compliance summary
- [x] Add focused runtime tests for `createMobileRuntime()`
- [x] Add module-level mobile query-client singletons so sync code can invalidate shared queries
- [x] Define manual Expo smoke checks for migrated screens because no React Native render-test stack is installed

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Patient billing screen handles initial load, refresh, and error shell cleanly | ALIGN-01 | No RN render-test library is installed | Open the patient billing screen in Expo, verify fallback on first load, pull to refresh, and confirm errors surface cleanly |
| Patient compliance screen preserves nested summary rendering | ALIGN-01 | Visual mobile rendering + suspense shell | Open the patient compliance screen and verify consent / DPDP / ABDM sections render after shared-hook migration |
| Staff rounds/tasks/alerts/patient chart routes stay usable after hook migration | ALIGN-01 | Navigation + visual render in Expo | Open each route in Expo and confirm the route renders with its loading/error shell and hydrated data |
| Task or sync completion refreshes shared-query screens immediately | ALIGN-01 | Requires end-to-end write/read interaction | Complete a task or replay a queued sync item, then confirm the corresponding screen updates without waiting for stale time |

---

## Validation Sign-Off

- [x] All plans have explicit automated verification
- [x] Sampling continuity: no long unverified stretch across waves
- [x] Wave 0 covers the missing runtime and contract work
- [x] No watch-mode commands
- [x] Feedback latency < 90s for targeted checks
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** passed
