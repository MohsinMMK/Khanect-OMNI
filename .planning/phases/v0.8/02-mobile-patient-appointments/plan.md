# Implementation Plan — Phase 02: Mobile Patient Appointments

## Goal
Implement production-ready patient appointment booking in `apps/mobile-patient` with slot-based booking, detail/reschedule/cancel flows, push reminders, and fix critical backend patient-isolation security gaps.

---

## REQ-ID Traceability

| REQ-ID | Requirement | Wave | File(s) |
|--------|-------------|------|---------|
| REQ-B01 | List upcoming + past appointments grouped by date | 1 | `appointments.tsx` |
| REQ-B02 | Show provider, specialty, time, status, location on card | 1 | `appointments.tsx`, `appointment-api.ts` |
| REQ-B03 | Tap to open detail screen | 1 | `appointments/[id].tsx` |
| REQ-B04 | Pull-to-refresh appointment list | 1 | `appointments.tsx` |
| REQ-B05 | Offline cached appointments with pending-sync indicator | 1 | `appointments.tsx`, `appointmentRepository.ts` |
| REQ-S01 | Select date → view available slots for provider | 2 | `booking/slots.tsx`, `booking.tsx` |
| REQ-S02 | Slots from backend `/availability/providers/:id` | 2 | `appointment-api.ts` |
| REQ-S03 | Display slot time in IST with explicit label | 2 | `booking/slots.tsx` |
| REQ-S04 | 1-tap booking from slot selection | 2 | `booking/slots.tsx` |
| REQ-S05 | Booking confirmation with appointment details | 2 | `booking/confirm.tsx` |
| REQ-S06 | Double-booking prevention via backend | 2 | `service.go` (already has `SELECT FOR UPDATE`) |
| REQ-M01 | Cancel with policy check (>2h free, <2h blocked) | 2 | `appointments/[id].tsx`, `service.go` |
| REQ-M02 | Reschedule to new slot (PATCH `/appointments/:id`) | 2 | `appointments/[id].tsx`, `booking/reschedule.tsx` |
| REQ-M03 | Check-in from mobile within 15 min | 2 | `appointments/[id].tsx` |
| REQ-M04 | View cancellation/rebooking policy in app | 2 | `appointments/[id].tsx` |
| REQ-R01 | Local push notification 24h before appointment | 3 | `lib/notifications.ts`, `appointments/[id].tsx` |
| REQ-R02 | Local push notification 1h before appointment | 3 | `lib/notifications.ts` |
| REQ-R03 | Notification tap opens appointment detail | 3 | `_layout.tsx` (deep link handling) |
| REQ-R04 | Cancel notification when appointment cancelled/rescheduled | 3 | `lib/notifications.ts` |
| REQ-SEC01 | Mandate `patient_id` filter in patient-facing list | 1 | `service.go` |
| REQ-SEC02 | Verify caller owns appointment in `GetAppointment` | 1 | `service.go` |
| REQ-SEC03 | Add `patient_own_appointments` RLS policy | 1 | `supabase/migrations/` |
| REQ-SEC04 | Reject cancellation if inside grace period (<2h) | 1 | `service.go` |
| REQ-SEC05 | Allow patient-role callers through appointments middleware | 1 | `middleware.go` |
| REQ-SEC06 | Pass date param to `GetProviderAvailability` | 1 | `service.go` |
| REQ-TEST01 | Unit tests for appointment API client | 3 | `appointment-api.test.ts` |
| REQ-TEST02 | Component tests for booking flow | 3 | `booking.test.tsx` |
| REQ-TEST03 | Integration test for double-booking prevention | 1 | `service_test.go` (extend existing) |
| REQ-TEST04 | Security test: patient A cannot access patient B appointment | 1 | `service_test.go` |

---

## Files to Modify

