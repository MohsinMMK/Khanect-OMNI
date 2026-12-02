package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Cancer Registry ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-cancer-registry auth
func (s *Service) ListOncoCancerRegistry(ctx context.Context) (*OncoCancerRegistryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, diagnosis_date, cancer_type, cancer_site, histology, grade, stage, tnm_stage, biomarkers, staging_system, primary_physician_id, status, created_at, updated_at FROM oncology_cancer_registry WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cancer registry"}
	}
	defer rows.Close()
	var items []OncoCancerRegistry
	for rows.Next() {
		var i OncoCancerRegistry
		var cs, hist, grade, stage, tnm, ss sql.Null[string]
		var ppID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.DiagnosisDate, &i.CancerType, &cs, &hist, &grade, &stage, &tnm, &i.Biomarkers, &ss, &ppID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cancer registry"}
		}
		if cs.Valid {
			i.CancerSite = &cs.V
		}
		if hist.Valid {
			i.Histology = &hist.V
		}
		if grade.Valid {
			i.Grade = &grade.V
		}
		if stage.Valid {
			i.Stage = &stage.V
		}
		if tnm.Valid {
			i.TnmStage = &tnm.V
		}
		if ss.Valid {
			i.StagingSystem = &ss.V
		}
		if ppID.Valid {
			i.PrimaryPhysicianID = &ppID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cancer registry"}
	}
	return &OncoCancerRegistryListResponse{Data: items}, nil
}

// ── 02 Chemo Protocols ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-chemo-protocols auth
func (s *Service) ListOncoChemoProtocols(ctx context.Context) (*OncoChemoProtocolListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, protocol_name, cancer_type, regimen, cycle_count, cycle_length_days, drugs, pre_medications, eligibility_criteria, contraindications, reference_study, status, created_at, updated_at FROM oncology_chemo_protocols WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list chemo protocols"}
	}
	defer rows.Close()
	var items []OncoChemoProtocol
	for rows.Next() {
		var i OncoChemoProtocol
		var cld sql.Null[int]
		var ec, ci, rs sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ProtocolName, &i.CancerType, &i.Regimen, &i.CycleCount, &cld, &i.Drugs, &i.PreMedications, &ec, &ci, &rs, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan chemo protocol"}
		}
		if cld.Valid {
			i.CycleLengthDays = &cld.V
		}
		if ec.Valid {
			i.EligibilityCriteria = &ec.V
		}
		if ci.Valid {
			i.Contraindications = &ci.V
		}
		if rs.Valid {
			i.ReferenceStudy = &rs.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate chemo protocols"}
	}
	return &OncoChemoProtocolListResponse{Data: items}, nil
}

// ── 03 Day Care Chemo ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-day-care-chemo auth
func (s *Service) ListOncoDayCareChemo(ctx context.Context) (*OncoDayCareChemoListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, protocol_id, cycle_number, day_number, pre_medications_given, chemo_drugs_given, vital_signs_pre, vital_signs_post, adverse_events, nurse_id, oncologist_id, status, created_at, updated_at FROM oncology_day_care_chemo WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list day care chemo"}
	}
	defer rows.Close()
	var items []OncoDayCareChemo
	for rows.Next() {
		var i OncoDayCareChemo
		var pid, nid, oid sql.Null[uuid.UUID]
		var dn sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &pid, &i.CycleNumber, &dn, &i.PreMedicationsGiven, &i.ChemoDrugsGiven, &i.VitalSignsPre, &i.VitalSignsPost, &i.AdverseEvents, &nid, &oid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan day care chemo"}
		}
		if pid.Valid {
			i.ProtocolID = &pid.V
		}
		if dn.Valid {
			i.DayNumber = &dn.V
		}
		if nid.Valid {
			i.NurseID = &nid.V
		}
		if oid.Valid {
			i.OncologistID = &oid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate day care chemo"}
	}
	return &OncoDayCareChemoListResponse{Data: items}, nil
}

