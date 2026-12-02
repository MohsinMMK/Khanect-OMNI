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

//encore:api method=GET path=/inpatient/mental-health-assessments auth
func (s *Service) ListMentalHealthAssessments(ctx context.Context) (*MentalHealthAssessmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, assessor_id, presenting_complaint, history_of_present_illness, past_psychiatric_history, family_history, personal_history, substance_use, mental_status_examination, risk_assessment, diagnosis, icd10_code, treatment_plan, follow_up_date, status, created_at, updated_at FROM mental_health_assessments WHERE tenant_id = $1 ORDER BY assessment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mental health assessments"}
	}
	defer rows.Close()
	var items []MentalHealthAssessment
	for rows.Next() {
		var i MentalHealthAssessment
		var pc, hopi, pph, fh, ph, su, mse, dx, icd, tp sql.Null[string]
		var aid sql.Null[uuid.UUID]
		var fud sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &aid, &pc, &hopi, &pph, &fh, &ph, &su, &mse, &i.RiskAssessment, &dx, &icd, &tp, &fud, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mental health assessment"}
		}
		if aid.Valid {
			i.AssessorID = &aid.V
		}
		if pc.Valid {
			i.PresentingComplaint = &pc.V
		}
		if hopi.Valid {
			i.HistoryOfPresentIllness = &hopi.V
		}
		if pph.Valid {
			i.PastPsychiatricHistory = &pph.V
		}
		if fh.Valid {
			i.FamilyHistory = &fh.V
		}
		if ph.Valid {
			i.PersonalHistory = &ph.V
		}
		if su.Valid {
			i.SubstanceUse = &su.V
		}
		if mse.Valid {
			i.MentalStatusExamination = &mse.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if icd.Valid {
			i.ICD10Code = &icd.V
		}
		if tp.Valid {
			i.TreatmentPlan = &tp.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mental health assessments"}
	}
	return &MentalHealthAssessmentListResponse{Data: items}, nil
}

// ── 02 Mood Tracking ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-mood-tracking auth
func (s *Service) ListMentalHealthMoodTracking(ctx context.Context) (*MentalHealthMoodTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, recorded_date, mood_score, anxiety_score, sleep_quality, energy_level, appetite, concentration, social_interaction, notes, triggers, medications_taken, status, created_at, updated_at FROM mental_health_mood_tracking WHERE tenant_id = $1 ORDER BY recorded_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mood tracking"}
	}
	defer rows.Close()
	var items []MentalHealthMoodTracking
	for rows.Next() {
		var i MentalHealthMoodTracking
		var ms, as, sq, el, app, conc sql.Null[int]
		var si, notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.RecordedDate, &ms, &as, &sq, &el, &app, &conc, &si, &notes, &i.Triggers, &i.MedicationsTaken, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mood tracking"}
		}
		if ms.Valid {
			i.MoodScore = &ms.V
		}
		if as.Valid {
			i.AnxietyScore = &as.V
		}
		if sq.Valid {
			i.SleepQuality = &sq.V
		}
		if el.Valid {
			i.EnergyLevel = &el.V
		}
		if app.Valid {
			i.Appetite = &app.V
		}
		if conc.Valid {
			i.Concentration = &conc.V
		}
		if si.Valid {
			i.SocialInteraction = &si.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mood tracking"}
	}
	return &MentalHealthMoodTrackingListResponse{Data: items}, nil
}

