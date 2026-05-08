# Phase 12 — Mobile E2E Integration

## Goal

Add end-to-end (E2E) test coverage for critical user flows in both mobile apps:
- `@khanect/mobile-patient` — patient-facing healthcare app
- `@khanect/mobile-staff` — hospital staff operations app

E2E tests protect the most important user journeys from regressions as the mobile
surface grows, and provide confidence for the v0.8 Mobile Parity milestone.

## Tool Choice: Maestro

**Maestro** is selected over Detox for the following reasons:

| Factor | Maestro | Detox |
|--------|---------|-------|
| **Expo compatibility** | ✅ Works with Expo dev builds and EAS builds out of the box | ⚠️ Requires custom dev client or ejected native project |
| **Setup complexity** | YAML flows, zero code changes, install CLI and go | JS/TS test suite, native test runner configuration, build scripts |
| **Test authoring speed** | Declarative YAML; new flow in minutes | Imperative API; more boilerplate per test |
| **CI / Headless** | ✅ `maestro test` on simulator/emulator; Maestro Cloud available | ⚠️ Complex CI setup; emulator/simulator orchestration is manual |
| **Black-box reliability** | Tests what the user sees; resilient to refactors | Gray-box; can break on internal navigation changes |
| **Gesture coverage** | Taps, scrolls, swipes, assertions — sufficient for our flows | More advanced gestures, but we do not need them |
| **Community / Expo** | Growing; Expo team recommends Maestro for E2E | Mature RN-specific, but drifting relative to Expo |

**Why not Detox:** Our apps use Expo 55 with `expo-router` and `NativeTabs`.
Detox historically requires a custom Detox configuration inside `ios/` and `android/`
folders, which conflicts with Expo’s managed workflow unless we maintain a custom
dev client build pipeline. Maestro treats the app as a black box and needs only a
built `.app` or `.apk`, which EAS already produces.

**Reference:**
- Maestro docs: https://maestro.mobile.dev
- Expo + Maestro guide: https://docs.expo.dev/build/e2e-tests/
- Maestro Cloud GitHub Action: https://github.com/mobile-dev-inc/action-maestro-cloud

## Critical Flows to Test

### Patient App (`mobile-patient`)

| Flow | Steps | Priority |
|------|-------|----------|
| **Login** | Launch → email + password → tap Sign In → land on Home tab | P0 |
| **Tab Navigation** | Home → Appointments → Records → Care → Profile → back to Home | P0 |
| **Appointments** | Open Appointments tab → view list → tap an appointment → see details | P0 |
| **Records / Vitals** | Open Records tab → view health records list → scroll → assert content | P0 |
| **Find Doctor** | Home → tap Search Doctor → type query → see results | P1 |
| **Book Appointment** | Find Doctor → select doctor → tap Book → confirm booking | P1 |

### Staff App (`mobile-staff`)

| Flow | Steps | Priority |
|------|-------|----------|
| **Login** | Launch → staff email + password → tap Sign In → land on Rounds tab | P0 |
| **Tab Navigation** | Rounds → Tasks → Schedule → Patients → Alerts → Profile | P0 |
| **Task Management** | Open Tasks tab → view task list → tap a task → mark complete | P0 |
| **Patient Rounds** | Rounds tab → view patient list → tap patient → see details | P0 |
| **Alerts** | Open Alerts tab → view alert list → tap alert → see detail | P1 |
| **Schedule** | Open Schedule tab → view calendar → swipe to next week | P1 |

### P0 vs P1 Rationale

- **P0** flows are the minimum viable E2E suite. If these break, the app is unusable.
- **P1** flows add confidence around secondary features; included in Wave 2.

## Out of Scope

The following are explicitly excluded from this phase to keep scope narrow and
shippable:

1. **Biometric login** — Simulator biometrics are flaky and require OS-level
   entitlement mocking; revisit after P0 flows are stable.
2. **Push notification flows** — Requires notification permission dialogs and
   APNS/FCM integration; better suited for manual QA.
3. **LiveKit video / voice calls** — Complex media permissions and P2P state
   machines; out of scope for UI-driven E2E.
4. **Offline sync** — Requires airplane-mode toggling and database state
   inspection; add in a dedicated sync-testing phase.
5. **Cross-device flows** — E.g., patient books → staff sees alert. These are
   integration tests, not single-app E2E.
6. **Visual regression / screenshot testing** — Maestro supports screenshots, but
   pixel-diff comparison is not included.
7. **Performance profiling** — No FPS, memory, or startup-time benchmarks.

## Verification Gate

Before this phase can be marked complete, the following must pass:

1. **Maestro CLI installed** in both mobile app directories and documented.
2. **At least 6 P0 flows** (3 patient + 3 staff) have passing `.yaml` flow files.
3. **Local execution** succeeds: `maestro test` runs against iOS Simulator or
   Android Emulator with the development build.
4. **CI gate ready** — GitHub Actions workflow file exists that builds the
   development client and runs Maestro tests (can be `workflow_dispatch` only for
   now; full PR-gate activation is Wave 2).
5. **No mobile app source code changes** required for tests to pass (Maestro is
   black-box; if native IDs or labels are missing, add `testID`/`accessibilityLabel`
   as part of the implementation).
6. **Documentation** — `docs/30-runbooks/mobile-e2e.md` explains how to write,
run, and debug flows.
