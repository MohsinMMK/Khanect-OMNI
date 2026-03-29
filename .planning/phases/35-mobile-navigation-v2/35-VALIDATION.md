---
phase: 35
slug: mobile-navigation-v2
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-29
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
| 35-01-01 | 01 | 1 | D-09 | unit | `pnpm --filter @khanect/shared run typecheck` | ❌ W0 | ⬜ pending |
| 35-01-02 | 01 | 1 | D-11 | unit | `pnpm --filter @khanect/shared run typecheck` | ❌ W0 | ⬜ pending |
| 35-01-03 | 01 | 1 | D-03 | unit | `pnpm --filter @khanect/shared run typecheck` | ❌ W0 | ⬜ pending |
| 35-01-04 | 01 | 1 | D-15 | unit | `pnpm --filter @khanect/mobile-patient exec vitest run` | ❌ W0 | ⬜ pending |
| 35-02-01 | 02 | 2 | D-04 | regression | `pnpm --filter @khanect/mobile-patient exec vitest run` | ✅ | ⬜ pending |
| 35-03-01 | 03 | 2 | D-05 | regression | `pnpm --filter @khanect/mobile-staff exec vitest run` | ✅ | ⬜ pending |
| 35-04-01 | 04 | 3 | D-09 | unit | `pnpm --filter @khanect/shared run typecheck` | ❌ W0 | ⬜ pending |
| 35-05-01 | 05 | 3 | D-12 | manual | N/A — device testing | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `packages/shared/src/navigation/__tests__/deep-link.test.ts` — covers `parseDeepLink()` Valibot validation
- [ ] `packages/shared/src/navigation/__tests__/routes.test.ts` — covers route constant structure
- [ ] `apps/mobile-patient/src/lib/analytics/__tests__/navigation.test.ts` — covers NavigationAnalytics event firing

*Note: Existing vitest configs use `include: ['src/**/*.test.ts']` (`.ts` only). Navigation tests for hooks and utilities (pure TypeScript) will be picked up. Follow logic-only test pattern.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Platform-native transitions (iOS slide, Android material axis) | D-12 | Requires physical device or emulator with native rendering | 1. Open patient app on iOS simulator 2. Navigate between tabs — verify slide from right 3. Open modal screen — verify slide from bottom 4. Repeat on Android emulator for material axis transitions |
| Haptic feedback on tab press | D-06 | Requires physical device | 1. Run on physical device 2. Tap tabs — verify haptic pulse |
| Deep link from system URL | D-09 | Requires app installed on device + URL click | 1. Install app 2. Click `khanect://patient/appointments/123` from browser 3. Verify navigation to appointment detail |
| Push notification deep link | D-10 | Requires push notification infrastructure | 1. Send test push with `data.link: khanect://patient/care/messages` 2. Tap notification 3. Verify navigation to Care > Messages |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
