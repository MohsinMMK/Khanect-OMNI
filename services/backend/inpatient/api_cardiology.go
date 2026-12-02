package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 ECG ───────────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-ecg auth
func (s *Service) ListCardioECG(ctx context.Context) (*CardioECGListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, ecg_date, ecg_type, heart_rate, rhythm, pr_interval, qrs_duration, qt_interval, axis, findings, diagnosis, technician_id, reviewed_by, status, created_at, updated_at FROM cardiology_ecg WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ECG"}
	}
	defer rows.Close()
	var items []CardioECG
	for rows.Next() {
		var i CardioECG
		var hr sql.Null[int]
		var rhythm, axis, findings, diagnosis sql.Null[string]
		var pri, qrsd, qti sql.Null[float64]
		var technicianID, reviewedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ECGDate, &i.ECGType, &hr, &rhythm, &pri, &qrsd, &qti, &axis, &findings, &diagnosis, &technicianID, &reviewedBy, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ECG"}
		}
		if hr.Valid {
			i.HeartRate = &hr.V
		}
		if rhythm.Valid {
			i.Rhythm = &rhythm.V
		}
		if pri.Valid {
			i.PRInterval = &pri.V
		}
		if qrsd.Valid {
			i.QRSDuration = &qrsd.V
		}
		if qti.Valid {
			i.QTInterval = &qti.V
		}
		if axis.Valid {
			i.Axis = &axis.V
		}
		if findings.Valid {
			i.Findings = &findings.V
		}
		if diagnosis.Valid {
			i.Diagnosis = &diagnosis.V
		}
		if technicianID.Valid {
			i.TechnicianID = &technicianID.V
		}
		if reviewedBy.Valid {
			i.ReviewedBy = &reviewedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ECG"}
	}
	return &CardioECGListResponse{Data: items}, nil
}

// ── 02 Echo ──────────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-echo auth
func (s *Service) ListCardioEcho(ctx context.Context) (*CardioEchoListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, echo_date, echo_type, left_ventricle_ef, left_atrium_size, aortic_root, mitral_valve, aortic_valve, tricuspid_valve, pulmonary_valve, pericardium, findings, diagnosis, technician_id, cardiologist_id, status, created_at, updated_at FROM cardiology_echo WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list echo"}
	}
	defer rows.Close()
	var items []CardioEcho
	for rows.Next() {
		var i CardioEcho
		var lvef, las, ar sql.Null[float64]
		var mv, av, tv, pv, pericardium, findings, diagnosis sql.Null[string]
		var technicianID, cardiologistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.EchoDate, &i.EchoType, &lvef, &las, &ar, &mv, &av, &tv, &pv, &pericardium, &findings, &diagnosis, &technicianID, &cardiologistID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan echo"}
		}
		if lvef.Valid {
			i.LeftVentricleEF = &lvef.V
		}
		if las.Valid {
			i.LeftAtriumSize = &las.V
		}
		if ar.Valid {
			i.AorticRoot = &ar.V
		}
		if mv.Valid {
			i.MitralValve = &mv.V
		}
		if av.Valid {
			i.AorticValve = &av.V
		}
		if tv.Valid {
			i.TricuspidValve = &tv.V
		}
		if pv.Valid {
			i.PulmonaryValve = &pv.V
		}
		if pericardium.Valid {
			i.Pericardium = &pericardium.V
		}
		if findings.Valid {
			i.Findings = &findings.V
		}
		if diagnosis.Valid {
			i.Diagnosis = &diagnosis.V
		}
		if technicianID.Valid {
			i.TechnicianID = &technicianID.V
		}
		if cardiologistID.Valid {
			i.CardiologistID = &cardiologistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate echo"}
	}
	return &CardioEchoListResponse{Data: items}, nil
}

