package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Assessments ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-assessments auth
func (s *Service) ListRehabAssessments(ctx context.Context) (*RehabAssessmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, referrer_id, diagnosis, icd10_code, impairment_category, functional_status, goals, prognosis, estimated_duration_weeks, frequency_per_week, primary_therapist_id, status, created_at, updated_at FROM rehabilitation_assessments WHERE tenant_id = $1 ORDER BY assessment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list rehabilitation assessments"}
	}
	defer rows.Close()
	var items []RehabAssessment
	for rows.Next() {
		var i RehabAssessment
		var dx, icd, icat, prog sql.Null[string]
		var edw, fpw sql.Null[int]
		var rid, ptid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &rid, &dx, &icd, &icat, &i.FunctionalStatus, &i.Goals, &prog, &edw, &fpw, &ptid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan rehabilitation assessment"}
		}
		if rid.Valid {
			i.ReferrerID = &rid.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if icd.Valid {
			i.ICD10Code = &icd.V
		}
		if icat.Valid {
			i.ImpairmentCategory = &icat.V
		}
		if prog.Valid {
			i.Prognosis = &prog.V
		}
		if edw.Valid {
			i.EstimatedDurationWeeks = &edw.V
		}
		if fpw.Valid {
			i.FrequencyPerWeek = &fpw.V
		}
		if ptid.Valid {
			i.PrimaryTherapistID = &ptid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate rehabilitation assessments"}
	}
	return &RehabAssessmentListResponse{Data: items}, nil
}

// ── 02 PT Sessions ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-pt-sessions auth
func (s *Service) ListRehabPTSessions(ctx context.Context) (*RehabPTSessionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, session_number, therapist_id, interventions, exercises, pain_score_pre, pain_score_post, rom_pre, rom_post, strength_pre, strength_post, functional_ability_pre, functional_ability_post, session_notes, next_session_date, status, created_at, updated_at FROM rehabilitation_pt_sessions WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list PT sessions"}
	}
	defer rows.Close()
	var items []RehabPTSession
	for rows.Next() {
		var i RehabPTSession
		var sn, pspre, pspost sql.Null[int]
		var romp, romc, spre, spost, fapre, fapost, notes sql.Null[string]
		var tid sql.Null[uuid.UUID]
		var nsd sql.Null[time.Time]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &sn, &tid, &i.Interventions, &i.Exercises, &pspre, &pspost, &romp, &romc, &spre, &spost, &fapre, &fapost, &notes, &nsd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan PT session"}
		}
		if sn.Valid {
			i.SessionNumber = &sn.V
		}
		if tid.Valid {
			i.TherapistID = &tid.V
		}
		if pspre.Valid {
			i.PainScorePre = &pspre.V
		}
		if pspost.Valid {
			i.PainScorePost = &pspost.V
		}
		if romp.Valid {
			i.ROMPre = &romp.V
		}
		if romc.Valid {
			i.ROMPost = &romc.V
		}
		if spre.Valid {
			i.StrengthPre = &spre.V
		}
		if spost.Valid {
			i.StrengthPost = &spost.V
		}
		if fapre.Valid {
			i.FunctionalAbilityPre = &fapre.V
		}
		if fapost.Valid {
			i.FunctionalAbilityPost = &fapost.V
		}
		if notes.Valid {
			i.SessionNotes = &notes.V
		}
		if nsd.Valid {
			i.NextSessionDate = &nsd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate PT sessions"}
	}
	return &RehabPTSessionListResponse{Data: items}, nil
}

