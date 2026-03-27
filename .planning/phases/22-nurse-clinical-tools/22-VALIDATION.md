---
phase: 22
slug: nurse-clinical-tools
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-26
---

# Phase 22 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Backend Framework** | go test (Go 1.24) |
| **Backend Config** | services/backend/go.mod |
| **Mobile Framework** | Jest (React Native / Expo) |
| **Mobile Config** | apps/mobile-staff/package.json |
| **Backend Quick Run** | `cd services/backend && go test ./vitals/... ./mar/... ./handoffs/... -v` |
| **Backend Full Suite** | `cd services/backend && go test ./...` |
| **Mobile Quick Run** | `pnpm --filter @khanect/mobile-staff exec jest src/features/nursing/` |
| **Mobile Full Suite** | `pnpm --filter @khanect/mobile-staff exec jest` |
| **Estimated Runtime** | ~60 seconds (backend) + ~30 seconds (mobile) |

---

## Sampling Rate

- **After every task commit:** Run backend quick test for affected service
- **After every plan wave:** Run full backend + mobile test suites
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 90 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 22-01-01 | 01 | 1 | NURSE-01 | go test | `go test ./vitals -run TestCreateVital` | ❌ W0 | ⬜ pending |
| 22-01-02 | 01 | 1 | NURSE-01 | go test | `go test ./vitals -run TestVitalsTenantIsolation` | ❌ W0 | ⬜ pending |
| 22-01-03 | 01 | 1 | NURSE-02 | go test | `go test ./mar -run TestCreateMARSchedule` | ❌ W0 | ⬜ pending |
| 22-01-04 | 01 | 1 | NURSE-02 | go test | `go test ./mar -run TestMARStatusTransitions` | ❌ W0 | ⬜ pending |
| 22-02-01 | 02 | 2 | NURSE-03 | go test | `go test ./handoffs -run TestGenerateHandoffDraft` | ❌ W0 | ⬜ pending |
| 22-02-02 | 02 | 2 | NURSE-04 | go test | `go test ./vitals -run TestAlertThresholds` | ❌ W0 | ⬜ pending |
| 22-03-01 | 03 | 3 | NURSE-05 | jest | `jest src/features/nursing/VitalsEntry.test.tsx` | ❌ W0 | ⬜ pending |
| 22-03-02 | 03 | 3 | NURSE-05 | jest | `jest src/features/nursing/MARScreen.test.tsx` | ❌ W0 | ⬜ pending |
| 22-03-03 | 03 | 3 | NURSE-06 | jest | `jest src/features/nursing/OfflineSync.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `services/backend/vitals/vitals_test.go` — stubs for NURSE-01
- [ ] `services/backend/mar/mar_test.go` — stubs for NURSE-02
- [ ] `services/backend/handoffs/handoffs_test.go` — stubs for NURSE-03
- [ ] `apps/mobile-staff/src/features/nursing/__tests__/setup.ts` — test harness
- [ ] `apps/mobile-staff/src/features/nursing/VitalsEntry.test.tsx` — component tests

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Push notification delivery | NURSE-04 | Requires physical device / simulator | 1. Trigger vital outside threshold 2. Verify push received on iOS/Android 3. Verify badge count increments |
| Barcode scanning | NURSE-02 | Requires camera hardware | 1. Open MAR screen 2. Scan medication barcode 3. Verify medication auto-populated |
| Offline sync conflict resolution | NURSE-06 | Requires network disconnection | 1. Go offline 2. Record vitals on device A 3. Record different vitals on device B 4. Reconnect both 5. Verify merge dialog appears |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 90s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