// ── 03 Therapy Notes ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-therapy-notes auth
func (s *Service) ListMentalHealthTherapyNotes(ctx context.Context) (*MentalHealthTherapyNoteListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, therapist_id, session_type, duration_minutes, subjective, objective, assessment, plan, homework, progress_notes, next_session_date, status, created_at, updated_at FROM mental_health_therapy_notes WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list therapy notes"}
	}
	defer rows.Close()
	var items []MentalHealthTherapyNote
	for rows.Next() {
		var i MentalHealthTherapyNote
		var st, subj, obj, assess, plan, hw, pn sql.Null[string]
		var tid sql.Null[uuid.UUID]
		var dm sql.Null[int]
		var nsd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &tid, &st, &dm, &subj, &obj, &assess, &plan, &hw, &pn, &nsd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan therapy note"}
		}
		if tid.Valid {
			i.TherapistID = &tid.V
		}
		if st.Valid {
			i.SessionType = &st.V
		}
		if dm.Valid {
			i.DurationMinutes = &dm.V
		}
		if subj.Valid {
			i.Subjective = &subj.V
		}
		if obj.Valid {
			i.Objective = &obj.V
		}
		if assess.Valid {
			i.Assessment = &assess.V
		}
		if plan.Valid {
			i.Plan = &plan.V
		}
		if hw.Valid {
			i.Homework = &hw.V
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
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate therapy notes"}
	}
	return &MentalHealthTherapyNoteListResponse{Data: items}, nil
}

// ── 04 Crisis Intervention ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-crisis-intervention auth
func (s *Service) ListMentalHealthCrisisIntervention(ctx context.Context) (*MentalHealthCrisisInterventionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, crisis_date, trigger_event, severity, risk_level, presenting_symptoms, intervention_provided, medications_given, restraint_used, restraint_duration_minutes, outcome, disposition, follow_up_required, follow_up_date, intervening_clinician_id, status, created_at, updated_at FROM mental_health_crisis_intervention WHERE tenant_id = $1 ORDER BY crisis_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list crisis interventions"}
	}
	defer rows.Close()
	var items []MentalHealthCrisisIntervention
	for rows.Next() {
		var i MentalHealthCrisisIntervention
		var te, sev, rl, ip, out, disp sql.Null[string]
		var ru, fur sql.Null[bool]
		var rdm sql.Null[int]
		var fud sql.Null[time.Time]
		var ici sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.CrisisDate, &te, &sev, &rl, &i.PresentingSymptoms, &ip, &i.MedicationsGiven, &ru, &rdm, &out, &disp, &fur, &fud, &ici, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan crisis intervention"}
		}
		if te.Valid {
			i.TriggerEvent = &te.V
		}
		if sev.Valid {
			i.Severity = &sev.V
		}
		if rl.Valid {
			i.RiskLevel = &rl.V
		}
		if ip.Valid {
			i.InterventionProvided = &ip.V
		}
		if ru.Valid {
			i.RestraintUsed = &ru.V
		}
		if rdm.Valid {
			i.RestraintDurationMinutes = &rdm.V
		}
		if out.Valid {
			i.Outcome = &out.V
		}
		if disp.Valid {
			i.Disposition = &disp.V
		}
		if fur.Valid {
			i.FollowUpRequired = &fur.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if ici.Valid {
			i.InterveningClinicianID = &ici.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate crisis interventions"}
	}
	return &MentalHealthCrisisInterventionListResponse{Data: items}, nil
}