// ── 04 Radiation Therapy ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-radiation-therapy auth
func (s *Service) ListOncoRadiationTherapy(ctx context.Context) (*OncoRadiationTherapyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, start_date, end_date, cancer_site, total_dose_cgy, fraction_count, fraction_dose_cgy, radiation_type, technique, machine, simulation_date, planning_ct_date, oncologist_id, physicist_id, status, created_at, updated_at FROM oncology_radiation_therapy WHERE tenant_id = $1 ORDER BY start_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list radiation therapy"}
	}
	defer rows.Close()
	var items []OncoRadiationTherapy
	for rows.Next() {
		var i OncoRadiationTherapy
		var ed, sd, pctd sql.Null[time.Time]
		var tdc, fc, fdc sql.Null[int]
		var rt, tech, mach sql.Null[string]
		var oid, pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.StartDate, &ed, &i.CancerSite, &tdc, &fc, &fdc, &rt, &tech, &mach, &sd, &pctd, &oid, &pid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan radiation therapy"}
		}
		if ed.Valid {
			i.EndDate = &ed.V
		}
		if tdc.Valid {
			i.TotalDoseCGy = &tdc.V
		}
		if fc.Valid {
			i.FractionCount = &fc.V
		}
		if fdc.Valid {
			i.FractionDoseCGy = &fdc.V
		}
		if rt.Valid {
			i.RadiationType = &rt.V
		}
		if tech.Valid {
			i.Technique = &tech.V
		}
		if mach.Valid {
			i.Machine = &mach.V
		}
		if sd.Valid {
			i.SimulationDate = &sd.V
		}
		if pctd.Valid {
			i.PlanningCTDate = &pctd.V
		}
		if oid.Valid {
			i.OncologistID = &oid.V
		}
		if pid.Valid {
			i.PhysicistID = &pid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate radiation therapy"}
	}
	return &OncoRadiationTherapyListResponse{Data: items}, nil
}

// ── 05 Tumor Board ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-tumor-board auth
func (s *Service) ListOncoTumorBoard(ctx context.Context) (*OncoTumorBoardListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, meeting_date, case_patient_id, cancer_type, stage, presenting_physician_id, discussion_summary, recommendations, attendees, follow_up_required, follow_up_date, status, created_at, updated_at FROM oncology_tumor_board WHERE tenant_id = $1 ORDER BY meeting_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tumor board"}
	}
	defer rows.Close()
	var items []OncoTumorBoard
	for rows.Next() {
		var i OncoTumorBoard
		var stage, ds sql.Null[string]
		var ppid sql.Null[uuid.UUID]
		var fur sql.Null[bool]
		var fud sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MeetingDate, &i.CasePatientID, &i.CancerType, &stage, &ppid, &ds, &i.Recommendations, &i.Attendees, &fur, &fud, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tumor board"}
		}
		if stage.Valid {
			i.Stage = &stage.V
		}
		if ppid.Valid {
			i.PresentingPhysicianID = &ppid.V
		}
		if ds.Valid {
			i.DiscussionSummary = &ds.V
		}
		if fur.Valid {
			i.FollowUpRequired = &fur.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tumor board"}
	}
	return &OncoTumorBoardListResponse{Data: items}, nil
}

// ── 06 Biopsy Tracking ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-biopsy-tracking auth
func (s *Service) ListOncoBiopsyTracking(ctx context.Context) (*OncoBiopsyTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, biopsy_date, biopsy_site, biopsy_type, specimen_id, pathologist_id, gross_description, microscopic_description, diagnosis, immunohistochemistry, molecular_testing, report_date, status, created_at, updated_at FROM oncology_biopsy_tracking WHERE tenant_id = $1 ORDER BY biopsy_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list biopsy tracking"}
	}
	defer rows.Close()
	var items []OncoBiopsyTracking
	for rows.Next() {
		var i OncoBiopsyTracking
		var bt, sid, gd, md, dx sql.Null[string]
		var pathID sql.Null[uuid.UUID]
		var rd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.BiopsyDate, &i.BiopsySite, &bt, &sid, &pathID, &gd, &md, &dx, &i.Immunohistochemistry, &i.MolecularTesting, &rd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan biopsy tracking"}
		}
		if bt.Valid {
			i.BiopsyType = &bt.V
		}
		if sid.Valid {
			i.SpecimenID = &sid.V
		}
		if pathID.Valid {
			i.PathologistID = &pathID.V
		}
		if gd.Valid {
			i.GrossDescription = &gd.V
		}
		if md.Valid {
			i.MicroscopicDescription = &md.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if rd.Valid {
			i.ReportDate = &rd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate biopsy tracking"}
	}
	return &OncoBiopsyTrackingListResponse{Data: items}, nil
}