| File | Change | Est. Lines |
|------|--------|------------|
| `services/backend/appointments/middleware.go` | Gate on caller role; allow `RolePatient` and staff roles; still enforce tenant context | ~+15, ~-2 |
| `services/backend/appointments/service.go` | Fix `ListAppointments` (mandate patient_id for patient role), fix `GetAppointment` (caller ownership check), fix `CancelAppointment` (grace period check), change `GetProviderAvailability` signature to accept `AvailabilityRequest` with `Date` field | ~+55, ~-15 |
| `services/backend/appointments/service_test.go` | Add tests: patient isolation in Get, list without patient_id fails, cancel grace period, reschedule atomicity | ~+180 |
| `apps/mobile-patient/src/lib/api.ts` | Replace primitive `createScheduleEvent` with slot-aware booking; add `fetchAppointmentDetail`, `cancelAppointment`, `rescheduleAppointment`, `fetchProviderSlots`, `checkInAppointment` | ~+120, ~-60 |
| `apps/mobile-patient/src/app/(tabs)/appointments.tsx` | Wire new API client, add pending-sync indicator, fix timezone display with IST label | ~+30, ~-20 |
| `apps/mobile-patient/src/app/_layout.tsx` | Add deep-link route handler for `khanect://appointments/:id` from notification taps; register `Stack.Screen` entries for `booking/slots`, `booking/confirm`, `booking/reschedule` | ~+25 |
| `apps/mobile-patient/src/db/appointmentRepository.ts` | Add `getCachedAppointmentById` (exists), `updateAppointmentStatusOptimistic` (exists), `saveOptimisticAppointment` (exists) — verify no changes needed | 0 |
| `apps/mobile-patient/package.json` | Verify `expo-notifications` present (already is) | 0 |
| `apps/mobile-patient/app.json` | Add `android.permissions` array with `SCHEDULE_EXACT_ALARM` | ~+5 |
| `supabase/migrations/` | New migration: `patient_own_appointments` RLS policy on `appointments` table | ~+25 |

## New Files

| File | Purpose | Est. Lines |
|------|---------|------------|
| `apps/mobile-patient/src/lib/appointment-api.ts` | Thin typed REST wrapper around `/appointments/*` and `/availability/*` using `buildAuthHeaders()` | ~200 |
| `apps/mobile-patient/src/lib/__tests__/appointment-api.test.ts` | Unit tests for REST wrapper (msw or mock fetch) | ~150 |
| `apps/mobile-patient/src/app/appointments/[id].tsx` | Appointment detail screen: provider info, time, status, location, actions (cancel, reschedule, check-in) | ~280 |
| `apps/mobile-patient/src/app/booking/slots.tsx` | Date picker + slot grid for chosen provider; calls `/availability/providers/:id?date=` | ~220 |
| `apps/mobile-patient/src/app/booking/confirm.tsx` | Booking confirmation screen after slot selection; handles `AlreadyExists` conflict with "Slot just taken" message and slot-grid refresh | ~140 |
| `apps/mobile-patient/src/app/booking/reschedule.tsx` | Reschedule flow: load existing appointment, select new slot, PATCH `/appointments/:id` with new slot | ~160 |
| `apps/mobile-patient/src/lib/notifications.ts` | Local notification scheduling/cancellation wrapper around `expo-notifications` | ~140 |
| `apps/mobile-patient/src/app/booking/__tests__/booking.test.tsx` | Component tests for slot selection + booking confirmation | ~180 |

## Deleted Files

None.

---

## Wave Breakdown

### Wave 1: Backend Security + REST Client + List/Detail Screens
**Parallel-safe:** Yes (backend, API client, and UI screens touch disjoint files except `lib/api.ts` which can be stubbed early).