// ── 05 ECT Scheduling ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-ect-scheduling auth
func (s *Service) ListMentalHealthECTScheduling(ctx context.Context) (*MentalHealthECTSchedulingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, session_number, anesthesiologist_id, psychiatrist_id, pre_procedure_assessment, seizure_duration_seconds, motor_seizure_duration, eeg_seizure_duration, recovery_time_minutes, complications, cognitive_status_post, next_session_date, status, created_at, updated_at FROM mental_health_ect_scheduling WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ECT scheduling"}
	}
	defer rows.Close()
	var items []MentalHealthECTScheduling
	for rows.Next() {
		var i MentalHealthECTScheduling
		var sn, sds, msd, esd, rtm sql.Null[int]
		var ppa, comp, csp sql.Null[string]
		var aid, pid sql.Null[uuid.UUID]
		var nsd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &sn, &aid, &pid, &ppa, &sds, &msd, &esd, &rtm, &comp, &csp, &nsd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ECT scheduling"}
		}
		if sn.Valid {
			i.SessionNumber = &sn.V
		}
		if aid.Valid {
			i.AnesthesiologistID = &aid.V
		}
		if pid.Valid {
			i.PsychiatristID = &pid.V
		}
		if ppa.Valid {
			i.PreProcedureAssessment = &ppa.V
		}
		if sds.Valid {
			i.SeizureDurationSeconds = &sds.V
		}
		if msd.Valid {
			i.MotorSeizureDuration = &msd.V
		}
		if esd.Valid {
			i.EEGSeizureDuration = &esd.V
		}
		if rtm.Valid {
			i.RecoveryTimeMinutes = &rtm.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		if csp.Valid {
			i.CognitiveStatusPost = &csp.V
		}
		if nsd.Valid {
			i.NextSessionDate = &nsd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ECT scheduling"}
	}
	return &MentalHealthECTSchedulingListResponse{Data: items}, nil
}

// ── 06 Group Therapy ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-group-therapy auth
func (s *Service) ListMentalHealthGroupTherapy(ctx context.Context) (*MentalHealthGroupTherapyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, group_name, session_date, facilitator_id, co_facilitator_id, topic, objectives, activities, attendance, participant_feedback, outcomes, next_session_date, status, created_at, updated_at FROM mental_health_group_therapy WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list group therapy"}
	}
	defer rows.Close()
	var items []MentalHealthGroupTherapy
	for rows.Next() {
		var i MentalHealthGroupTherapy
		var fid, cfid sql.Null[uuid.UUID]
		var topic, obj, pf, out sql.Null[string]
		var nsd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.GroupName, &i.SessionDate, &fid, &cfid, &topic, &obj, &i.Activities, &i.Attendance, &pf, &out, &nsd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan group therapy"}
		}
		if fid.Valid {
			i.FacilitatorID = &fid.V
		}
		if cfid.Valid {
			i.CoFacilitatorID = &cfid.V
		}
		if topic.Valid {
			i.Topic = &topic.V
		}
		if obj.Valid {
			i.Objectives = &obj.V
		}
		if pf.Valid {
			i.ParticipantFeedback = &pf.V
		}
		if out.Valid {
			i.Outcomes = &out.V
		}
		if nsd.Valid {
			i.NextSessionDate = &nsd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate group therapy"}
	}
	return &MentalHealthGroupTherapyListResponse{Data: items}, nil
}

// ── 07 Rehab Psychiatry ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-rehab-psychiatry auth
func (s *Service) ListMentalHealthRehabPsychiatry(ctx context.Context) (*MentalHealthRehabPsychiatryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, enrollment_date, rehab_goals, cognitive_rehabilitation, social_skills_training, vocational_rehabilitation, family_psychoeducation, progress_assessment, functional_outcomes, discharge_plan, discharge_date, rehab_coordinator_id, status, created_at, updated_at FROM mental_health_rehab_psychiatry WHERE tenant_id = $1 ORDER BY enrollment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list rehab psychiatry"}
	}
	defer rows.Close()
	var items []MentalHealthRehabPsychiatry
	for rows.Next() {
		var i MentalHealthRehabPsychiatry
		var cr, sst, vr, fp, pa, fo, dp sql.Null[string]
		var dd sql.Null[time.Time]
		var rcid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.EnrollmentDate, &i.RehabGoals, &cr, &sst, &vr, &fp, &pa, &fo, &dp, &dd, &rcid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan rehab psychiatry"}
		}
		if cr.Valid {
			i.CognitiveRehabilitation = &cr.V
		}
		if sst.Valid {
			i.SocialSkillsTraining = &sst.V
		}
		if vr.Valid {
			i.VocationalRehabilitation = &vr.V
		}
		if fp.Valid {
			i.FamilyPsychoeducation = &fp.V
		}
		if pa.Valid {
			i.ProgressAssessment = &pa.V
		}
		if fo.Valid {
			i.FunctionalOutcomes = &fo.V
		}
		if dp.Valid {
			i.DischargePlan = &dp.V
		}
		if dd.Valid {
			i.DischargeDate = &dd.V
		}
		if rcid.Valid {
			i.RehabCoordinatorID = &rcid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate rehab psychiatry"}
	}
	return &MentalHealthRehabPsychiatryListResponse{Data: items}, nil
}

