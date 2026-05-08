# Phase 12 — Mobile E2E Integration: Execution Plan

**Status:** Fast Track (no plan review)  
**Tool:** Maestro  
**Apps:** `@khanect/mobile-patient`, `@khanect/mobile-staff`  
**Owner:** Implementation subagent

---

## Requirement Traceability

| REQ-ID | Requirement | Wave | Verification |
|--------|-------------|------|--------------|
| ME-001 | Maestro CLI configured for patient app | 1 | `maestro --version` works in `apps/mobile-patient/` |
| ME-002 | Patient login E2E flow (email + password) | 1 | `maestro test e2e/flows/login.yaml` passes |
| ME-003 | Patient tab navigation E2E flow | 1 | `maestro test e2e/flows/tab-navigation.yaml` passes |
| ME-004 | Patient appointments E2E flow | 1 | `maestro test e2e/flows/appointments.yaml` passes |
| ME-005 | Patient records / vitals E2E flow | 1 | `maestro test e2e/flows/records.yaml` passes |
| ME-006 | Maestro CLI configured for staff app | 2 | `maestro --version` works in `apps/mobile-staff/` |
| ME-007 | Staff login E2E flow | 2 | `maestro test e2e/flows/login.yaml` passes |
| ME-008 | Staff task management E2E flow | 2 | `maestro test e2e/flows/tasks.yaml` passes |
| ME-009 | Staff patient rounds E2E flow | 2 | `maestro test e2e/flows/rounds.yaml` passes |
| ME-010 | Staff alerts E2E flow | 2 | `maestro test e2e/flows/alerts.yaml` passes |
| ME-011 | CI workflow for mobile E2E (development build + test) | 2 | Workflow file present; `workflow_dispatch` run passes |
| ME-012 | Runbook documentation for mobile E2E | 2 | `docs/30-runbooks/mobile-e2e.md` exists and is accurate |

---

## File List

### New Files

| Path | Purpose |
|------|---------|
| `apps/mobile-patient/e2e/config.yaml` | Maestro workspace config (appId, includeTags, excludeTags) |
| `apps/mobile-patient/e2e/flows/login.yaml` | Patient login flow |
| `apps/mobile-patient/e2e/flows/tab-navigation.yaml` | Patient tab navigation smoke test |
| `apps/mobile-patient/e2e/flows/appointments.yaml` | Patient appointments flow |
| `apps/mobile-patient/e2e/flows/records.yaml` | Patient records / vitals flow |
| `apps/mobile-patient/e2e/flows/find-doctor.yaml` | Patient find-doctor flow (P1) |
| `apps/mobile-patient/e2e/flows/booking.yaml` | Patient booking flow (P1) |
| `apps/mobile-patient/package.json` | Add `e2e` script (`maestro test e2e/flows`) |
| `apps/mobile-staff/e2e/config.yaml` | Maestro workspace config |
| `apps/mobile-staff/e2e/flows/login.yaml` | Staff login flow |
| `apps/mobile-staff/e2e/flows/tab-navigation.yaml` | Staff tab navigation smoke test |
| `apps/mobile-staff/e2e/flows/tasks.yaml` | Staff task management flow |
| `apps/mobile-staff/e2e/flows/rounds.yaml` | Staff patient rounds flow |
| `apps/mobile-staff/e2e/flows/alerts.yaml` | Staff alerts flow (P1) |
| `apps/mobile-staff/e2e/flows/schedule.yaml` | Staff schedule flow (P1) |
| `apps/mobile-staff/package.json` | Add `e2e` script |
| `.github/workflows/mobile-e2e.yaml` | CI workflow: build dev client, run Maestro tests |
| `docs/30-runbooks/mobile-e2e.md` | Documentation: write, run, debug flows |

### Modified Files

| Path | Change |
|------|--------|
| `apps/mobile-patient/src/app/login.tsx` | Add `testID`/`accessibilityLabel` to email input, password input, Sign In button if missing |
| `apps/mobile-patient/src/app/(tabs)/_layout.tsx` | Ensure tab buttons have `accessibilityLabel` for Maestro tapping |
| `apps/mobile-patient/src/app/(tabs)/appointments/index.tsx` | Add `testID` to list items and headers |
| `apps/mobile-patient/src/app/(tabs)/records/index.tsx` | Add `testID` to list items and headers |
| `apps/mobile-staff/src/app/login.tsx` | Add `testID`/`accessibilityLabel` to inputs and Sign In button if missing |
| `apps/mobile-staff/src/app/(tabs)/_layout.tsx` | Ensure tab buttons have `accessibilityLabel` |
| `apps/mobile-staff/src/app/(tabs)/tasks/index.tsx` | Add `testID` to task items |
| `apps/mobile-staff/src/app/(tabs)/index.tsx` | Add `testID` to patient round items |
| `apps/mobile-staff/src/app/(tabs)/alerts/index.tsx` | Add `testID` to alert items |
| `progress.md` | Update with phase completion status |

---

## Wave Breakdown

### Wave 1: Maestro Setup + Patient App P0 Flows

**Goal:** Prove the Maestro toolchain end-to-end on the patient app.

1. **Install Maestro CLI** locally (document version pin).
2. **Create `apps/mobile-patient/e2e/` workspace:**
   - `config.yaml` with `appId` matching `expo.android.package` / `expo.ios.bundleIdentifier`.
   - `flows/` directory for YAML flow files.