// ── 03 OT Sessions ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-ot-sessions auth
func (s *Service) ListRehabOTSessions(ctx context.Context) (*RehabOTSessionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, session_number, therapist_id, adl_assessment, interventions, adaptive_equipment, cognitive_assessment, sensory_integration, fine_motor_skills, session_notes, home_recommendations, next_session_date, status, created_at, updated_at FROM rehabilitation_ot_sessions WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list OT sessions"}
	}
	defer rows.Close()
	var items []RehabOTSession
	for rows.Next() {
		var i RehabOTSession
		var sn sql.Null[int]
		var tid sql.Null[uuid.UUID]
		var ca, si, fms, notes, hr sql.Null[string]
		var nsd sql.Null[time.Time]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &sn, &tid, &i.ADLAssessment, &i.Interventions, &i.AdaptiveEquipment, &ca, &si, &fms, &notes, &hr, &nsd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan OT session"}
		}
		if sn.Valid {
			i.SessionNumber = &sn.V
		}
		if tid.Valid {
			i.TherapistID = &tid.V
		}
		if ca.Valid {
			i.CognitiveAssessment = &ca.V
		}
		if si.Valid {
			i.SensoryIntegration = &si.V
		}
		if fms.Valid {
			i.FineMotorSkills = &fms.V
		}
		if notes.Valid {
			i.SessionNotes = &notes.V
		}
		if hr.Valid {
			i.HomeRecommendations = &hr.V
		}
		if nsd.Valid {
			i.NextSessionDate = &nsd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate OT sessions"}
	}
	return &RehabOTSessionListResponse{Data: items}, nil
}

// ── 04 Speech Therapy ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-speech-therapy auth
func (s *Service) ListRehabSpeechTherapy(ctx context.Context) (*RehabSpeechTherapyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, session_number, therapist_id, speech_assessment, language_assessment, swallowing_assessment, cognitive_communication, interventions, exercises, progress_notes, next_session_date, status, created_at, updated_at FROM rehabilitation_speech_therapy WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list speech therapy"}
	}
	defer rows.Close()
	var items []RehabSpeechTherapy
	for rows.Next() {
		var i RehabSpeechTherapy
		var sn sql.Null[int]
		var tid sql.Null[uuid.UUID]
		var sa, la, swa, cc, pn sql.Null[string]
		var nsd sql.Null[time.Time]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &sn, &tid, &sa, &la, &swa, &cc, &i.Interventions, &i.Exercises, &pn, &nsd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan speech therapy"}
		}
		if sn.Valid {
			i.SessionNumber = &sn.V
		}
		if tid.Valid {
			i.TherapistID = &tid.V
		}
		if sa.Valid {
			i.SpeechAssessment = &sa.V
		}
		if la.Valid {
			i.LanguageAssessment = &la.V
		}
		if swa.Valid {
			i.SwallowingAssessment = &swa.V
		}
		if cc.Valid {
			i.CognitiveCommunication = &cc.V
		}
		if pn.Valid {
			i.ProgressNotes = &pn.V
		}
		if nsd.Valid {
			i.NextSessionDate = &nsd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate speech therapy"}
	}
	return &RehabSpeechTherapyListResponse{Data: items}, nil
}

// ── 05 Neuro Rehab ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-neuro-rehab auth
func (s *Service) ListRehabNeuroRehab(ctx context.Context) (*RehabNeuroRehabListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, enrollment_date, diagnosis, lesion_location, cognitive_deficits, motor_deficits, sensory_deficits, communication_deficits, rehab_plan, team_members, functional_goals, progress_metrics, discharge_criteria, discharge_date, coordinator_id, status, created_at, updated_at FROM rehabilitation_neuro_rehab WHERE tenant_id = $1 ORDER BY enrollment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list neuro rehab"}
	}
	defer rows.Close()
	var items []RehabNeuroRehab
	for rows.Next() {
		var i RehabNeuroRehab
		var dx, ll, dc sql.Null[string]
		var dd sql.Null[time.Time]
		var cid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.EnrollmentDate, &dx, &ll, &i.CognitiveDeficits, &i.MotorDeficits, &i.SensoryDeficits, &i.CommunicationDeficits, &i.RehabPlan, &i.TeamMembers, &i.FunctionalGoals, &i.ProgressMetrics, &dc, &dd, &cid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan neuro rehab"}
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if ll.Valid {
			i.LesionLocation = &ll.V
		}
		if dc.Valid {
			i.DischargeCriteria = &dc.V
		}
		if dd.Valid {
			i.DischargeDate = &dd.V
		}
		if cid.Valid {
			i.CoordinatorID = &cid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate neuro rehab"}
	}
	return &RehabNeuroRehabListResponse{Data: items}, nil
}