| # | Task | Owner File(s) | Dependencies | Success Criteria |
|---|------|---------------|--------------|------------------|
| 1.1 | **Fix `ListAppointments` patient isolation** — reject request when `patient_id` missing AND caller role is `patient`. Admin/staff may omit. | `services/backend/appointments/service.go` | None | `service_test.go` test `TestListAppointments_PatientRoleRequiresPatientID` passes |
| 1.2 | **Fix `GetAppointment` caller ownership** — after fetching, if caller role is `patient`, verify `appointment.PatientID == callerUserID`. Return `NotFound` (not `PermissionDenied`) to prevent ID enumeration. | `services/backend/appointments/service.go` | None | Security test `TestGetAppointment_PatientCannotAccessOtherPatient` passes |
| 1.3 | **Fix `CancelAppointment` grace period** — compute `scheduledAt - now`; if <2h and caller is patient, return `FailedPrecondition` with safe message. Comparison uses UTC wall-clock time (both `ScheduledAt` and `now` are UTC; IST has no DST). | `services/backend/appointments/service.go` | None | Test `TestCancelAppointment_GracePeriodBlocksPatient` passes |
| 1.4 | **Modify `AppointmentsAuthMiddleware`** — gate on caller role. Allow `RolePatient` through; still enforce tenant context via `RequireAuthMiddleware`. Staff roles continue to work unchanged. Individual handlers enforce patient-scoped access. | `services/backend/appointments/middleware.go` | None | Patient-role JWT can reach `ListAppointments` and `GetAppointment`; tenant context still enforced |
| 1.5 | **Add date param to `GetProviderAvailability`** — change signature to `GetProviderAvailability(ctx context.Context, id string, req *AvailabilityRequest) (*AvailabilityResponse, error)` where `AvailabilityRequest` has a `Date string` field bound from query params. If empty, default to today. | `services/backend/appointments/service.go` | None | `getProviderSlots(providerId, date)` in API client returns slots for requested date |
| 1.6 | **Add `patient_own_appointments` RLS policy** — Supabase migration enabling `auth.uid()` match on `appointments.patient_id` (or via patients join). | `supabase/migrations/20260508000000_appointments_patient_rls.sql` | 1.1 | Migration applies cleanly; RLS test in `service_test.go` passes |
| 1.7 | **Backend security tests** — add `TestGetAppointment_PatientCannotAccessOtherPatient`, `TestListAppointments_PatientRoleRequiresPatientID`, `TestCancelAppointment_GracePeriodBlocksPatient`. | `services/backend/appointments/service_test.go` | 1.1–1.3 | All new tests pass; `./scripts/test-backend.sh` green |
| 1.8 | **Create `appointment-api.ts` REST wrapper** — typed functions: `listAppointments(criteria)`, `getAppointment(id)`, `createAppointment(input)`, `cancelAppointment(id)`, `rescheduleAppointment(id, newSlot)`, `checkInAppointment(id)`, `getProviderSlots(providerId, date)`. Uses `buildAuthHeaders()`. | `apps/mobile-patient/src/lib/appointment-api.ts` | None | All functions compile; fetch URLs match Encore REST routes |
| 1.9 | **Refactor `appointments.tsx`** — replace `useScheduleWindowQuery` with `listAppointments()` from new wrapper; add IST timezone label; add pending-sync indicator on cards with `isLocalId` prefix. | `apps/mobile-patient/src/app/(tabs)/appointments.tsx`, `apps/mobile-patient/src/lib/api.ts` | 1.8 | List renders upcoming/past groups; offline cards show pending badge |
| 1.10 | **Build appointment detail screen** — route `appointments/[id].tsx`; display provider name, specialty, date/time (IST), status, location, reason; action buttons: Cancel, Reschedule, Check-in (conditional on time). | `apps/mobile-patient/src/app/appointments/[id].tsx` | 1.8 | Screen navigable from list; back button returns to list |

**Wave 1 Success Criteria:**
1. `./scripts/test-backend.sh` passes (including new security tests).
2. Patient can open app, see appointment list, tap into detail screen.
3. Patient A cannot access patient B appointment (verified by test).
4. `appointment-api.ts` compiles and has full type coverage.
5. `GetProviderAvailability` accepts date query param.

---

### Wave 2: Slot Selection + Booking Flow + Reschedule/Cancel
**Parallel-safe:** No — all tasks touch `booking/` screens and share `appointment-api.ts` mutators.

