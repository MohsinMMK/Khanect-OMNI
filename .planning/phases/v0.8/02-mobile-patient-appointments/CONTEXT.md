# Phase 02: Mobile Patient Appointments — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Implement production-ready patient appointment booking for `apps/mobile-patient` with:
- Browse available slots by provider and date
- Book appointment with 1-2 tap flow
- View appointment details (status, provider, time, location)
- Reschedule / cancel with policy enforcement
- Push notification reminders (local scheduling)
- Appointment history (upcoming + past)
- Fix critical patient isolation gaps in backend

---

## Current State

### Mobile App
| Component | Status | Gap |
|-----------|--------|-----|
| Appointment list | ⚠️ Basic | Uses `useScheduleWindowQuery`, no detail screen |
| Booking screen | ❌ Primitive | Manual UUID + free-text date/time, no slot lookup |
| Appointment detail | ❌ Missing | Route `/appointments/${id}` has no file |
| Reschedule | ❌ Missing | No UI or mutation |
| Cancel | ⚠️ Partial | Swipe action exists but no policy enforcement |
| Check-in | ❌ Missing | Backend endpoint exists, mobile not wired |
| Push reminders | ❌ Missing | No local notification scheduling |
| Offline support | ⚠️ Partial | AsyncStorage cache exists, no pending indicator |

### Backend
| Endpoint | Status | Gap |
|----------|--------|-----|
| `POST /appointments` | ✅ Working | REST only, no tRPC bridge |
| `GET /appointments/:id` | ✅ Working | No caller-patient verification |
| `GET /appointments` | ✅ Working | `patient_id` filter optional — data leak risk |
| `GET /availability/providers/:id` | ✅ Working | Hardcoded 09:00-17:00, 30min slots |
| `PATCH /appointments/:id/status` | ✅ Working | No policy checks |
| `POST /appointments/:id/check-in` | ✅ Working | Mobile not wired |
| tRPC `mobile.schedule.events.*` | ❌ Missing | Type-only contract, no server impl |

### Critical Security Gaps (Pre-existing)
1. **Patient isolation broken**: `ListAppointments` allows omitting `patient_id` — returns all tenant appointments
2. **GetAppointment unauthorized access**: Does not verify caller owns the appointment
3. **RLS tenant-only**: `appointments` table has no `patient_own_appointments` policy

These must be fixed in this phase per security-first decision matrix.

---

## Requirements (REQ-IDs)

### Appointment Browsing
- **REQ-B01**: List upcoming and past appointments grouped by date
- **REQ-B02**: Show provider name, specialty, date/time, status, location on each card
- **REQ-B03**: Tap appointment to open detail screen
- **REQ-B04**: Pull-to-refresh appointment list
- **REQ-B05**: Offline: show cached appointments with pending-sync indicator

### Slot Selection & Booking
- **REQ-S01**: Select date → view available slots for chosen provider
- **REQ-S02**: Slots generated from backend `/availability/providers/:id`
- **REQ-S03**: Display slot time in hospital timezone (IST default) with clear label
- **REQ-S04**: 1-tap booking from slot selection
- **REQ-S05**: Show booking confirmation with appointment details
- **REQ-S06**: Prevent double-booking via backend `SELECT FOR UPDATE` + unique index

### Appointment Management
- **REQ-M01**: Cancel appointment with policy check (>2h before = free, <2h = blocked)
- **REQ-M02**: Reschedule to new slot (cancel old + book new atomically)
- **REQ-M03**: Check-in from mobile when within 15 min of appointment
- **REQ-M04**: View cancellation/rebooking policy in app

### Reminders
- **REQ-R01**: Schedule local push notification 24h before appointment
- **REQ-R02**: Schedule local push notification 1h before appointment
- **REQ-R03**: Notification tap opens appointment detail
- **REQ-R04**: Cancel notification when appointment is cancelled/rescheduled

### Backend Security
- **REQ-SEC01**: Mandate `patient_id` filter in patient-facing list endpoint
- **REQ-SEC02**: Verify caller owns appointment in `GetAppointment`
- **REQ-SEC03**: Add `patient_own_appointments` RLS policy
- **REQ-SEC04**: Reject cancellation if inside grace period (<2h)

### Tests
- **REQ-TEST01**: Unit tests for appointment API client
- **REQ-TEST02**: Component tests for booking flow
- **REQ-TEST03**: Integration test for double-booking prevention
- **REQ-TEST04**: Security test: patient A cannot access patient B appointment

---

## Architecture Decisions

1. **Use REST directly for appointments**: Backend Encore REST APIs exist and work. Mobile calls them via fetch with `buildAuthHeaders()` instead of waiting for tRPC bridge. tRPC bridge deferred to Phase 07 (API Contract Hardening).
2. **Create `appointment-api.ts` wrapper**: Thin typed wrapper around fetch calls to `/appointments/*`, `/availability/*`. Uses existing `token.ts` for auth headers.
3. **Timezone**: Store UTC server-side, display in `Asia/Kolkata` (IST) on mobile. Use `expo-localization` for device timezone detection. Show explicit "IST" label next to all times.
4. **Cancellation policy**: 2-hour grace period hardcoded for Phase 02. Make configurable per tenant in Phase 03.
5. **Push reminders**: Use `expo-notifications` local scheduling (no remote push needed for Phase 02). Persist scheduled notification IDs in AsyncStorage to enable cancellation.
6. **Slot display**: Call `GET /availability/providers/:id?date=YYYY-MM-DD` → render slots as selectable chips.

---

## External Research Highlights

- `@expo/ui/datetimepicker` provides native Material 3 / SwiftUI pickers
- `expo-notifications` supports `scheduleNotificationAsync` with exact-time triggers
- Android 12+ requires `SCHEDULE_EXACT_ALARM` permission for exact reminders
- Indian OPD no-show rates: 25-40% — reminders are critical
- Store UTC, display local; hospital timezone config deferred to Phase 03

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation in Plan |
|---|------|----------|-------------------|
| 1 | Patient isolation bypass | HIGH | Fix backend: mandate patient_id filter, caller check, RLS policy (REQ-SEC01-04) |
| 2 | Double-booking race | HIGH | Backend already has `SELECT FOR UPDATE` + unique index; mobile uses same endpoint |
| 3 | Timezone confusion | HIGH | Explicit IST label; UTC storage; device timezone detection |
| 4 | Push reminder reliability | MEDIUM | Local scheduling (no remote dependency); persist IDs for cancellation |
| 5 | tRPC/REST divergence | MEDIUM | Document gap; use REST directly; bridge in Phase 07 |
| 6 | Offline sync visibility | LOW | Pending indicator on cards; sync worker handles retry |

---

## Non-Goals

- Provider search by specialty/symptom (Phase 03)
- Doctor profiles and ratings (Phase 03)
- Telemedicine booking (Phase 03)
- Real-time slot updates via WebSocket (Phase 11)
- SMS/WhatsApp fallback for reminders (Phase 11)
- Refundable deposits (Phase 12)
- tRPC server implementation (Phase 07)

---

## Verification Gate

Before marking complete:
1. Patient can book appointment end-to-end (slot selection → confirmation)
2. Patient can cancel >2h before appointment
3. Patient CANNOT cancel <2h before appointment
4. Patient A cannot view patient B appointments (security test)
5. Push reminder scheduled and cancelled correctly
6. All new tests pass
7. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