// ── 03 Stress Tests ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-stress-tests auth
func (s *Service) ListCardioStressTests(ctx context.Context) (*CardioStressTestListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, test_date, test_type, baseline_hr, peak_hr, baseline_bp, peak_bp, max_workload, duration_minutes, symptoms, ecg_changes, imaging_findings, test_result, conclusion, conducted_by, reviewed_by, status, created_at, updated_at FROM cardiology_stress_tests WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list stress tests"}
	}
	defer rows.Close()
	var items []CardioStressTest
	for rows.Next() {
		var i CardioStressTest
		var bhr, phr, dm sql.Null[int]
		var bbp, pbp, mw, symptoms, ecgChanges, imagingFindings, testResult, conclusion sql.Null[string]
		var conductedBy, reviewedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TestDate, &i.TestType, &bhr, &phr, &bbp, &pbp, &mw, &dm, &symptoms, &ecgChanges, &imagingFindings, &testResult, &conclusion, &conductedBy, &reviewedBy, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan stress test"}
		}
		if bhr.Valid {
			i.BaselineHR = &bhr.V
		}
		if phr.Valid {
			i.PeakHR = &phr.V
		}
		if bbp.Valid {
			i.BaselineBP = &bbp.V
		}
		if pbp.Valid {
			i.PeakBP = &pbp.V
		}
		if mw.Valid {
			i.MaxWorkload = &mw.V
		}
		if dm.Valid {
			i.DurationMinutes = &dm.V
		}
		if symptoms.Valid {
			i.Symptoms = &symptoms.V
		}
		if ecgChanges.Valid {
			i.ECGChanges = &ecgChanges.V
		}
		if imagingFindings.Valid {
			i.ImagingFindings = &imagingFindings.V
		}
		if testResult.Valid {
			i.TestResult = &testResult.V
		}
		if conclusion.Valid {
			i.Conclusion = &conclusion.V
		}
		if conductedBy.Valid {
			i.ConductedBy = &conductedBy.V
		}
		if reviewedBy.Valid {
			i.ReviewedBy = &reviewedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate stress tests"}
	}
	return &CardioStressTestListResponse{Data: items}, nil
}

// ── 04 Cath Lab ──────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-cath-lab auth
func (s *Service) ListCardioCathLab(ctx context.Context) (*CardioCathLabListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, scheduled_date, procedure_type, urgency, operator_id, assistant_id, anesthesia_plan, contrast_allergy, anticoagulation_status, renal_function, scheduled_by, status, created_at, updated_at FROM cardiology_cath_lab WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cath lab"}
	}
	defer rows.Close()
	var items []CardioCathLab
	for rows.Next() {
		var i CardioCathLab
		var operatorID, assistantID, scheduledBy sql.Null[uuid.UUID]
		var anesthesiaPlan, anticoagulationStatus sql.Null[string]
		var contrastAllergy sql.Null[bool]
		var renalFunction sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ScheduledDate, &i.ProcedureType, &i.Urgency, &operatorID, &assistantID, &anesthesiaPlan, &contrastAllergy, &anticoagulationStatus, &renalFunction, &scheduledBy, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cath lab"}
		}
		if operatorID.Valid {
			i.OperatorID = &operatorID.V
		}
		if assistantID.Valid {
			i.AssistantID = &assistantID.V
		}
		if anesthesiaPlan.Valid {
			i.AnesthesiaPlan = &anesthesiaPlan.V
		}
		if contrastAllergy.Valid {
			i.ContrastAllergy = &contrastAllergy.V
		}
		if anticoagulationStatus.Valid {
			i.AnticoagulationStatus = &anticoagulationStatus.V
		}
		if renalFunction.Valid {
			i.RenalFunction = &renalFunction.V
		}
		if scheduledBy.Valid {
			i.ScheduledBy = &scheduledBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cath lab"}
	}
	return &CardioCathLabListResponse{Data: items}, nil
}

