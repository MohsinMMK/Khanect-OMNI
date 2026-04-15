---
phase: 6
slug: mobile-clinical-workspace
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-15
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (web/data-layer), jest (mobile-staff), go test (backend) |
| **Config file** | `apps/mobile-staff/jest.config.js` / `services/backend/go.mod` |
| **Quick run command** | `pnpm --filter @khanect/mobile-staff test` / `cd services/backend && go test ./mobile/...` |
| **Full suite command** | `pnpm nx run-many -t test --projects=mobile-staff,data-layer` / `cd services/backend && go test ./...` |
| **Estimated runtime** | ~90 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick run command for affected package
- **After every plan wave:** Run full suite for modified projects
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 6-01-01 | 01 | 1 | MOB-01 | — | Vitals recorded with tenant isolation | unit | `go test ./mobile/...` | ⬜ W0 | ⬜ pending |
| 6-02-01 | 02 | 1 | MOB-01 | — | Mobile runtime `recordVital` wired to tRPC | unit | `pnpm --filter @khanect/mobile-staff test` | ⬜ W0 | ⬜ pending |
| 6-03-01 | 03 | 2 | MOB-02 | — | SOAP note created within 24h window | unit | `go test ./mobile/...` | ⬜ W0 | ⬜ pending |
| 6-04-01 | 04 | 2 | MOB-02 | — | Mobile runtime `addClinicalNote` wired | unit | `pnpm --filter @khanect/mobile-staff test` | ⬜ W0 | ⬜ pending |
| 6-05-01 | 05 | 3 | MOB-03 | — | Diagnoses and medications list correctly | unit | `pnpm --filter @khanect/mobile-staff test` | ⬜ W0 | ⬜ pending |
| 6-06-01 | 06 | 3 | MOB-03 | — | MAR "administered" toggle syncs | unit | `pnpm --filter @khanect/mobile-staff test` | ⬜ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/mobile-staff/src/db/repositories/vitalsRepository.ts` — stub for MOB-01
- [ ] `apps/mobile-staff/src/db/repositories/clinicalNotesRepository.ts` — stub for MOB-02
- [ ] `apps/mobile-staff/src/db/repositories/diagnosesRepository.ts` — stub for MOB-03
- [ ] `apps/mobile-staff/src/db/repositories/medicationsRepository.ts` — stub for MOB-03
- [ ] `services/backend/mobile/*_test.go` — test stubs for new endpoints

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Expo Go renders vitals form without layout shift | MOB-01 | Mobile UI requires physical preview | Launch `pnpm nx run mobile-staff:dev`, navigate to patient vitals screen |
| MAR "administered" checkbox haptic feedback | MOB-03 | Native haptics require device | Tap checkbox on physical device / simulator |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