// ── 08 Medication Management ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-medication-management auth
func (s *Service) ListMentalHealthMedicationManagement(ctx context.Context) (*MentalHealthMedicationManagementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, prescription_date, drug_name, dose, frequency, route, indication, side_effects, adherence_score, blood_level_checked, blood_level_result, psychiatrist_id, status, created_at, updated_at FROM mental_health_medication_management WHERE tenant_id = $1 ORDER BY prescription_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medication management"}
	}
	defer rows.Close()
	var items []MentalHealthMedicationManagement
	for rows.Next() {
		var i MentalHealthMedicationManagement
		var dose, freq, route, ind, blr sql.Null[string]
		var as sql.Null[int]
		var blc sql.Null[bool]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.PrescriptionDate, &i.DrugName, &dose, &freq, &route, &ind, &i.SideEffects, &as, &blc, &blr, &pid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medication management"}
		}
		if dose.Valid {
			i.Dose = &dose.V
		}
		if freq.Valid {
			i.Frequency = &freq.V
		}
		if route.Valid {
			i.Route = &route.V
		}
		if ind.Valid {
			i.Indication = &ind.V
		}
		if as.Valid {
			i.AdherenceScore = &as.V
		}
		if blc.Valid {
			i.BloodLevelChecked = &blc.V
		}
		if blr.Valid {
			i.BloodLevelResult = &blr.V
		}
		if pid.Valid {
			i.PsychiatristID = &pid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medication management"}
	}
	return &MentalHealthMedicationManagementListResponse{Data: items}, nil
}

// ── 09 Suicide Risk Assessment ───────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-suicide-risk-assessment auth
func (s *Service) ListMentalHealthSuicideRiskAssessment(ctx context.Context) (*MentalHealthSuicideRiskAssessmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, ideation, plan, intent, means_access, protective_factors, risk_factors, overall_risk_level, safety_plan_created, safety_plan_details, assessor_id, next_assessment_date, status, created_at, updated_at FROM mental_health_suicide_risk_assessment WHERE tenant_id = $1 ORDER BY assessment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list suicide risk assessments"}
	}
	defer rows.Close()
	var items []MentalHealthSuicideRiskAssessment
	for rows.Next() {
		var i MentalHealthSuicideRiskAssessment
		var id, pl, intent sql.Null[bool]
		var ma, orl, spd sql.Null[string]
		var aid sql.Null[uuid.UUID]
		var nad sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &id, &pl, &intent, &ma, &i.ProtectiveFactors, &i.RiskFactors, &orl, &id, &spd, &aid, &nad, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan suicide risk assessment"}
		}
		if id.Valid {
			i.Ideation = &id.V
		}
		if pl.Valid {
			i.Plan = &pl.V
		}
		if intent.Valid {
			i.Intent = &intent.V
		}
		if ma.Valid {
			i.MeansAccess = &ma.V
		}
		if orl.Valid {
			i.OverallRiskLevel = &orl.V
		}
		if id.Valid {
			i.SafetyPlanCreated = &id.V
		}
		if spd.Valid {
			i.SafetyPlanDetails = &spd.V
		}
		if aid.Valid {
			i.AssessorID = &aid.V
		}
		if nad.Valid {
			i.NextAssessmentDate = &nad.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate suicide risk assessments"}
	}
	return &MentalHealthSuicideRiskAssessmentListResponse{Data: items}, nil
}