// ── 05 Angiography ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-angiography auth
func (s *Service) ListCardioAngiography(ctx context.Context) (*CardioAngiographyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, procedure_date, access_site, contrast_volume, lm_stenosis, lad_stenosis, lcx_stenosis, rca_stenosis, graft_findings, complications, recommendation, operator_id, status, created_at, updated_at FROM cardiology_angiography WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list angiography"}
	}
	defer rows.Close()
	var items []CardioAngiography
	for rows.Next() {
		var i CardioAngiography
		var accessSite, graftFindings, complications, recommendation sql.Null[string]
		var cv, lm, lad, lcx, rca sql.Null[float64]
		var operatorID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ProcedureDate, &accessSite, &cv, &lm, &lad, &lcx, &rca, &graftFindings, &complications, &recommendation, &operatorID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan angiography"}
		}
		if accessSite.Valid {
			i.AccessSite = &accessSite.V
		}
		if cv.Valid {
			i.ContrastVolume = &cv.V
		}
		if lm.Valid {
			i.LMStenosis = &lm.V
		}
		if lad.Valid {
			i.LADStenosis = &lad.V
		}
		if lcx.Valid {
			i.LCXStenosis = &lcx.V
		}
		if rca.Valid {
			i.RCAStenosis = &rca.V
		}
		if graftFindings.Valid {
			i.GraftFindings = &graftFindings.V
		}
		if complications.Valid {
			i.Complications = &complications.V
		}
		if recommendation.Valid {
			i.Recommendation = &recommendation.V
		}
		if operatorID.Valid {
			i.OperatorID = &operatorID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate angiography"}
	}
	return &CardioAngiographyListResponse{Data: items}, nil
}

// ── 06 Pacemaker ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-pacemaker auth
func (s *Service) ListCardioPacemaker(ctx context.Context) (*CardioPacemakerListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, implant_date, device_type, device_model, serial_number, manufacturer, lead_configuration, lower_rate_limit, upper_rate_limit, mode, implanting_physician, last_interrogation, battery_status, notes, status, created_at, updated_at FROM cardiology_pacemaker WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pacemaker"}
	}
	defer rows.Close()
	var items []CardioPacemaker
	for rows.Next() {
		var i CardioPacemaker
		var deviceModel, serialNumber, manufacturer, leadConfiguration, mode, batteryStatus, notes sql.Null[string]
		var lrl, url sql.Null[int]
		var implantingPhysician sql.Null[uuid.UUID]
		var lastInterrogation sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ImplantDate, &i.DeviceType, &deviceModel, &serialNumber, &manufacturer, &leadConfiguration, &lrl, &url, &mode, &implantingPhysician, &lastInterrogation, &batteryStatus, &notes, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pacemaker"}
		}
		if deviceModel.Valid {
			i.DeviceModel = &deviceModel.V
		}
		if serialNumber.Valid {
			i.SerialNumber = &serialNumber.V
		}
		if manufacturer.Valid {
			i.Manufacturer = &manufacturer.V
		}
		if leadConfiguration.Valid {
			i.LeadConfiguration = &leadConfiguration.V
		}
		if lrl.Valid {
			i.LowerRateLimit = &lrl.V
		}
		if url.Valid {
			i.UpperRateLimit = &url.V
		}
		if mode.Valid {
			i.Mode = &mode.V
		}
		if implantingPhysician.Valid {
			i.ImplantingPhysician = &implantingPhysician.V
		}
		if lastInterrogation.Valid {
			i.LastInterrogation = &lastInterrogation.V
		}
		if batteryStatus.Valid {
			i.BatteryStatus = &batteryStatus.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pacemaker"}
	}
	return &CardioPacemakerListResponse{Data: items}, nil
}

