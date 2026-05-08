# Progress — Phase 03: Mobile Patient Records

## Status
In Progress (Wave 2.3 complete)

## Completed Tasks
- [x] Wave 0+1.1: PatientID extraction from JWT (mobile + backend)
- [x] Wave 1.2-1.3: Patient-self endpoints (vitals, labs, timeline) + reference range parser
- [x] Wave 1.6: SecureStore PHI cache + API wrappers
- [x] Wave 2.3: Lab Results screen with contextualized bars
- [x] Wave 2.4: Health Timeline screen with TimelineItem component

## Files Changed
- `apps/mobile-patient/src/components/labs/LabResultBar.tsx` — contextualized bar component
- `apps/mobile-patient/src/app/(tabs)/care/labs.tsx` — lab results screen
- `apps/mobile-patient/src/components/timeline/TimelineItem.tsx` — timeline event item
- `apps/mobile-patient/src/app/(tabs)/care/timeline.tsx` — health timeline screen
- `apps/mobile-patient/src/lib/api/patient-self.ts` — patient-self API wrappers
- `apps/mobile-patient/src/lib/auth/token.ts` — decodeJwtPatientId
- `apps/mobile-patient/src/lib/auth/token-storage.ts` — patientId in StoredTokens
- `apps/mobile-patient/src/stores/authStore.ts` — patientId in auth state
- `services/backend/auth/context.go` — PatientID field
- `services/backend/auth/middleware.go` — patient_id extraction from JWT
- `services/backend/mobile/api_patient_self.go` — patient-self endpoints
- `services/backend/mobile/types.go` — LabResult, Timeline types
- `apps/mobile-patient/src/db/secureCache.ts` — SecureStore PHI cache

## Notes
- LabResultBar: NO color coding for normal/abnormal per liability requirement
- Reference range parsing: flat fields (reference_range_min, reference_range_max, unit)
- Timeframe selector: D/W/M/3M/6M/Y/All with date-fns filtering
- Empty states: zero labs, no data in period, missing reference range
- Next: Wave 2.2 (Vitals screen), Wave 3 (tests + verification gate)