| # | Task | Owner File(s) | Dependencies | Success Criteria |
|---|------|---------------|--------------|------------------|
| 2.1 | **Rewrite `booking.tsx` entry** — replace manual UUID/time inputs with "Select Provider → Select Date → Select Slot" flow; route to `booking/slots.tsx`. | `apps/mobile-patient/src/app/booking.tsx` | Wave 1 complete | Screen shows provider selector (mock or list) and date picker |
| 2.2 | **Build slot selection screen** — `booking/slots.tsx`; call `getProviderSlots(providerId, date)`; render available slots as selectable chips; blocked slots shown disabled. Display "IST" label explicitly. | `apps/mobile-patient/src/app/booking/slots.tsx` | 2.1, 1.5 | Slots render for selected date; unavailable slots disabled |
| 2.3 | **Build booking confirmation screen** — `booking/confirm.tsx`; show chosen slot, provider, date; 1-tap "Book" button; on success navigate to `appointments/[id]` with success toast. **Handle `AlreadyExists` conflict:** if backend returns `AlreadyExists` (slot taken between fetch and submit), show "This slot was just booked by someone else" and refresh the slot grid. Disable submit button while pending to reduce race likelihood. | `apps/mobile-patient/src/app/booking/confirm.tsx` | 2.2 | Booking creates appointment; user lands on detail screen; slot-taken error handled gracefully |
| 2.4 | **Add reschedule flow** — `booking/reschedule.tsx`; load existing appointment, show slot picker for same provider (or any provider), call `UpdateAppointment` (PATCH `/appointments/:id`) with new `scheduled_at`/`provider_id`/`duration_minutes`. Backend re-runs conflict detection atomically via `SELECT FOR UPDATE`. | `apps/mobile-patient/src/app/booking/reschedule.tsx`, `apps/mobile-patient/src/lib/appointment-api.ts` | 2.2 | Reschedule updates appointment time atomically; old slot becomes available |
| 2.5 | **Wire cancel with policy enforcement** — detail screen calls `cancelAppointment()`; backend returns `FailedPrecondition` if <2h; UI shows policy message inline. | `apps/mobile-patient/src/app/appointments/[id].tsx` | 1.3 | Cancel >2h succeeds; Cancel <2h shows policy blocker |
| 2.6 | **Wire check-in** — detail screen shows "Check In" button when `now` is within 15 min of `scheduledAt`; calls `checkInAppointment()`; on success updates status badge. | `apps/mobile-patient/src/app/appointments/[id].tsx` | 1.8 | Check-in button appears at correct time; updates status |
| 2.7 | **Register new `Stack.Screen` routes** — in `_layout.tsx`, add `<Stack.Screen name="booking/slots" />`, `<Stack.Screen name="booking/confirm" />`, `<Stack.Screen name="booking/reschedule" />` so Expo Router renders nested booking routes inside the modal stack. | `apps/mobile-patient/src/app/_layout.tsx` | 2.1 | All booking sub-screens navigate correctly from booking entry |

**Wave 2 Success Criteria:**
1. End-to-end booking: select provider → date → slot → confirm → detail screen.
2. Reschedule updates slot atomically via `UpdateAppointment` (no cancel+create).
3. Cancel respects 2-hour grace period.
4. Check-in button visible only within 15-minute window.
5. Slot-taken race condition handled with user-friendly error and refresh.

---

### Wave 3: Push Reminders + Tests + Final Validation
**Parallel-safe:** No — tests depend on final UI; reminders depend on detail screen.

