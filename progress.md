# Progress

## Status
In Progress — v0.8 Phase 03 Mobile Patient Records

## Tasks
- [x] Wave 0+1.1: patient_id in auth context (mobile + backend)
- [x] Wave 1.4: Patient-scoped RLS policies for 5 clinical tables
- [x] Wave 1.6: SecureStore PHI cache + patient-self API wrappers
- [x] Wave 1.2+1.3+1.5+1.7: Backend patient-self endpoints, reference range parser, API types, backend tests
- [ ] Wave 2: Mobile UI (vitals, labs, timeline)
- [ ] Wave 3: Tests, verification, completion

## Files Changed
- apps/mobile-patient/src/db/secureCache.ts (new)
- apps/mobile-patient/src/lib/api/patient-self.ts (new)
- services/backend/mobile/migrations/004_patient_rls_policies.up.sql
- services/backend/mobile/migrations/004_patient_rls_policies.down.sql
- services/backend/mobile/reference_range.go (new)
- services/backend/mobile/reference_range_test.go (new)
- services/backend/mobile/api_patient_self.go (new)
- services/backend/mobile/api_patient_self_test.go (new)
- services/backend/mobile/types.go (modified — added LabResult, ListVitalsResponse, ListLabResultsResponse, TimelineEvent, TimelineResponse)

## Notes
- 5 tables covered: patient_vitals, patient_lab_results, patient_diagnoses, patient_imaging_studies, patient_clinical_notes
- Policies use FOR SELECT with patient_id = current_setting('app.current_patient')::UUID
- Additive to existing tenant isolation policies
- Idempotent CREATE via IF NOT EXISTS check
- SecureCache: 1800 byte limit, truncates arrays >50 entries, AsyncStorage fallback
- Patient-self API: Encore REST fetch wrappers with stale-while-revalidate cache
- Cache keys: vitals:{patientId}, labs:{patientId}, timeline:{patientId}