// ── 06 Cardiac Rehab ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-cardiac-rehab auth
func (s *Service) ListRehabCardiacRehab(ctx context.Context) (*RehabCardiacRehabListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, enrollment_date, cardiac_event, event_date, ejection_fraction, risk_stratification, exercise_prescription, education_topics, psychosocial_support, medication_adherence, risk_factor_modification, functional_capacity_pre, functional_capacity_post, graduation_date, coordinator_id, status, created_at, updated_at FROM rehabilitation_cardiac_rehab WHERE tenant_id = $1 ORDER BY enrollment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cardiac rehab"}
	}
	defer rows.Close()
	var items []RehabCardiacRehab
	for rows.Next() {
		var i RehabCardiacRehab
		var ce, rs, ps, ma, fcpre, fcpost sql.Null[string]
		var ed, gd sql.Null[time.Time]
		var ef sql.Null[float64]
		var cid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.EnrollmentDate, &ce, &ed, &ef, &rs, &i.ExercisePrescription, &i.EducationTopics, &ps, &ma, &i.RiskFactorModification, &fcpre, &fcpost, &gd, &cid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cardiac rehab"}
		}
		if ce.Valid {
			i.CardiacEvent = &ce.V
		}
		if ed.Valid {
			i.EventDate = &ed.V
		}
		if ef.Valid {
			i.EjectionFraction = &ef.V
		}
		if rs.Valid {
			i.RiskStratification = &rs.V
		}
		if ps.Valid {
			i.PsychosocialSupport = &ps.V
		}
		if ma.Valid {
			i.MedicationAdherence = &ma.V
		}
		if fcpre.Valid {
			i.FunctionalCapacityPre = &fcpre.V
		}
		if fcpost.Valid {
			i.FunctionalCapacityPost = &fcpost.V
		}
		if gd.Valid {
			i.GraduationDate = &gd.V
		}
		if cid.Valid {
			i.CoordinatorID = &cid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cardiac rehab"}
	}
	return &RehabCardiacRehabListResponse{Data: items}, nil
}

// ── 07 Functional Outcomes ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-functional-outcomes auth
func (s *Service) ListRehabFunctionalOutcomes(ctx context.Context) (*RehabFunctionalOutcomeListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, outcome_measure, raw_score, scaled_score, percentile, interpretation, change_from_baseline, minimal_clinically_important_difference, responder_status, assessed_by, status, created_at, updated_at FROM rehabilitation_functional_outcomes WHERE tenant_id = $1 ORDER BY assessment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list functional outcomes"}
	}
	defer rows.Close()
	var items []RehabFunctionalOutcome
	for rows.Next() {
		var i RehabFunctionalOutcome
		var om, interp, rs sql.Null[string]
		var raw, ss, perc, cfb, mcid sql.Null[float64]
		var ab sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &om, &raw, &ss, &perc, &interp, &cfb, &mcid, &rs, &ab, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan functional outcome"}
		}
		if om.Valid {
			i.OutcomeMeasure = &om.V
		}
		if raw.Valid {
			i.RawScore = &raw.V
		}
		if ss.Valid {
			i.ScaledScore = &ss.V
		}
		if perc.Valid {
			i.Percentile = &perc.V
		}
		if interp.Valid {
			i.Interpretation = &interp.V
		}
		if cfb.Valid {
			i.ChangeFromBaseline = &cfb.V
		}
		if mcid.Valid {
			i.MinimalClinicallyImportantDifference = &mcid.V
		}
		if rs.Valid {
			i.ResponderStatus = &rs.V
		}
		if ab.Valid {
			i.AssessedBy = &ab.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate functional outcomes"}
	}
	return &RehabFunctionalOutcomeListResponse{Data: items}, nil
}