// ── 07 Palliative Care ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-palliative-care auth
func (s *Service) ListOncoPalliativeCare(ctx context.Context) (*OncoPalliativeCareListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, enrollment_date, referral_reason, pain_score, symptoms, quality_of_life_score, care_plan, family_meeting_date, advance_directives, dnr_status, palliative_team, status, created_at, updated_at FROM oncology_palliative_care WHERE tenant_id = $1 ORDER BY enrollment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list palliative care"}
	}
	defer rows.Close()
	var items []OncoPalliativeCare
	for rows.Next() {
		var i OncoPalliativeCare
		var rr sql.Null[string]
		var ps, qol sql.Null[int]
		var fmd sql.Null[time.Time]
		var ad, dnr sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.EnrollmentDate, &rr, &ps, &i.Symptoms, &qol, &i.CarePlan, &fmd, &ad, &dnr, &i.PalliativeTeam, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan palliative care"}
		}
		if rr.Valid {
			i.ReferralReason = &rr.V
		}
		if ps.Valid {
			i.PainScore = &ps.V
		}
		if qol.Valid {
			i.QualityOfLifeScore = &qol.V
		}
		if fmd.Valid {
			i.FamilyMeetingDate = &fmd.V
		}
		if ad.Valid {
			i.AdvanceDirectives = &ad.V
		}
		if dnr.Valid {
			i.DNRStatus = &dnr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate palliative care"}
	}
	return &OncoPalliativeCareListResponse{Data: items}, nil
}

// ── 08 Immunotherapy ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-immunotherapy auth
func (s *Service) ListOncoImmunotherapy(ctx context.Context) (*OncoImmunotherapyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, start_date, drug_name, dose_mg, schedule, cycle_number, response_assessment, immune_related_adverse_events, biomarkers, oncologist_id, status, created_at, updated_at FROM oncology_immunotherapy WHERE tenant_id = $1 ORDER BY start_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list immunotherapy"}
	}
	defer rows.Close()
	var items []OncoImmunotherapy
	for rows.Next() {
		var i OncoImmunotherapy
		var dm sql.Null[float64]
		var sched, ra sql.Null[string]
		var cn sql.Null[int]
		var oid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.StartDate, &i.DrugName, &dm, &sched, &cn, &ra, &i.ImmuneRelatedAdverseEvents, &i.Biomarkers, &oid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan immunotherapy"}
		}
		if dm.Valid {
			i.DoseMg = &dm.V
		}
		if sched.Valid {
			i.Schedule = &sched.V
		}
		if cn.Valid {
			i.CycleNumber = &cn.V
		}
		if ra.Valid {
			i.ResponseAssessment = &ra.V
		}
		if oid.Valid {
			i.OncologistID = &oid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate immunotherapy"}
	}
	return &OncoImmunotherapyListResponse{Data: items}, nil
}

// ── 09 Hormone Therapy ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-hormone-therapy auth
func (s *Service) ListOncoHormoneTherapy(ctx context.Context) (*OncoHormoneTherapyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, start_date, drug_name, dose, route, frequency, indication, menopausal_status, receptor_status, side_effects, oncologist_id, status, created_at, updated_at FROM oncology_hormone_therapy WHERE tenant_id = $1 ORDER BY start_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list hormone therapy"}
	}
	defer rows.Close()
	var items []OncoHormoneTherapy
	for rows.Next() {
		var i OncoHormoneTherapy
		var dose, route, freq, ind, ms sql.Null[string]
		var oid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.StartDate, &i.DrugName, &dose, &route, &freq, &ind, &ms, &i.ReceptorStatus, &i.SideEffects, &oid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hormone therapy"}
		}
		if dose.Valid {
			i.Dose = &dose.V
		}
		if route.Valid {
			i.Route = &route.V
		}
		if freq.Valid {
			i.Frequency = &freq.V
		}
		if ind.Valid {
			i.Indication = &ind.V
		}
		if ms.Valid {
			i.MenopausalStatus = &ms.V
		}
		if oid.Valid {
			i.OncologistID = &oid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hormone therapy"}
	}
	return &OncoHormoneTherapyListResponse{Data: items}, nil
}

