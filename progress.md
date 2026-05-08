# Progress

## Status
In Progress — v0.8 Phase 03 Mobile Patient Records

## Tasks
- [x] Wave 0+1.1: patient_id in auth context (mobile + backend)
- [x] Wave 1.4: Patient-scoped RLS policies for 5 clinical tables
- [ ] Wave 1.2+1.3+1.5+1.6: Backend patient-self endpoints, API types, SecureStore cache
- [ ] Wave 2: Mobile UI (vitals, labs, timeline)
- [ ] Wave 3: Tests, verification, completion

## Files Changed
- services/backend/mobile/migrations/004_patient_rls_policies.up.sql
- services/backend/mobile/migrations/004_patient_rls_policies.down.sql

## Notes
- 5 tables covered: patient_vitals, patient_lab_results, patient_diagnoses, patient_imaging_studies, patient_clinical_notes
- Policies use FOR SELECT with patient_id = current_setting('app.current_patient')::UUID
- Additive to existing tenant isolation policies
- Idempotent CREATE via IF NOT EXISTS check