// ── 07 Rehab ─────────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-rehab auth
func (s *Service) ListCardioRehab(ctx context.Context) (*CardioRehabListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, enrollment_date, program_phase, sessions_completed, total_sessions, exercise_capacity_baseline, exercise_capacity_current, weight_change, bp_control, diabetes_control, smoking_status, medications_adherence, psychosocial_notes, rehab_specialist, status, created_at, updated_at FROM cardiology_rehab WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list rehab"}
	}
	defer rows.Close()
	var items []CardioRehab
	for rows.Next() {
		var i CardioRehab
		var sc, ts sql.Null[int]
		var ecb, ecc, wc, ma sql.Null[float64]
		var bpControl, diabetesControl sql.Null[bool]
		var smokingStatus, psychosocialNotes sql.Null[string]
		var rehabSpecialist sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.EnrollmentDate, &i.ProgramPhase, &sc, &ts, &ecb, &ecc, &wc, &bpControl, &diabetesControl, &smokingStatus, &ma, &psychosocialNotes, &rehabSpecialist, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan rehab"}
		}
		if sc.Valid {
			i.SessionsCompleted = &sc.V
		}
		if ts.Valid {
			i.TotalSessions = &ts.V
		}
		if ecb.Valid {
			i.ExerciseCapacityBaseline = &ecb.V
		}
		if ecc.Valid {
			i.ExerciseCapacityCurrent = &ecc.V
		}
		if wc.Valid {
			i.WeightChange = &wc.V
		}
		if bpControl.Valid {
			i.BPControl = &bpControl.V
		}
		if diabetesControl.Valid {
			i.DiabetesControl = &diabetesControl.V
		}
		if smokingStatus.Valid {
			i.SmokingStatus = &smokingStatus.V
		}
		if ma.Valid {
			i.MedicationsAdherence = &ma.V
		}
		if psychosocialNotes.Valid {
			i.PsychosocialNotes = &psychosocialNotes.V
		}
		if rehabSpecialist.Valid {
			i.RehabSpecialist = &rehabSpecialist.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate rehab"}
	}
	return &CardioRehabListResponse{Data: items}, nil
}

// ── 08 Catheterization ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-catheterization auth
func (s *Service) ListCardioCatheterization(ctx context.Context) (*CardioCatheterizationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, procedure_date, indication, access_site, hemodynamics, oxygen_saturation_data, shunt_assessment, biopsy_performed, biopsy_findings, complications, operator_id, status, created_at, updated_at FROM cardiology_catheterization WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list catheterization"}
	}
	defer rows.Close()
	var items []CardioCatheterization
	for rows.Next() {
		var i CardioCatheterization
		var accessSite, hemodynamics, osd, shuntAssessment, biopsyFindings, complications sql.Null[string]
		var biopsyPerformed sql.Null[bool]
		var operatorID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ProcedureDate, &i.Indication, &accessSite, &hemodynamics, &osd, &shuntAssessment, &biopsyPerformed, &biopsyFindings, &complications, &operatorID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan catheterization"}
		}
		if accessSite.Valid {
			i.AccessSite = &accessSite.V
		}
		if hemodynamics.Valid {
			i.Hemodynamics = &hemodynamics.V
		}
		if osd.Valid {
			i.OxygenSaturationData = &osd.V
		}
		if shuntAssessment.Valid {
			i.ShuntAssessment = &shuntAssessment.V
		}
		if biopsyPerformed.Valid {
			i.BiopsyPerformed = &biopsyPerformed.V
		}
		if biopsyFindings.Valid {
			i.BiopsyFindings = &biopsyFindings.V
		}
		if complications.Valid {
			i.Complications = &complications.V
		}
		if operatorID.Valid {
			i.OperatorID = &operatorID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate catheterization"}
	}
	return &CardioCatheterizationListResponse{Data: items}, nil
}

// ── 09 Holter ────────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-holter auth
func (s *Service) ListCardioHolter(ctx context.Context) (*CardioHolterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, monitoring_date, duration_hours, total_beats, avg_hr, min_hr, max_hr, ventricular_episodes, supraventricular_episodes, pauses, st_changes, symptoms_correlation, technician_id, interpreting_physician, status, created_at, updated_at FROM cardiology_holter WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list holter"}
	}
	defer rows.Close()
	var items []CardioHolter
	for rows.Next() {
		var i CardioHolter
		var dh, ahr, mhr, mxhr, ve, se sql.Null[int]
		var tb sql.Null[int64]
		var pauses, stChanges, symptomsCorrelation sql.Null[string]
		var technicianID, interpretingPhysician sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.MonitoringDate, &dh, &tb, &ahr, &mhr, &mxhr, &ve, &se, &pauses, &stChanges, &symptomsCorrelation, &technicianID, &interpretingPhysician, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan holter"}
		}
		if dh.Valid {
			i.DurationHours = &dh.V
		}
		if tb.Valid {
			i.TotalBeats = &tb.V
		}
		if ahr.Valid {
			i.AvgHR = &ahr.V
		}
		if mhr.Valid {
			i.MinHR = &mhr.V
		}
		if mxhr.Valid {
			i.MaxHR = &mxhr.V
		}
		if ve.Valid {
			i.VentricularEpisodes = &ve.V
		}
		if se.Valid {
			i.SupraventricularEpisodes = &se.V
		}
		if pauses.Valid {
			i.Pauses = &pauses.V
		}
		if stChanges.Valid {
			i.STChanges = &stChanges.V
		}
		if symptomsCorrelation.Valid {
			i.SymptomsCorrelation = &symptomsCorrelation.V
		}
		if technicianID.Valid {
			i.TechnicianID = &technicianID.V
		}
		if interpretingPhysician.Valid {
			i.InterpretingPhysician = &interpretingPhysician.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate holter"}
	}
	return &CardioHolterListResponse{Data: items}, nil
}

