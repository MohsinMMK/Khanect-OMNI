# Progress

## Status
In Progress — Phase 11 Wave 1B Staff Notification Center + Tests COMPLETE

## Tasks (Phase 11 Wave 1B)

- [x] Create `apps/mobile-staff/src/hooks/useNotifications.ts` — copied from patient, storage key `@mobile-staff/notifications`
- [x] Create `apps/mobile-staff/src/components/notifications/NotificationCenter.tsx` — copied from patient, adapted colors for staff theme
- [x] Modify `apps/mobile-staff/src/app/(tabs)/_layout.tsx` — add notification badge to profile tab via `useNotifications`
- [x] Create `apps/mobile-staff/src/hooks/__tests__/useNotifications.test.ts` — 5 tests (load, mark read, mark all read, clear)
- [x] Add `date-fns` to `apps/mobile-staff/package.json`
- [x] Create `apps/mobile-staff/src/lib/utils.ts` and `apps/mobile-staff/src/hooks/useHaptics.ts` to support copied component
- [x] `tsc --noEmit` passes
- [x] All 109 staff app tests pass (5 new + 104 existing)

## Files Changed

- `apps/mobile-staff/src/hooks/useNotifications.ts`
- `apps/mobile-staff/src/components/notifications/NotificationCenter.tsx`
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- `apps/mobile-staff/src/hooks/__tests__/useNotifications.test.ts`
- `apps/mobile-staff/src/lib/utils.ts`
- `apps/mobile-staff/src/hooks/useHaptics.ts`
- `apps/mobile-staff/package.json`

## Notes

- NotificationCenter adapted for staff app Tailwind theme (no `font-inter`, dark classes stripped, colors mapped to staff tokens).
- Profile tab now shows unread notification count badge.

---

## Status
In Progress — Phase 12 Mobile E2E DISCUSS+PLAN complete

## Tasks

- [x] Read mobile app package.json files and screen structures
- [x] Research Maestro vs Detox for Expo React Native E2E
- [x] Identify critical P0/P1 flows for patient and staff apps
- [x] Write CONTEXT.md with goal, tool choice, critical flows, out-of-scope, verification gate
- [x] Write plan.md with REQ-ID traceability, file list, 2-wave breakdown, fast-track rationale

## Files Changed

- `.planning/phases/v0.8/12-mobile-e2e/CONTEXT.md` — Phase context and research synthesis
- `.planning/phases/v0.8/12-mobile-e2e/plan.md` — Execution plan with waves and traceability

## Notes

- Tool selected: **Maestro** (Expo-compatible, black-box YAML, no native build changes).
- Wave 1: Maestro setup + patient app P0 flows (login, tabs, appointments, records).
- Wave 2: Staff app flows + CI workflow (`workflow_dispatch`) + runbook docs.
- Out of scope: biometric login, push notifications, LiveKit calls, offline sync, visual regression.
- CI will use `workflow_dispatch` initially to avoid blocking PRs while stabilizing.
- Fast Track approved: additive scope, no business logic changes, well-trodden pattern.
