# Progress

## v0.35 Oncology & Chemo Unit

### Completed
- [x] Migration 034: services/backend/inpatient/migrations/034_oncology.up.sql — 12 tables (cancer_registry, chemo_protocols, day_care_chemo, radiation_therapy, tumor_board, biopsy_tracking, palliative_care, onco_surgery, immunotherapy, targeted_therapy, onco_clinical_trials, survivorship)
- [x] Down migration: services/backend/inpatient/migrations/034_oncology.down.sql
- [x] Validation: encore check --tests ✅ (no errors)

### Tables Created
| # | Table | Key Columns |
|---|-------|------------|
| 1 | oncology_cancer_registry | diagnosis_date, cancer_site, histology, stage, biomarkers(JSONB), genetic_markers(JSONB) |
| 2 | oncology_chemo_protocols | protocol_name, protocol_code, drugs(JSONB), dosage_modifications(JSONB) |
| 3 | oncology_day_care_chemo | appointment_date, cycle_number, drugs_administered(JSONB), adverse_events(JSONB) |
| 4 | oncology_radiation_therapy | technique, total_dose_gy, fractions_completed, target_volumes(JSONB) |
| 5 | oncology_tumor_board | meeting_date, case_summary, participating_members(JSONB), consensus_decision |
| 6 | oncology_biopsy_tracking | biopsy_date, biopsy_type, specimen_details(JSONB), ihc_markers(JSONB) |
| 7 | oncology_palliative_care | referral_date, pain_score, symptom_burden(JSONB), goals_of_care |
| 8 | oncology_surgery | surgery_date, procedure_name, margins, lymph_nodes_removed, complications(JSONB) |
| 9 | oncology_immunotherapy | drug_name, target, dose_mg, immune_related_adverse_events(JSONB) |
| 10 | oncology_targeted_therapy | drug_name, molecular_target, mutation, resistance_markers(JSONB) |
| 11 | oncology_clinical_trials | trial_id, phase, randomization_arm, cycle_tracking(JSONB) |
| 12 | oncology_survivorship | completion_of_treatment_date, late_effects_screening(JSONB), recurrence_surveillance(JSONB) |

### Schema Features
- All tables: UUID PK, tenant_id UUID NOT NULL, created_at/updated_at
- CHECK constraints on status columns
- JSONB for complex nested data (biomarkers, drugs, adverse events, etc.)
- RLS enabled with tenant_isolation_policy
- updated_at triggers on all tables
- Indexes on tenant_id for all tables