// ── 08 Home Exercise ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-home-exercise auth
func (s *Service) ListRehabHomeExercise(ctx context.Context) (*RehabHomeExerciseListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, program_start_date, program_end_date, exercises, frequency, duration_minutes, adherence_log, progress_notes, modifications, therapist_id, status, created_at, updated_at FROM rehabilitation_home_exercise WHERE tenant_id = $1 ORDER BY program_start_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home exercise"}
	}
	defer rows.Close()
	var items []RehabHomeExercise
	for rows.Next() {
		var i RehabHomeExercise
		var ped sql.Null[time.Time]
		var freq, pn, mod sql.Null[string]
		var dm sql.Null[int]
		var tid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.ProgramStartDate, &ped, &i.Exercises, &freq, &dm, &i.AdherenceLog, &pn, &mod, &tid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home exercise"}
		}
		if ped.Valid {
			i.ProgramEndDate = &ped.V
		}
		if freq.Valid {
			i.Frequency = &freq.V
		}
		if dm.Valid {
			i.DurationMinutes = &dm.V
		}
		if pn.Valid {
			i.ProgressNotes = &pn.V
		}
		if mod.Valid {
			i.Modifications = &mod.V
		}
		if tid.Valid {
			i.TherapistID = &tid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home exercise"}
	}
	return &RehabHomeExerciseListResponse{Data: items}, nil
}

// ── 09 Wheelchair Mobility ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-wheelchair-mobility auth
func (s *Service) ListRehabWheelchairMobility(ctx context.Context) (*RehabWheelchairMobilityListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, wheelchair_type, seating_system, pressure_mapping, propulsion_method, indoor_mobility, outdoor_mobility, transfers, transportation, training_provided, therapist_id, status, created_at, updated_at FROM rehabilitation_wheelchair_mobility WHERE tenant_id = $1 ORDER BY assessment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list wheelchair mobility"}
	}
	defer rows.Close()
	var items []RehabWheelchairMobility
	for rows.Next() {
		var i RehabWheelchairMobility
		var wt, ss, prop, im, om, trans, transpo sql.Null[string]
		var tp sql.Null[bool]
		var tid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &wt, &ss, &i.PressureMapping, &prop, &im, &om, &trans, &transpo, &tp, &tid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan wheelchair mobility"}
		}
		if wt.Valid {
			i.WheelchairType = &wt.V
		}
		if ss.Valid {
			i.SeatingSystem = &ss.V
		}
		if prop.Valid {
			i.PropulsionMethod = &prop.V
		}
		if im.Valid {
			i.IndoorMobility = &im.V
		}
		if om.Valid {
			i.OutdoorMobility = &om.V
		}
		if trans.Valid {
			i.Transfers = &trans.V
		}
		if transpo.Valid {
			i.Transportation = &transpo.V
		}
		if tp.Valid {
			i.TrainingProvided = &tp.V
		}
		if tid.Valid {
			i.TherapistID = &tid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate wheelchair mobility"}
	}
	return &RehabWheelchairMobilityListResponse{Data: items}, nil
}

// ── 10 Prosthetics & Orthotics ───────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-prosthetics-orthotics auth
func (s *Service) ListRehabProstheticsOrthotics(ctx context.Context) (*RehabProstheticsOrthoticsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, prescription_date, device_type, device_description, limb_level, socket_type, suspension_system, foot_ankle_system, alignment, gait_analysis, fitting_date, follow_up_date, prosthetist_id, status, created_at, updated_at FROM rehabilitation_prosthetics_orthotics WHERE tenant_id = $1 ORDER BY prescription_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list prosthetics orthotics"}
	}
	defer rows.Close()
	var items []RehabProstheticsOrthotics
	for rows.Next() {
		var i RehabProstheticsOrthotics
		var dt, dd, ll, st, ss, fas, align, ga sql.Null[string]
		var fd, fud sql.Null[time.Time]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.PrescriptionDate, &dt, &dd, &ll, &st, &ss, &fas, &align, &ga, &fd, &fud, &pid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan prosthetics orthotics"}
		}
		if dt.Valid {
			i.DeviceType = &dt.V
		}
		if dd.Valid {
			i.DeviceDescription = &dd.V
		}
		if ll.Valid {
			i.LimbLevel = &ll.V
		}
		if st.Valid {
			i.SocketType = &st.V
		}
		if ss.Valid {
			i.SuspensionSystem = &ss.V
		}
		if fas.Valid {
			i.FootAnkleSystem = &fas.V
		}
		if align.Valid {
			i.Alignment = &align.V
		}
		if ga.Valid {
			i.GaitAnalysis = &ga.V
		}
		if fd.Valid {
			i.FittingDate = &fd.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if pid.Valid {
			i.ProsthetistID = &pid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate prosthetics orthotics"}
	}
	return &RehabProstheticsOrthoticsListResponse{Data: items}, nil
}