// ── 10 Stem Cell Transplant ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-stem-cell-transplant auth
func (s *Service) ListOncoStemCellTransplant(ctx context.Context) (*OncoStemCellTransplantListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, transplant_date, transplant_type, donor_type, conditioning_regimen, stem_cell_source, cell_dose, engraftment_date, complications, gvhd_status, chimerism, oncologist_id, status, created_at, updated_at FROM oncology_stem_cell_transplant WHERE tenant_id = $1 ORDER BY transplant_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list stem cell transplant"}
	}
	defer rows.Close()
	var items []OncoStemCellTransplant
	for rows.Next() {
		var i OncoStemCellTransplant
		var dt, cr, scs, gs sql.Null[string]
		var cd sql.Null[float64]
		var ed sql.Null[time.Time]
		var oid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TransplantDate, &i.TransplantType, &dt, &cr, &scs, &cd, &ed, &i.Complications, &gs, &i.Chimerism, &oid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan stem cell transplant"}
		}
		if dt.Valid {
			i.DonorType = &dt.V
		}
		if cr.Valid {
			i.ConditioningRegimen = &cr.V
		}
		if scs.Valid {
			i.StemCellSource = &scs.V
		}
		if cd.Valid {
			i.CellDose = &cd.V
		}
		if ed.Valid {
			i.EngraftmentDate = &ed.V
		}
		if gs.Valid {
			i.GVHDStatus = &gs.V
		}
		if oid.Valid {
			i.OncologistID = &oid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate stem cell transplant"}
	}
	return &OncoStemCellTransplantListResponse{Data: items}, nil
}

// ── 11 Supportive Care ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-supportive-care auth
func (s *Service) ListOncoSupportiveCare(ctx context.Context) (*OncoSupportiveCareListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, intervention_date, intervention_type, description, medications, blood_transfusions, nutrition_support, psychosocial_support, response, nurse_id, status, created_at, updated_at FROM oncology_supportive_care WHERE tenant_id = $1 ORDER BY intervention_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list supportive care"}
	}
	defer rows.Close()
	var items []OncoSupportiveCare
	for rows.Next() {
		var i OncoSupportiveCare
		var desc, resp sql.Null[string]
		var nid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.InterventionDate, &i.InterventionType, &desc, &i.Medications, &i.BloodTransfusions, &i.NutritionSupport, &i.PsychosocialSupport, &resp, &nid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan supportive care"}
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		if resp.Valid {
			i.Response = &resp.V
		}
		if nid.Valid {
			i.NurseID = &nid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate supportive care"}
	}
	return &OncoSupportiveCareListResponse{Data: items}, nil
}

// ── 12 Oncology Pharmacy ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/oncology-pharmacy auth
func (s *Service) ListOncoPharmacy(ctx context.Context) (*OncoPharmacyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, drug_name, generic_name, category, dosage_forms, storage_conditions, stock_quantity, reorder_level, supplier_id, cost_per_unit, expiry_tracking, narcotic, status, created_at, updated_at FROM oncology_pharmacy WHERE tenant_id = $1 ORDER BY drug_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list oncology pharmacy"}
	}
	defer rows.Close()
	var items []OncoPharmacy
	for rows.Next() {
		var i OncoPharmacy
		var gn, cat, sc sql.Null[string]
		var rl sql.Null[int]
		var sid sql.Null[uuid.UUID]
		var cpu sql.Null[float64]
		var et, narc sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DrugName, &gn, &cat, &i.DosageForms, &sc, &i.StockQuantity, &rl, &sid, &cpu, &et, &narc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan oncology pharmacy"}
		}
		if gn.Valid {
			i.GenericName = &gn.V
		}
		if cat.Valid {
			i.Category = &cat.V
		}
		if sc.Valid {
			i.StorageConditions = &sc.V
		}
		if rl.Valid {
			i.ReorderLevel = &rl.V
		}
		if sid.Valid {
			i.SupplierID = &sid.V
		}
		if cpu.Valid {
			i.CostPerUnit = &cpu.V
		}
		if et.Valid {
			i.ExpiryTracking = &et.V
		}
		if narc.Valid {
			i.Narcotic = &narc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate oncology pharmacy"}
	}
	return &OncoPharmacyListResponse{Data: items}, nil
}