// ── 10 Surgery ───────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-surgery auth
func (s *Service) ListCardioSurgery(ctx context.Context) (*CardioSurgeryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, surgery_date, surgery_type, surgeon_id, assistant_surgeon, anesthesia_type, bypass_time, cross_clamp_time, valve_replaced, valve_size, grafts_used, iabp_used, complications, icu_stay_hours, outcome, status, created_at, updated_at FROM cardiology_surgery WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list surgery"}
	}
	defer rows.Close()
	var items []CardioSurgery
	for rows.Next() {
		var i CardioSurgery
		var surgeonID, assistantSurgeon sql.Null[uuid.UUID]
		var anesthesiaType, valveReplaced, complications, outcome sql.Null[string]
		var bt, cct, gu, icu sql.Null[int]
		var vs sql.Null[float64]
		var iabp sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SurgeryDate, &i.SurgeryType, &surgeonID, &assistantSurgeon, &anesthesiaType, &bt, &cct, &valveReplaced, &vs, &gu, &iabp, &complications, &icu, &outcome, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan surgery"}
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		if assistantSurgeon.Valid {
			i.AssistantSurgeon = &assistantSurgeon.V
		}
		if anesthesiaType.Valid {
			i.AnesthesiaType = &anesthesiaType.V
		}
		if bt.Valid {
			i.BypassTime = &bt.V
		}
		if cct.Valid {
			i.CrossClampTime = &cct.V
		}
		if valveReplaced.Valid {
			i.ValveReplaced = &valveReplaced.V
		}
		if vs.Valid {
			i.ValveSize = &vs.V
		}
		if gu.Valid {
			i.GraftsUsed = &gu.V
		}
		if iabp.Valid {
			i.IABPUsed = &iabp.V
		}
		if complications.Valid {
			i.Complications = &complications.V
		}
		if icu.Valid {
			i.ICUStayHours = &icu.V
		}
		if outcome.Valid {
			i.Outcome = &outcome.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate surgery"}
	}
	return &CardioSurgeryListResponse{Data: items}, nil
}