| # | Task | Owner File(s) | Dependencies | Success Criteria |
|---|------|---------------|--------------|------------------|
| 3.1 | **Build `lib/notifications.ts`** — wrappers: `scheduleAppointmentReminder(appointmentId, scheduledAt)` (schedules 24h + 1h local notifications), `cancelAppointmentReminders(appointmentId)`. Persist scheduled IDs in AsyncStorage key `@mobile-patient/notifications/appointments`. | `apps/mobile-patient/src/lib/notifications.ts` | None | Functions schedule/cancel without throwing; IDs persisted |
| 3.1b | **Add Android `SCHEDULE_EXACT_ALARM` permission** — in `app.json`, add `"android": { "permissions": ["SCHEDULE_EXACT_ALARM"] }` (or append to existing permissions array). Fallback to non-exact trigger if permission denied at runtime. | `apps/mobile-patient/app.json` | 3.1 | `app.json` includes exact-alarm permission; app builds for Android |
| 3.2 | **Integrate reminders into booking/cancel/reschedule** — call `scheduleAppointmentReminder` on successful booking; call `cancelAppointmentReminders` on cancel or reschedule. | `apps/mobile-patient/src/app/booking/confirm.tsx`, `appointments/[id].tsx`, `booking/reschedule.tsx` | 2.3, 2.4, 3.1 | Notifications scheduled on book; cancelled on cancel/reschedule |
| 3.3 | **Wire notification tap to detail screen** — in `_layout.tsx`, handle `khanect://appointments/:id` deep link from notification payload; use existing `extractDeepLinkFromNotification`. | `apps/mobile-patient/src/app/_layout.tsx` | 1.10, 3.1 | Tap notification opens detail screen |
| 3.4 | **Unit tests for `appointment-api.ts`** — mock fetch; test all endpoints, error handling, auth header injection. | `apps/mobile-patient/src/lib/__tests__/appointment-api.test.ts` | 1.8 | 100% function coverage for wrapper |
| 3.5 | **Component tests for booking flow** — test slot selection, confirmation navigation, error states. Use React Native Testing Library. | `apps/mobile-patient/src/app/booking/__tests__/booking.test.tsx` | 2.2, 2.3 | Tests pass with `pnpm test` (mobile-patient filter) |
| 3.6 | **Final validation** — run full monorepo verification: `pnpm nx run-many -t lint,typecheck,test,build --all`; backend tests via `encore check --tests`. | All | 3.4, 3.5 | All green; `git diff --stat` matches planned files |

**Wave 3 Success Criteria:**
1. Local notifications scheduled for 24h and 1h before appointment.
2. Notification tap opens correct appointment detail.
3. All new unit + component tests pass.
4. Full monorepo verification passes.

---

## Test Strategy

| Layer | What | Where | Tool |
|-------|------|-------|------|
| Backend unit | Security isolation, grace period, conflict detection | `services/backend/appointments/service_test.go` | Go `testing` |
| Backend integration | Double-booking race, reschedule atomicity | `services/backend/appointments/service_test.go` | Go `testing` + `sqldb` |
| Mobile unit | REST wrapper request/response shapes, error paths | `apps/mobile-patient/src/lib/__tests__/appointment-api.test.ts` | Vitest |
| Mobile component | Slot selection UI, booking confirmation, cancel policy UI, slot-taken error state | `apps/mobile-patient/src/app/booking/__tests__/booking.test.tsx` | React Native Testing Library |
| Mobile E2E (manual) | End-to-end book → detail → cancel → reminder | Device/simulator | Manual (no Maestro yet) |

**Critical test:** `TestGetAppointment_PatientCannotAccessOtherPatient` — must return `NotFound` (not `PermissionDenied`) to prevent patient ID enumeration.

---

## Rollback Plan

| Scenario | Action |
|----------|--------|
| Backend security fixes break existing staff/admin flows | Revert `service.go` and `middleware.go` changes; branch `hotfix/appointments-sec-rollback`. Staff/admin endpoints must continue working. |
| Mobile REST wrapper fails at runtime | Fallback to existing `lib/api.ts` tRPC calls; keep old functions as `_legacy` suffix during transition. |
| Push reminders crash on Android 12+ | Disable exact scheduling (`scheduleNotificationAsync` with `date` trigger instead of exact); degrade to in-app reminders. |
| Slot generation performance issue | Cache provider availability in `AsyncStorage` with 5-minute TTL; reduce slot granularity to 60min. |

---

## DAG Dependency Graph

