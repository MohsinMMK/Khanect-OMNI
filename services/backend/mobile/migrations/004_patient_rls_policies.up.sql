-- NO-OP: Patient-scoped tables (vitals, labs, diagnoses, imaging, clinical_notes)
-- exist in the Supabase web database and patients service DB, not the mobile service DB.
-- RLS policies for these tables are managed in:
--   supabase/migrations/20260508000000_appointments_patient_rls.sql
--   services/backend/patients/migrations/
-- This migration is retained for idempotency (historical marker).
SELECT 1;