// ── 10 Psychological Testing ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-psychological-testing auth
func (s *Service) ListMentalHealthPsychologicalTesting(ctx context.Context) (*MentalHealthPsychologicalTestingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, test_date, test_name, test_type, raw_score, scaled_score, percentile, interpretation, recommendations, psychologist_id, status, created_at, updated_at FROM mental_health_psychological_testing WHERE tenant_id = $1 ORDER BY test_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list psychological testing"}
	}
	defer rows.Close()
	var items []MentalHealthPsychologicalTesting
	for rows.Next() {
		var i MentalHealthPsychologicalTesting
		var tt, interp, rec sql.Null[string]
		var rs, ss, perc sql.Null[float64]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TestDate, &i.TestName, &tt, &rs, &ss, &perc, &interp, &rec, &pid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan psychological testing"}
		}
		if tt.Valid {
			i.TestType = &tt.V
		}
		if rs.Valid {
			i.RawScore = &rs.V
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
		if rec.Valid {
			i.Recommendations = &rec.V
		}
		if pid.Valid {
			i.PsychologistID = &pid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate psychological testing"}
	}
	return &MentalHealthPsychologicalTestingListResponse{Data: items}, nil
}

// ── 11 Case Management ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-case-management auth
func (s *Service) ListMentalHealthCaseManagement(ctx context.Context) (*MentalHealthCaseManagementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assigned_date, case_manager_id, care_plan, referrals, appointments, barriers, progress_notes, outcomes, closure_date, closure_reason, status, created_at, updated_at FROM mental_health_case_management WHERE tenant_id = $1 ORDER BY assigned_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list case management"}
	}
	defer rows.Close()
	var items []MentalHealthCaseManagement
	for rows.Next() {
		var i MentalHealthCaseManagement
		var bar, pn, out, cr sql.Null[string]
		var cmid sql.Null[uuid.UUID]
		var cd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AssignedDate, &cmid, &i.CarePlan, &i.Referrals, &i.Appointments, &bar, &pn, &out, &cd, &cr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan case management"}
		}
		if cmid.Valid {
			i.CaseManagerID = &cmid.V
		}
		if bar.Valid {
			i.Barriers = &bar.V
		}
		if pn.Valid {
			i.ProgressNotes = &pn.V
		}
		if out.Valid {
			i.Outcomes = &out.V
		}
		if cd.Valid {
			i.ClosureDate = &cd.V
		}
		if cr.Valid {
			i.ClosureReason = &cr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate case management"}
	}
	return &MentalHealthCaseManagementListResponse{Data: items}, nil
}

// ── 12 Family Therapy ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mental-health-family-therapy auth
func (s *Service) ListMentalHealthFamilyTherapy(ctx context.Context) (*MentalHealthFamilyTherapyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, family_members, therapist_id, presenting_issues, family_dynamics, interventions, homework, progress, next_session_date, status, created_at, updated_at FROM mental_health_family_therapy WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list family therapy"}
	}
	defer rows.Close()
	var items []MentalHealthFamilyTherapy
	for rows.Next() {
		var i MentalHealthFamilyTherapy
		var pi, fd, inter, hw, prog sql.Null[string]
		var tid sql.Null[uuid.UUID]
		var nsd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &i.FamilyMembers, &tid, &pi, &fd, &inter, &hw, &prog, &nsd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan family therapy"}
		}
		if tid.Valid {
			i.TherapistID = &tid.V
		}
		if pi.Valid {
			i.PresentingIssues = &pi.V
		}
		if fd.Valid {
			i.FamilyDynamics = &fd.V
		}
		if inter.Valid {
			i.Interventions = &inter.V
		}
		if hw.Valid {
			i.Homework = &hw.V
		}
		if prog.Valid {
			i.Progress = &prog.V
		}
		if nsd.Valid {
			i.NextSessionDate = &nsd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate family therapy"}
	}
	return &MentalHealthFamilyTherapyListResponse{Data: items}, nil
}
