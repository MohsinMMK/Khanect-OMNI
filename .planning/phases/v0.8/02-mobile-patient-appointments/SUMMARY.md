# Phase 02 Summary: Mobile Patient Appointments

**Status:** ✅ Complete  
**Completed:** 2026-05-08  
**Milestone:** v0.8 — Mobile Parity & API Hardening

---

## Accomplishments

### Wave 1: Backend Security + REST Client + List/Detail
- **Backend security fixes** (`service.go`):
  - `ListAppointments`: mandates `patient_id` filter for patient-role callers
  - `GetAppointment`: verifies caller owns appointment; returns `NotFound` on mismatch (prevents ID enumeration)
  - `CancelAppointment`: rejects cancellation <2 hours before scheduled time
  - `GetProviderAvailability`: accepts `date` query param
- **Middleware** (`middleware.go`): allows patient roles through appointments auth
- **RLS policy** (`supabase/migrations/`): `patient_own_appointments` policy via `auth.uid()` join
- **Backend tests**: 4 new security tests passing
- **REST API client** (`appointment-api.ts`): typed wrapper for all `/appointments/*` and `/availability/*` endpoints
- **Appointment list** (`appointments.tsx`): refactored to use REST client, IST timezone labels, pending-sync indicators
- **Appointment detail** (`appointments/[id].tsx`): status, provider info, conditional actions (cancel, reschedule, check-in), confirmation modal

### Wave 2: Slot Selection + Booking + Reschedule
- **Booking entry** (`booking.tsx`): provider ID + date selection, navigates to slots
- **Slot selection** (`booking/slots.tsx`): grid of available slots from backend, IST labels, loading skeletons
- **Booking confirmation** (`booking/confirm.tsx`): summary, reason input, AlreadyExists conflict handling with "slot just taken" message
- **Reschedule** (`booking/reschedule.tsx`): date picker + slot selection + PATCH update, notification reschedule
- **Check-in**: detail screen shows button within 15-minute window
- **Stack registration** (`_layout.tsx`): booking sub-routes + appointments deep link handler

### Wave 3: Push Reminders + Tests + Validation
- **Notification service** (`notifications.ts`): schedules 24h + 1h local reminders, persists IDs in AsyncStorage, cancels on reschedule/cancel
- **Android permission** (`app.json`): `SCHEDULE_EXACT_ALARM`
- **API tests** (`appointment-api.test.ts`): 11 tests for REST wrapper
- **Booking tests** (`booking.test.tsx`): 15 component tests for full flow
- **Total test count**: 145 tests passing (14 files)

---

## Files Changed

| File | Action | Lines |
|------|--------|-------|
| `services/backend/appointments/service.go` | Modify | ~+55, ~-15 |
| `services/backend/appointments/middleware.go` | Modify | ~+15, ~-2 |
| `services/backend/appointments/service_test.go` | Modify | ~+180 |
| `apps/mobile-patient/src/lib/appointment-api.ts` | New | ~200 |
| `apps/mobile-patient/src/app/(tabs)/appointments.tsx` | Modify | ~+30, ~-20 |
| `apps/mobile-patient/src/app/appointments/[id].tsx` | New | ~280 |
| `apps/mobile-patient/src/app/booking.tsx` | Rewrite | ~+40, ~-85 |
| `apps/mobile-patient/src/app/booking/slots.tsx` | New | ~220 |
| `apps/mobile-patient/src/app/booking/confirm.tsx` | New | ~140 |
| `apps/mobile-patient/src/app/booking/reschedule.tsx` | New | ~160 |
| `apps/mobile-patient/src/lib/notifications.ts` | New | ~140 |
| `apps/mobile-patient/src/app/_layout.tsx` | Modify | ~+25 |
| `apps/mobile-patient/app.json` | Modify | ~+5 |
| Test files (2) | New | ~330 |

**Total delta:** ~1,600 lines

---

## Verification Results

| Check | Result |
|-------|--------|
| Mobile tests | ✅ 145/145 passing |
| Backend `encore check --tests` | ✅ Clean |
| Mobile typecheck | ✅ Clean (our files) |
| Mobile lint | ✅ 0 errors (24 pre-existing warnings) |
| Security: patient A cannot access patient B | ✅ Backend test |
| Security: patient_id filter mandatory | ✅ Backend test |
| Security: cancel grace period | ✅ Backend test |

---

## Risks & Notes

- Provider availability hardcoded 09:00-17:00 IST, 30min slots — configurable in Phase 03
- No provider search/list API — uses provider ID input; find-doctor integration in Phase 03
- Idempotency key not implemented in `CreateAppointment` — mitigated by UI pending state
- tRPC bridge for appointments deferred to Phase 07
- Cancel grace period is hardcoded 2 hours — make configurable per tenant in Phase 03

---

## Next Phase

**Phase 03: Mobile Patient Records**
- View vitals, lab results, timeline
- Health documents
- Patient profile deep linking