// ── 11 Vocational ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-vocational auth
func (s *Service) ListRehabVocational(ctx context.Context) (*RehabVocationalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, enrollment_date, pre_injury_occupation, education_level, skills_assessment, work_tolerance, job_modifications, assistive_technology, work_hardening, job_placement, employer_contact, outcome, counselor_id, status, created_at, updated_at FROM rehabilitation_vocational WHERE tenant_id = $1 ORDER BY enrollment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list vocational"}
	}
	defer rows.Close()
	var items []RehabVocational
	for rows.Next() {
		var i RehabVocational
		var pio, el, sa, wt, jm, wh, jp, ec, out sql.Null[string]
		var cid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.EnrollmentDate, &pio, &el, &sa, &wt, &jm, &i.AssistiveTechnology, &wh, &jp, &ec, &out, &cid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan vocational"}
		}
		if pio.Valid {
			i.PreInjuryOccupation = &pio.V
		}
		if el.Valid {
			i.EducationLevel = &el.V
		}
		if sa.Valid {
			i.SkillsAssessment = &sa.V
		}
		if wt.Valid {
			i.WorkTolerance = &wt.V
		}
		if jm.Valid {
			i.JobModifications = &jm.V
		}
		if wh.Valid {
			i.WorkHardening = &wh.V
		}
		if jp.Valid {
			i.JobPlacement = &jp.V
		}
		if ec.Valid {
			i.EmployerContact = &ec.V
		}
		if out.Valid {
			i.Outcome = &out.V
		}
		if cid.Valid {
			i.CounselorID = &cid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate vocational"}
	}
	return &RehabVocationalListResponse{Data: items}, nil
}

// ── 12 Equipment ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rehabilitation-equipment auth
func (s *Service) ListRehabEquipment(ctx context.Context) (*RehabEquipmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, equipment_name, equipment_type, manufacturer, model_number, serial_number, purchase_date, warranty_expiry, maintenance_schedule, last_maintenance_date, next_maintenance_date, location, assigned_patient_id, condition, status, created_at, updated_at FROM rehabilitation_equipment WHERE tenant_id = $1 ORDER BY equipment_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list equipment"}
	}
	defer rows.Close()
	var items []RehabEquipment
	for rows.Next() {
		var i RehabEquipment
		var et, mfr, mn, sn, ms, loc, cond sql.Null[string]
		var pd, we, lmd, nmd sql.Null[time.Time]
		var apid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.EquipmentName, &et, &mfr, &mn, &sn, &pd, &we, &ms, &lmd, &nmd, &loc, &apid, &cond, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan equipment"}
		}
		if et.Valid {
			i.EquipmentType = &et.V
		}
		if mfr.Valid {
			i.Manufacturer = &mfr.V
		}
		if mn.Valid {
			i.ModelNumber = &mn.V
		}
		if sn.Valid {
			i.SerialNumber = &sn.V
		}
		if pd.Valid {
			i.PurchaseDate = &pd.V
		}
		if we.Valid {
			i.WarrantyExpiry = &we.V
		}
		if ms.Valid {
			i.MaintenanceSchedule = &ms.V
		}
		if lmd.Valid {
			i.LastMaintenanceDate = &lmd.V
		}
		if nmd.Valid {
			i.NextMaintenanceDate = &nmd.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		if apid.Valid {
			i.AssignedPatientID = &apid.V
		}
		if cond.Valid {
			i.Condition = &cond.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate equipment"}
	}
	return &RehabEquipmentListResponse{Data: items}, nil
}