3. **Audit and instrument patient app screens:**
   - Add `testID` and `accessibilityLabel` props to interactive elements in
     `login.tsx`, `(tabs)/_layout.tsx`, `(tabs)/appointments/index.tsx`,
     `(tabs)/records/index.tsx`.
   - Keep changes minimal; only add labels needed for Maestro selectors.
4. **Write P0 flows:**
   - `login.yaml` — launch app, fill email/password, tap Sign In, assert Home tab visible.
   - `tab-navigation.yaml` — tap each bottom tab, assert tab-specific header visible.
   - `appointments.yaml` — navigate to Appointments, assert list header, tap first item, assert detail header.
   - `records.yaml` — navigate to Records, assert list header, scroll, assert content.
5. **Local validation:**
   - Build patient development client (`eas build --profile development --platform ios` or use pre-existing build).
   - Run `maestro test e2e/flows/` and verify all 4 P0 flows pass.
6. **Add npm script:** `e2e: "maestro test e2e/flows"` in `apps/mobile-patient/package.json`.

**Wave 1 Exit Criteria:**
- [ ] `maestro --version` succeeds in `apps/mobile-patient/`
- [ ] 4 patient P0 flow YAML files exist
- [ ] All 4 flows pass on local simulator/emulator
- [ ] Instrumentation changes merged without breaking existing unit tests

---

### Wave 2: Staff App Flows + CI Integration + Docs

**Goal:** Extend E2E coverage to staff app and wire into CI.

1. **Create `apps/mobile-staff/e2e/` workspace** mirroring patient structure.
2. **Audit and instrument staff app screens:**
   - `login.tsx`, `(tabs)/_layout.tsx`, `(tabs)/tasks/index.tsx`,
     `(tabs)/index.tsx` (rounds), `(tabs)/alerts/index.tsx`.
3. **Write staff P0 + P1 flows:**
   - `login.yaml` — staff credentials → consent bypass (if needed) → land on Rounds.
   - `tab-navigation.yaml` — tap visible role-based tabs, assert headers.
   - `tasks.yaml` — open Tasks, tap a task, mark complete, assert status change.
   - `rounds.yaml` — open Rounds, tap a patient, assert detail screen.
   - `alerts.yaml` — open Alerts, tap an alert, assert detail (P1).
   - `schedule.yaml` — open Schedule, swipe to next week, assert header (P1).
4. **Local validation:** run all staff flows against development build; fix selectors.
5. **CI workflow** (`.github/workflows/mobile-e2e.yaml`):
   - Trigger: `workflow_dispatch` (optional `pull_request` gated by path filter).
   - Steps:
     1. Check out repo.
     2. Install Node + pnpm.
     3. Install Maestro CLI.
     4. Build development client (or download latest EAS dev build artifact).
     5. Start iOS Simulator or Android Emulator.
     6. Run `maestro test` for both apps.
   - Use `macos-latest` runner for iOS simulator, or `ubuntu-latest` + Android emulator.
   - Start with `workflow_dispatch` only to avoid blocking PRs while stabilizing.
6. **Documentation** (`docs/30-runbooks/mobile-e2e.md`):
   - Prerequisites (Maestro CLI, simulator/emulator, development build).
   - How to write a flow YAML.
   - How to run a single flow vs. all flows.
   - How to debug failing flows (Maestro Studio, logs, `maestro hierarchy`).
   - CI usage and artifact links.

**Wave 2 Exit Criteria:**
- [ ] 6 staff flow YAML files exist (4 P0 + 2 P1)
- [ ] All staff P0 flows pass locally
- [ ] `.github/workflows/mobile-e2e.yaml` exists and runs green on `workflow_dispatch`
- [ ] `docs/30-runbooks/mobile-e2e.md` is complete and accurate
- [ ] `progress.md` updated with phase completion

---

## Fast Track Rationale

No plan review is required because:
- Maestro is the industry-recommended choice for Expo E2E (Expo docs endorse it).
- The scope is additive: only new test files, minimal `testID` additions, and CI
  workflow. Zero changes to business logic, APIs, or data models.
- Risk is bounded: if E2E tests fail, they do not block the app build; CI gate
  starts as `workflow_dispatch` only.
- Pattern is well-trodden: declarative YAML flows, black-box assertions.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Missing `testID`s make Maestro selectors brittle | Medium | Medium | Audit screens before writing flows; prefer `accessibilityLabel` which also improves a11y |
| EAS dev build creation is slow (10–15 min) | High | Low | Cache builds; use `workflow_dispatch` in CI; local testing uses existing dev build |
| Simulator flakiness in CI (timing, animations) | Medium | Medium | Use Maestro `waitForAnimationToEnd`, explicit `assertVisible`, and retry config |
| Staff role-based tabs complicate tab navigation test | Medium | Low | Write separate flow variants per role, or assert only universally visible tabs |
| Biometric login prompt blocks flow | Low | High | Skip biometric in E2E; tests use email/password path only |

## Dependencies

- EAS development builds must be available for the target platform (iOS/Android).
- If no dev build exists, Wave 1 includes a one-time `eas build --profile development`.
- No backend changes required; E2E tests hit the same Supabase/Go backend as the app.

## Estimated Effort

| Wave | Tasks | Est. Time |
|------|-------|-----------|
| Wave 1 | Setup + patient instrumentation + 4 flows | 2–3 hours |
| Wave 2 | Staff instrumentation + 6 flows + CI + docs | 3–4 hours |
| **Total** | | **5–7 hours** |