```
Wave 1 ───────────────────────────────────────────────────────────
┌─────────────────┐
│ 1.1 ListAppt    │ ─┐
│    security fix │  │
└─────────────────┘  │
┌─────────────────┐  │
│ 1.2 GetAppt     │  │
│    security fix │  │
└─────────────────┘  │
┌─────────────────┐  │
│ 1.3 CancelAppt  │  │
│    grace period │  │
└─────────────────┘  │
                     │    ┌─────────────────┐     ┌─────────────┐
┌─────────────────┐  │    │ 1.6 RLS policy  │────→│ 1.7 Backend │
│ 1.4 Middleware  │──┼───→│    migration    │     │    tests    │
│    patient allow│  │    └─────────────────┘     └─────────────┘
└─────────────────┘  │
┌─────────────────┐  │    ┌─────────────────┐     ┌─────────────┐
│ 1.5 Availability│──┘    │ 1.9 appointments│────→│ 1.10 Detail │
│    date param   │──────→│    .tsx refactor│     │   screen    │
└─────────────────┘       └─────────────────┘     └─────────────┘
                     │    ┌─────────────────┐
                     └───→│ 1.8 appointment │
                          │    -api.ts      │
                          └─────────────────┘

Wave 2 ───────────────────────────────────────────────────────────
1.10, 1.8, 1.3 ───────→┌─────────────────┐
                        │ 2.1 booking.tsx │
                        │    entry refactor│
                        └─────────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │ 2.2 slots.tsx   │
                        │  slot selection │
                        └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
           ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐
           │ 2.3 confirm │ │ 2.4 reschedule│ │ 2.5 cancel    │
           │   .tsx      │ │   .tsx        │ │   policy UI   │
           └─────────────┘ └─────────────┘ └─────────────────┘
                    │            │            │
                    └────────────┼────────────┘
                                 ▼
                        ┌─────────────────┐
                        │ 2.6 check-in    │
                        │    wire         │
                        └─────────────────┘
                                 ▲
                        ┌─────────────────┐
                        │ 2.7 Stack.Screen│
                        │    registration │
                        └─────────────────┘

Wave 3 ───────────────────────────────────────────────────────────
2.3, 2.4, 2.5 ────────→┌─────────────────┐
                        │ 3.1 notifications.ts
                        └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
           ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐
           │ 3.1b Android│ │ 3.2 integrate│ │ 3.3 deep       │
           │ exact alarm │ │   reminders  │ │   link tap     │
           │    perm     │ │   into UI    │ │   handler      │
           └─────────────┘ └─────────────┘ └─────────────────┘
                    │            │            │
                    └────────────┼────────────┘
                                 ▼
                        ┌─────────────────┐
                        │ 3.4 unit tests  │
                        │ 3.5 component   │
                        │     tests       │
                        └─────────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │ 3.6 final       │
                        │    validation   │
                        └─────────────────┘
```

---

## Risks

| Risk | Mitigation |
|------|------------|
| **Backend `ListAppointments` patient_id mandate breaks staff/admin tRPC bridge** | Gate the mandate on caller role == `patient`; admin/staff may still omit. Test existing admin paths. |
| **tRPC `mobile.schedule.events.*` has no server impl** | Plan uses REST directly per architecture decision; tRPC bridge deferred to Phase 07. Verify Encore REST routes exist. |
| **Reschedule atomicity handled by backend `UpdateAppointment`** | `UpdateAppointment` uses `SELECT FOR UPDATE` inside a transaction when `scheduled_at`, `provider_id`, or `duration_minutes` changes. No client-side cancel+create needed. |
| **Expo Notifications exact scheduling on Android 12+ requires `SCHEDULE_EXACT_ALARM` permission** | Add `android.permissions` in `app.json` (Task 3.1b); test on Android 13 emulator. Fallback to non-exact trigger if permission denied. |
| **Provider availability hardcoded 09:00-17:00** | Accept for Phase 02; document as known limitation. Phase 03 will make provider schedule configurable. |
| **Timezone edge cases around IST (UTC+5:30) daylight transitions** | India does not observe DST; IST is stable. Use `Asia/Kolkata` explicitly via `Intl.DateTimeFormat`. |
| **Idempotency key missing in `CreateAppointment`** | `Appointment` struct has `IdempotencyKey *string` but it is never populated or checked. Mitigation: disable submit button and show pending state in `booking/confirm.tsx`; document as known limitation. True idempotency requires backend change deferred to Phase 03. |
| **Slot-taken race between slot fetch and booking submit** | Backend returns `errs.AlreadyExists`. UI shows "Slot just taken" and refreshes slots (Task 2.3). Disable submit while pending to reduce likelihood. |

---

## Supervisor Coordination

- **Blocked on:** None at planning stage.
- **Need decision:** None — all reviewer findings applied.
- **Note on idempotency:** True atomic reschedule is now handled by backend `UpdateAppointment` (PATCH). Idempotency key for `CreateAppointment` remains a known limitation mitigated by UI pending state.