// ── 11 Heart Failure ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-heart-failure auth
func (s *Service) ListCardioHeartFailure(ctx context.Context) (*CardioHeartFailureListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visit_date, nyha_class, weight, bp, hr, jvp, edema, lung_sounds, ef_current, bnp_level, creatinine, sodium, medication_changes, device_therapy, follow_up_plan, cardiologist_id, status, created_at, updated_at FROM cardiology_heart_failure WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list heart failure"}
	}
	defer rows.Close()
	var items []CardioHeartFailure
	for rows.Next() {
		var i CardioHeartFailure
		var nyha, bp, jvp, edema, lungSounds, medChanges, deviceTherapy, followUpPlan sql.Null[string]
		var weight, efc, bnp, creatinine, sodium sql.Null[float64]
		var hr sql.Null[int]
		var cardiologistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VisitDate, &nyha, &weight, &bp, &hr, &jvp, &edema, &lungSounds, &efc, &bnp, &creatinine, &sodium, &medChanges, &deviceTherapy, &followUpPlan, &cardiologistID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan heart failure"}
		}
		if nyha.Valid {
			i.NYHAClass = &nyha.V
		}
		if weight.Valid {
			i.Weight = &weight.V
		}
		if bp.Valid {
			i.BP = &bp.V
		}
		if hr.Valid {
			i.HR = &hr.V
		}
		if jvp.Valid {
			i.JVP = &jvp.V
		}
		if edema.Valid {
			i.Edema = &edema.V
		}
		if lungSounds.Valid {
			i.LungSounds = &lungSounds.V
		}
		if efc.Valid {
			i.EFCurrent = &efc.V
		}
		if bnp.Valid {
			i.BNPLevel = &bnp.V
		}
		if creatinine.Valid {
			i.Creatinine = &creatinine.V
		}
		if sodium.Valid {
			i.Sodium = &sodium.V
		}
		if medChanges.Valid {
			i.MedicationChanges = &medChanges.V
		}
		if deviceTherapy.Valid {
			i.DeviceTherapy = &deviceTherapy.V
		}
		if followUpPlan.Valid {
			i.FollowUpPlan = &followUpPlan.V
		}
		if cardiologistID.Valid {
			i.CardiologistID = &cardiologistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate heart failure"}
	}
	return &CardioHeartFailureListResponse{Data: items}, nil
}

// ── 12 Arrhythmia ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cardiology-arrhythmia auth
func (s *Service) ListCardioArrhythmia(ctx context.Context) (*CardioArrhythmiaListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visit_date, arrhythmia_type, frequency, duration, symptoms, triggers, ekg_findings, ablation_offered, ablation_performed, ablation_date, device_indicated, device_implanted, antiarrhythmic_drugs, anticoagulation, stroke_risk_score, cardiologist_id, status, created_at, updated_at FROM cardiology_arrhythmia WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list arrhythmia"}
	}
	defer rows.Close()
	var items []CardioArrhythmia
	for rows.Next() {
		var i CardioArrhythmia
		var frequency, duration, symptoms, triggers, ekgFindings, antiarrhythmicDrugs, anticoagulation sql.Null[string]
		var ablationOffered, ablationPerformed, deviceIndicated, deviceImplanted sql.Null[bool]
		var ablationDate sql.Null[time.Time]
		var strokeRiskScore sql.Null[float64]
		var cardiologistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VisitDate, &i.ArrhythmiaType, &frequency, &duration, &symptoms, &triggers, &ekgFindings, &ablationOffered, &ablationPerformed, &ablationDate, &deviceIndicated, &deviceImplanted, &antiarrhythmicDrugs, &anticoagulation, &strokeRiskScore, &cardiologistID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan arrhythmia"}
		}
		if frequency.Valid {
			i.Frequency = &frequency.V
		}
		if duration.Valid {
			i.Duration = &duration.V
		}
		if symptoms.Valid {
			i.Symptoms = &symptoms.V
		}
		if triggers.Valid {
			i.Triggers = &triggers.V
		}
		if ekgFindings.Valid {
			i.EKGFindings = &ekgFindings.V
		}
		if ablationOffered.Valid {
			i.AblationOffered = &ablationOffered.V
		}
		if ablationPerformed.Valid {
			i.AblationPerformed = &ablationPerformed.V
		}
		if ablationDate.Valid {
			i.AblationDate = &ablationDate.V
		}
		if deviceIndicated.Valid {
			i.DeviceIndicated = &deviceIndicated.V
		}
		if deviceImplanted.Valid {
			i.DeviceImplanted = &deviceImplanted.V
		}
		if antiarrhythmicDrugs.Valid {
			i.AntiarrhythmicDrugs = &antiarrhythmicDrugs.V
		}
		if anticoagulation.Valid {
			i.Anticoagulation = &anticoagulation.V
		}
		if strokeRiskScore.Valid {
			i.StrokeRiskScore = &strokeRiskScore.V
		}
		if cardiologistID.Valid {
			i.CardiologistID = &cardiologistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate arrhythmia"}
	}
	return &CardioArrhythmiaListResponse{Data: items}, nil
}
