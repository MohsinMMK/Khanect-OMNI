---
phase: 35
slug: mobile-navigation-v2
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-29
updated: 2026-03-30
---

# Phase 35 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (both mobile apps + shared package) |
| **Config file (patient)** | `apps/mobile-patient/vitest.config.ts` |
| **Config file (staff)** | `apps/mobile-staff/vitest.config.ts` |
| **Quick run command** | `pnpm --filter @khanect/mobile-patient exec vitest run && pnpm --filter @khanect/mobile-staff exec vitest run` |
| **Full suite command** | `pnpm nx run-many -t typecheck,test --projects=mobile-patient,mobile-staff,shared` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @khanect/mobile-patient exec vitest run && pnpm --filter @khanect/mobile-staff exec vitest run`
- **After every plan wave:** Run `pnpm nx run-many -t typecheck,test --projects=mobile-patient,mobile-staff,shared`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 35-01-01 | 01 | 1 | D-09 | unit | `pnpm --filter @khanect/shared run typecheck` | Yes | ✅ green |
| 35-01-02 | 01 | 1 | D-11 | unit | `pnpm --filter @khanect/shared run typecheck` | Yes | ✅ green |
| 35-01-03 | 01 | 1 | D-03 | unit | `pnpm --filter @khanect/shared run typecheck` | Yes | ✅ green |
| 35-01-04 | 01 | 1 | D-15 | unit | `pnpm --filter @khanect/mobile-patient exec vitest run` | Yes | ✅ green |
| 35-02-01 | 02 | 2 | D-04 | regression | `pnpm --filter @khanect/mobile-patient exec vitest run` | Yes | ✅ green |
| 35-03-01 | 03 | 2 | D-05 | regression | `pnpm --filter @khanect/mobile-staff exec vitest run` | Yes | ✅ green |
| 35-04-01 | 04 | 3 | D-09 | unit | `pnpm --filter @khanect/shared run typecheck` | Yes | ✅ green |
| 35-05-01 | 05 | 3 | D-12 | manual | N/A -- device testing | N/A | ⬜ pending (manual-only) |

*Status: ⬜ pending / ✅ green / ❌ red / ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `packages/shared/src/navigation/__tests__/deep-link.test.ts` -- covers `parseDeepLink()` Valibot validation (21 tests passing)
- [x] `packages/shared/src/navigation/__tests__/routes.test.ts` -- covers route constant structure (17 tests passing)
- [x] `apps/mobile-patient/src/lib/analytics/__tests__/navigation.test.ts` -- covers NavigationAnalytics event firing (13 tests passing)

*Note: Existing vitest configs use `include: ['src/**/*.test.ts']` (`.ts` only). Navigation tests for hooks and utilities (pure TypeScript) are picked up. Logic-only test pattern followed.*

---

## Automated Verification Results (2026-03-30)

### Full Suite: `pnpm nx run-many -t typecheck,test --projects=mobile-patient,mobile-staff,shared`

| Project | Typecheck | Tests | Details |
|---------|-----------|-------|---------|
| mobile-patient | PASS | 7 files / 39 tests PASS | All navigation and analytics tests green |
| mobile-staff | PASS | 9 files / 49 tests PASS | All sync, auth, and reconciliation tests green |
| shared | PASS (typecheck) | 3 files / 59 tests PASS, 3 files / 9 tests FAIL (pre-existing) | Navigation tests (38) all green; failures are pre-existing module import issues in `load-web-env.test.ts`, `release-readiness.test.ts`, `run-web-command-env.test.ts` -- unrelated to Phase 35 |

**Pre-existing shared failures:** 3 test files (9 tests) fail due to Windows module resolution for `.mjs` script imports (`Cannot find module` errors). These failures exist independently of Phase 35 and affect script utility tests, not navigation code.

**Phase 35 navigation tests:** All 51 Wave 0 tests pass (17 route + 21 deep-link + 13 analytics).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions | Status |
|----------|-------------|------------|-------------------|--------|
| Platform-native transitions (iOS slide, Android material axis) | D-12 | Requires physical device or emulator with native rendering | 1. Open patient app on iOS simulator 2. Navigate between tabs -- verify slide from right 3. Open modal screen -- verify slide from bottom 4. Repeat on Android emulator for material axis transitions | ⬜ pending |
| Haptic feedback on tab press | D-06 | Requires physical device | 1. Run on physical device 2. Tap tabs -- verify haptic pulse | ⬜ pending |
| Deep link from system URL | D-09 | Requires app installed on device + URL click | 1. Install app 2. Click `khanect://patient/appointments/123` from browser 3. Verify navigation to appointment detail | ⬜ pending |
| Push notification deep link | D-10 | Requires push notification infrastructure | 1. Send test push with `data.link: khanect://patient/care/messages` 2. Tap notification 3. Verify navigation to Care > Messages | ⬜ pending |
| Modal presentation (voice-call, booking, emergency, scan) | D-13 | Requires device to observe transition animation | 1. Navigate to voice-call -- verify slide from bottom 2. Navigate to booking -- verify slide from bottom 3. Navigate to emergency -- verify slide from bottom 4. Staff: navigate to scan -- verify slide from bottom | ⬜ pending |
| Gesture disable on voice-call and booking | D-14 | Requires device to test swipe gestures | 1. On voice-call, attempt swipe-down -- should not dismiss 2. On booking, attempt swipe-down -- should not dismiss 3. On emergency, swipe-down -- should dismiss (allowed) | ⬜ pending |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** COMPLETE -- automated verification passed; manual device checks documented as pending
