# Phase 01: ICU Monitoring — Summary

**Status:** ✅ Complete
**Completed:** 2026-05-09

## Accomplishments

### Wave 1 (delivered prior)
- Backend schema: ward_type, ICU vital columns, alarm tables (icu_alarm_thresholds, icu_alarms, icu_alarm_acknowledgments)
- Backend API: RecordIcuVital, ListIcuAlarms, AcknowledgeAlarm, GetAlarmThresholds, UpdateAlarmThreshold, evaluateAlarms
- Web: nurse station dashboard shell, alarm panel shell, threshold config screen
- Mobile staff: IcuVitalForm, ICU vitals screen
- Contracts: ICU schemas (Zod + valibot)

### Wave 2 (this commit)
- **Mobile backend**: Enhanced `RecordVital` endpoint to accept and persist ICU fields (CVP, EtCO2, FiO2, PEEP, GCS, admission_id, bed_id, source)
- **Mobile app**: Updated `recordPatientVital` to pass structured ICU fields; `IcuVitalForm` now sends structured data instead of packing into notes
- **tRPC schemas**: Added ICU fields to `mobileRecordVitalInputSchema` and `mobileVitalResponseSchema`
- **Web server functions**: Added `listIcuBedsServerFn`, `listIcuAlarmsServerFn`, `acknowledgeAlarmServerFn` using Supabase + Encore fetch pattern
- **Web nurse station**: Wired to real bed/vital data with 30s auto-refresh
- **Web alarm panel**: Wired to real alarm data with acknowledge action
- **Auth types**: Added `inpatient.icu.view`, `inpatient.icu.alarms.view`, `inpatient.icu.alarms.acknowledge` to AuthorizationAction
- **Tests**: Added 4 alarm evaluation tests (min breach, max breach, no breach, single vital breach)

## Files Changed
- `services/backend/mobile/types.go` — ICU fields added to Vital and RecordVitalRequest
- `services/backend/mobile/api.go` — RecordVital inserts ICU columns
- `services/backend/inpatient/api_test.go` — 4 alarm evaluation tests
- `packages/api-client/src/schemas.ts` — ICU fields in mobile vital schemas
- `apps/mobile-staff/src/lib/api.ts` — recordPatientVital passes ICU fields
- `apps/mobile-staff/src/components/vitals/IcuVitalForm.tsx` — structured ICU field submission
- `apps/web-vite/app/lib/server-fns/icu.ts` — new ICU server functions
- `apps/web-vite/app/lib/auth/types.ts` — new authorization actions
- `apps/web-vite/app/routes/_authenticated._provider.icu.nurse-station.lazy.tsx` — real data
- `apps/web-vite/app/routes/_authenticated._provider.icu.alarms.lazy.tsx` — real data + acknowledge

## Verification
- `go build ./...` ✅
- `tsc --noEmit` (web-vite, mobile-staff, mobile-patient) ✅
- `vp lint` ✅
- vitest: 84 passed, 9 failed (pre-existing failures unrelated to ICU)
