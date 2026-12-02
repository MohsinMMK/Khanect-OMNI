package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Radiology Scheduling ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-radiology-scheduling auth
func (s *Service) ListDiagnosticsRadScheduling(ctx context.Context) (*DiagnosticsRadSchedulingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, order_date, scheduled_date, modality, body_part, procedure_code, contrast_required, contrast_type, allergies_checked, referring_physician_id, radiologist_id, technician_id, priority, indications, clinical_history, status, created_at, updated_at FROM diagnostics_radiology_scheduling WHERE tenant_id = $1 ORDER BY order_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list radiology scheduling"}
	}
	defer rows.Close()
	var items []DiagnosticsRadScheduling
	for rows.Next() {
		var i DiagnosticsRadScheduling
		var sd sql.Null[time.Time]
		var pc, ct, prio, ind, ch sql.Null[string]
		var cr, ac sql.Null[bool]
		var rpid, rid, tid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.OrderDate, &sd, &i.Modality, &i.BodyPart, &pc, &cr, &ct, &ac, &rpid, &rid, &tid, &prio, &ind, &ch, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan radiology scheduling"}
		}
		if sd.Valid {
			i.ScheduledDate = &sd.V
		}
		if pc.Valid {
			i.ProcedureCode = &pc.V
		}
		if cr.Valid {
			i.ContrastRequired = &cr.V
		}
		if ct.Valid {
			i.ContrastType = &ct.V
		}
		if ac.Valid {
			i.AllergiesChecked = &ac.V
		}
		if rpid.Valid {
			i.ReferringPhysicianID = &rpid.V
		}
		if rid.Valid {
			i.RadiologistID = &rid.V
		}
		if tid.Valid {
			i.TechnicianID = &tid.V
		}
		if prio.Valid {
			i.Priority = &prio.V
		}
		if ind.Valid {
			i.Indications = &ind.V
		}
		if ch.Valid {
			i.ClinicalHistory = &ch.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate radiology scheduling"}
	}
	return &DiagnosticsRadSchedulingListResponse{Data: items}, nil
}

// ── 02 CT Workflow ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-ct-workflow auth
func (s *Service) ListDiagnosticsCTWorkflow(ctx context.Context) (*DiagnosticsCTWorkflowListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, study_date, scan_type, body_region, protocol, slices, contrast_used, contrast_phase, radiation_dose_msv, images_acquired, reconstructed_images, pacs_study_uid, radiologist_id, status, created_at, updated_at FROM diagnostics_ct_workflow WHERE tenant_id = $1 ORDER BY study_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list CT workflow"}
	}
	defer rows.Close()
	var items []DiagnosticsCTWorkflow
	for rows.Next() {
		var i DiagnosticsCTWorkflow
		var prot, cp, psuid sql.Null[string]
		var sl, ia, ri sql.Null[int]
		var cu sql.Null[bool]
		var rdm sql.Null[float64]
		var rid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.StudyDate, &i.ScanType, &i.BodyRegion, &prot, &sl, &cu, &cp, &rdm, &ia, &ri, &psuid, &rid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan CT workflow"}
		}
		if prot.Valid {
			i.Protocol = &prot.V
		}
		if sl.Valid {
			i.Slices = &sl.V
		}
		if cu.Valid {
			i.ContrastUsed = &cu.V
		}
		if cp.Valid {
			i.ContrastPhase = &cp.V
		}
		if rdm.Valid {
			i.RadiationDoseMSv = &rdm.V
		}
		if ia.Valid {
			i.ImagesAcquired = &ia.V
		}
		if ri.Valid {
			i.ReconstructedImages = &ri.V
		}
		if psuid.Valid {
			i.PACSStudyUID = &psuid.V
		}
		if rid.Valid {
			i.RadiologistID = &rid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate CT workflow"}
	}
	return &DiagnosticsCTWorkflowListResponse{Data: items}, nil
}

// ── 03 MRI Workflow ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-mri-workflow auth
func (s *Service) ListDiagnosticsMRIWorkflow(ctx context.Context) (*DiagnosticsMRIWorkflowListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, study_date, scan_type, body_region, field_strength, sequences, contrast_used, contrast_agent, scan_duration_minutes, images_acquired, pacs_study_uid, radiologist_id, status, created_at, updated_at FROM diagnostics_mri_workflow WHERE tenant_id = $1 ORDER BY study_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list MRI workflow"}
	}
	defer rows.Close()
	var items []DiagnosticsMRIWorkflow
	for rows.Next() {
		var i DiagnosticsMRIWorkflow
		var fs, ca, psuid sql.Null[string]
		var sdm, ia sql.Null[int]
		var cu sql.Null[bool]
		var rid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.StudyDate, &i.ScanType, &i.BodyRegion, &fs, &i.Sequences, &cu, &ca, &sdm, &ia, &psuid, &rid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan MRI workflow"}
		}
		if fs.Valid {
			i.FieldStrength = &fs.V
		}
		if cu.Valid {
			i.ContrastUsed = &cu.V
		}
		if ca.Valid {
			i.ContrastAgent = &ca.V
		}
		if sdm.Valid {
			i.ScanDurationMinutes = &sdm.V
		}
		if ia.Valid {
			i.ImagesAcquired = &ia.V
		}
		if psuid.Valid {
			i.PACSStudyUID = &psuid.V
		}
		if rid.Valid {
			i.RadiologistID = &rid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate MRI workflow"}
	}
	return &DiagnosticsMRIWorkflowListResponse{Data: items}, nil
}

// ── 04 Ultrasound Workflow ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-ultrasound-workflow auth
func (s *Service) ListDiagnosticsUltrasoundWorkflow(ctx context.Context) (*DiagnosticsUltrasoundWorkflowListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, study_date, scan_type, body_region, probe_frequency, cine_loops, images_acquired, measurements, doppler_findings, elastography, pacs_study_uid, sonographer_id, radiologist_id, status, created_at, updated_at FROM diagnostics_ultrasound_workflow WHERE tenant_id = $1 ORDER BY study_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ultrasound workflow"}
	}
	defer rows.Close()
	var items []DiagnosticsUltrasoundWorkflow
	for rows.Next() {
		var i DiagnosticsUltrasoundWorkflow
		var pf, df, psuid sql.Null[string]
		var cl, ia sql.Null[int]
		var el sql.Null[bool]
		var sid, rid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.StudyDate, &i.ScanType, &i.BodyRegion, &pf, &cl, &ia, &i.Measurements, &df, &el, &psuid, &sid, &rid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ultrasound workflow"}
		}
		if pf.Valid {
			i.ProbeFrequency = &pf.V
		}
		if cl.Valid {
			i.CineLoops = &cl.V
		}
		if ia.Valid {
			i.ImagesAcquired = &ia.V
		}
		if df.Valid {
			i.DopplerFindings = &df.V
		}
		if el.Valid {
			i.Elastography = &el.V
		}
		if psuid.Valid {
			i.PACSStudyUID = &psuid.V
		}
		if sid.Valid {
			i.SonographerID = &sid.V
		}
		if rid.Valid {
			i.RadiologistID = &rid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ultrasound workflow"}
	}
	return &DiagnosticsUltrasoundWorkflowListResponse{Data: items}, nil
}

// ── 05 DICOM Viewer ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-dicom-viewer auth
func (s *Service) ListDiagnosticsDICOMViewer(ctx context.Context) (*DiagnosticsDICOMViewerListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, series_number, instance_number, sop_instance_uid, modality, body_part, image_width, image_height, file_path, file_size_bytes, transfer_syntax, window_center, window_width, slice_thickness, pixel_spacing_x, pixel_spacing_y, status, created_at, updated_at FROM diagnostics_dicom_viewer WHERE tenant_id = $1 ORDER BY series_number, instance_number ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list DICOM viewer"}
	}
	defer rows.Close()
	var items []DiagnosticsDICOMViewer
	for rows.Next() {
		var i DiagnosticsDICOMViewer
		var sn, inum, iw, ih, fsb sql.Null[int]
		var suid, mod, bp, fp, ts sql.Null[string]
		var wc, ww, st, psx, psy sql.Null[float64]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.StudyID, &sn, &inum, &suid, &mod, &bp, &iw, &ih, &fp, &fsb, &ts, &wc, &ww, &st, &psx, &psy, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan DICOM viewer"}
		}
		if sn.Valid {
			i.SeriesNumber = &sn.V
		}
		if inum.Valid {
			i.InstanceNumber = &inum.V
		}
		if suid.Valid {
			i.SOPInstanceUID = &suid.V
		}
		if mod.Valid {
			i.Modality = &mod.V
		}
		if bp.Valid {
			i.BodyPart = &bp.V
		}
		if iw.Valid {
			i.ImageWidth = &iw.V
		}
		if ih.Valid {
			i.ImageHeight = &ih.V
		}
		if fp.Valid {
			i.FilePath = &fp.V
		}
		if fsb.Valid {
			i.FileSizeBytes = &fsb.V
		}
		if ts.Valid {
			i.TransferSyntax = &ts.V
		}
		if wc.Valid {
			i.WindowCenter = &wc.V
		}
		if ww.Valid {
			i.WindowWidth = &ww.V
		}
		if st.Valid {
			i.SliceThickness = &st.V
		}
		if psx.Valid {
			i.PixelSpacingX = &psx.V
		}
		if psy.Valid {
			i.PixelSpacingY = &psy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate DICOM viewer"}
	}
	return &DiagnosticsDICOMViewerListResponse{Data: items}, nil
}

// ── 06 Radiologist Worklist ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-radiologist-worklist auth
func (s *Service) ListDiagnosticsRadiologistWorklist(ctx context.Context) (*DiagnosticsRadiologistWorklistListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, patient_id, modality, body_part, priority, received_at, assigned_to, started_at, completed_at, report_text, impression, critical_findings, notification_sent, peer_review_required, peer_reviewed_by, turnaround_time_minutes, status, created_at, updated_at FROM diagnostics_radiologist_worklist WHERE tenant_id = $1 ORDER BY received_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list radiologist worklist"}
	}
	defer rows.Close()
	var items []DiagnosticsRadiologistWorklist
	for rows.Next() {
		var i DiagnosticsRadiologistWorklist
		var prio, rt, imp sql.Null[string]
		var ato sql.Null[uuid.UUID]
		var sta, ca sql.Null[time.Time]
		var cf, ns, prr sql.Null[bool]
		var prb sql.Null[uuid.UUID]
		var ttm sql.Null[int]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.StudyID, &i.PatientID, &i.Modality, &i.BodyPart, &prio, &i.ReceivedAt, &ato, &sta, &ca, &rt, &imp, &cf, &ns, &prr, &prb, &ttm, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan radiologist worklist"}
		}
		if prio.Valid {
			i.Priority = &prio.V
		}
		if ato.Valid {
			i.AssignedTo = &ato.V
		}
		if sta.Valid {
			i.StartedAt = &sta.V
		}
		if ca.Valid {
			i.CompletedAt = &ca.V
		}
		if rt.Valid {
			i.ReportText = &rt.V
		}
		if imp.Valid {
			i.Impression = &imp.V
		}
		if cf.Valid {
			i.CriticalFindings = &cf.V
		}
		if ns.Valid {
			i.NotificationSent = &ns.V
		}
		if prr.Valid {
			i.PeerReviewRequired = &prr.V
		}
		if prb.Valid {
			i.PeerReviewedBy = &prb.V
		}
		if ttm.Valid {
			i.TurnaroundTimeMinutes = &ttm.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate radiologist worklist"}
	}
	return &DiagnosticsRadiologistWorklistListResponse{Data: items}, nil
}

// ── 07 TAT Monitoring ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-tat-monitoring auth
func (s *Service) ListDiagnosticsTATMonitoring(ctx context.Context) (*DiagnosticsTATMonitoringListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, modality, ordered_at, scheduled_at, acquired_at, reported_at, verified_at, order_to_schedule_minutes, schedule_to_acquisition_minutes, acquisition_to_report_minutes, report_to_verification_minutes, total_turnaround_minutes, target_met, delay_reason, status, created_at, updated_at FROM diagnostics_tat_monitoring WHERE tenant_id = $1 ORDER BY ordered_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list TAT monitoring"}
	}
	defer rows.Close()
	var items []DiagnosticsTATMonitoring
	for rows.Next() {
		var i DiagnosticsTATMonitoring
		var sa, aa, ra, va sql.Null[time.Time]
		var osm, sam, arm, rvm, ttm sql.Null[int]
		var tm sql.Null[bool]
		var dr sql.Null[string]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.StudyID, &i.Modality, &i.OrderedAt, &sa, &aa, &ra, &va, &osm, &sam, &arm, &rvm, &ttm, &tm, &dr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan TAT monitoring"}
		}
		if sa.Valid {
			i.ScheduledAt = &sa.V
		}
		if aa.Valid {
			i.AcquiredAt = &aa.V
		}
		if ra.Valid {
			i.ReportedAt = &ra.V
		}
		if va.Valid {
			i.VerifiedAt = &va.V
		}
		if osm.Valid {
			i.OrderToScheduleMinutes = &osm.V
		}
		if sam.Valid {
			i.ScheduleToAcquisitionMinutes = &sam.V
		}
		if arm.Valid {
			i.AcquisitionToReportMinutes = &arm.V
		}
		if rvm.Valid {
			i.ReportToVerificationMinutes = &rvm.V
		}
		if ttm.Valid {
			i.TotalTurnaroundMinutes = &ttm.V
		}
		if tm.Valid {
			i.TargetMet = &tm.V
		}
		if dr.Valid {
			i.DelayReason = &dr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate TAT monitoring"}
	}
	return &DiagnosticsTATMonitoringListResponse{Data: items}, nil
}

// ── 08 Imaging Analytics ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-imaging-analytics auth
func (s *Service) ListDiagnosticsImagingAnalytics(ctx context.Context) (*DiagnosticsImagingAnalyticsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, period, modality, total_studies, total_contrast_studies, avg_turnaround_minutes, studies_within_target, studies_exceeding_target, critical_findings_count, peer_review_compliance_percent, radiation_dose_avg_msv, contrast_reaction_count, equipment_utilization_percent, radiologist_productivity, status, created_at, updated_at FROM diagnostics_imaging_analytics WHERE tenant_id = $1 ORDER BY period DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list imaging analytics"}
	}
	defer rows.Close()
	var items []DiagnosticsImagingAnalytics
	for rows.Next() {
		var i DiagnosticsImagingAnalytics
		var ts, tcs, swt, set, cfc, crc sql.Null[int]
		var atm, prcp, rdam, eup sql.Null[float64]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.Period, &i.Modality, &ts, &tcs, &atm, &swt, &set, &cfc, &prcp, &rdam, &crc, &eup, &i.RadiologistProductivity, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan imaging analytics"}
		}
		if ts.Valid {
			i.TotalStudies = &ts.V
		}
		if tcs.Valid {
			i.TotalContrastStudies = &tcs.V
		}
		if atm.Valid {
			i.AvgTurnaroundMinutes = &atm.V
		}
		if swt.Valid {
			i.StudiesWithinTarget = &swt.V
		}
		if set.Valid {
			i.StudiesExceedingTarget = &set.V
		}
		if cfc.Valid {
			i.CriticalFindingsCount = &cfc.V
		}
		if prcp.Valid {
			i.PeerReviewCompliancePercent = &prcp.V
		}
		if rdam.Valid {
			i.RadiationDoseAvgMSv = &rdam.V
		}
		if crc.Valid {
			i.ContrastReactionCount = &crc.V
		}
		if eup.Valid {
			i.EquipmentUtilizationPercent = &eup.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate imaging analytics"}
	}
	return &DiagnosticsImagingAnalyticsListResponse{Data: items}, nil
}

// ── 09 Nuclear Medicine ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-nuclear-medicine auth
func (s *Service) ListDiagnosticsNuclearMedicine(ctx context.Context) (*DiagnosticsNuclearMedicineListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, study_date, scan_type, radiopharmaceutical, administered_activity_mci, injection_time, uptake_period_minutes, camera_type, collimator, images_acquired, pacs_study_uid, technologist_id, radiologist_id, status, created_at, updated_at FROM diagnostics_nuclear_medicine WHERE tenant_id = $1 ORDER BY study_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list nuclear medicine"}
	}
	defer rows.Close()
	var items []DiagnosticsNuclearMedicine
	for rows.Next() {
		var i DiagnosticsNuclearMedicine
		var aam sql.Null[float64]
		var it sql.Null[time.Time]
		var upm, ia sql.Null[int]
		var ct, col, psuid sql.Null[string]
		var tid, rid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.StudyDate, &i.ScanType, &i.Radiopharmaceutical, &aam, &it, &upm, &ct, &col, &ia, &psuid, &tid, &rid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan nuclear medicine"}
		}
		if aam.Valid {
			i.AdministeredActivityMCI = &aam.V
		}
		if it.Valid {
			i.InjectionTime = &it.V
		}
		if upm.Valid {
			i.UptakePeriodMinutes = &upm.V
		}
		if ct.Valid {
			i.CameraType = &ct.V
		}
		if col.Valid {
			i.Collimator = &col.V
		}
		if ia.Valid {
			i.ImagesAcquired = &ia.V
		}
		if psuid.Valid {
			i.PACSStudyUID = &psuid.V
		}
		if tid.Valid {
			i.TechnologistID = &tid.V
		}
		if rid.Valid {
			i.RadiologistID = &rid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate nuclear medicine"}
	}
	return &DiagnosticsNuclearMedicineListResponse{Data: items}, nil
}

// ── 10 Mammography ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-mammography auth
func (s *Service) ListDiagnosticsMammography(ctx context.Context) (*DiagnosticsMammographyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, study_date, view_type, breast_density, compression_force, radiation_dose_mgy, findings, bi_rads_category, recall_recommended, comparison_prior, pacs_study_uid, radiologist_id, status, created_at, updated_at FROM diagnostics_mammography WHERE tenant_id = $1 ORDER BY study_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mammography"}
	}
	defer rows.Close()
	var items []DiagnosticsMammography
	for rows.Next() {
		var i DiagnosticsMammography
		var bd, f, brc, psuid sql.Null[string]
		var cf, rdm sql.Null[float64]
		var rr sql.Null[bool]
		var cp sql.Null[time.Time]
		var rid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.StudyDate, &i.ViewType, &bd, &cf, &rdm, &f, &brc, &rr, &cp, &psuid, &rid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mammography"}
		}
		if bd.Valid {
			i.BreastDensity = &bd.V
		}
		if cf.Valid {
			i.CompressionForce = &cf.V
		}
		if rdm.Valid {
			i.RadiationDoseMGy = &rdm.V
		}
		if f.Valid {
			i.Findings = &f.V
		}
		if brc.Valid {
			i.BIRADSCategory = &brc.V
		}
		if rr.Valid {
			i.RecallRecommended = &rr.V
		}
		if cp.Valid {
			i.ComparisonPrior = &cp.V
		}
		if psuid.Valid {
			i.PACSStudyUID = &psuid.V
		}
		if rid.Valid {
			i.RadiologistID = &rid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mammography"}
	}
	return &DiagnosticsMammographyListResponse{Data: items}, nil
}

// ── 11 Interventional Radiology ──────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-interventional-radiology auth
func (s *Service) ListDiagnosticsInterventionalRadiology(ctx context.Context) (*DiagnosticsInterventionalRadiologyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, procedure_date, procedure_type, indication, anesthesia_type, access_site, devices_used, contrast_volume_ml, fluoroscopy_time_minutes, radiation_dose_mgy, complications, outcome, interventional_radiologist_id, assistant_id, status, created_at, updated_at FROM diagnostics_interventional_radiology WHERE tenant_id = $1 ORDER BY procedure_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list interventional radiology"}
	}
	defer rows.Close()
	var items []DiagnosticsInterventionalRadiology
	for rows.Next() {
		var i DiagnosticsInterventionalRadiology
		var ind, at, as, comp, out sql.Null[string]
		var cvm sql.Null[int]
		var ftm, rdm sql.Null[float64]
		var irid, aid sql.Null[uuid.UUID]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PatientID, &i.ProcedureDate, &i.ProcedureType, &ind, &at, &as, &i.DevicesUsed, &cvm, &ftm, &rdm, &comp, &out, &irid, &aid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan interventional radiology"}
		}
		if ind.Valid {
			i.Indication = &ind.V
		}
		if at.Valid {
			i.AnesthesiaType = &at.V
		}
		if as.Valid {
			i.AccessSite = &as.V
		}
		if cvm.Valid {
			i.ContrastVolumeML = &cvm.V
		}
		if ftm.Valid {
			i.FluoroscopyTimeMinutes = &ftm.V
		}
		if rdm.Valid {
			i.RadiationDoseMGy = &rdm.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		if out.Valid {
			i.Outcome = &out.V
		}
		if irid.Valid {
			i.InterventionalRadiologistID = &irid.V
		}
		if aid.Valid {
			i.AssistantID = &aid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate interventional radiology"}
	}
	return &DiagnosticsInterventionalRadiologyListResponse{Data: items}, nil
}

// ── 12 PACS Integration ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/diagnostics-pacs-integration auth
func (s *Service) ListDiagnosticsPACSIntegration(ctx context.Context) (*DiagnosticsPACSIntegrationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, pacs_server_url, server_name, ae_title, port, modality_supported, storage_capacity_gb, used_storage_gb, last_sync_at, sync_status, error_log, status, created_at, updated_at FROM diagnostics_pacs_integration WHERE tenant_id = $1 ORDER BY server_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list PACS integration"}
	}
	defer rows.Close()
	var items []DiagnosticsPACSIntegration
	for rows.Next() {
		var i DiagnosticsPACSIntegration
		var sn, at, ss, el sql.Null[string]
		var p, scg, usg sql.Null[int]
		var lsa sql.Null[time.Time]
		if err := rows.Scan(
			&i.ID, &i.TenantID, &i.PACSServerURL, &sn, &at, &p, &i.ModalitySupported, &scg, &usg, &lsa, &ss, &el, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan PACS integration"}
		}
		if sn.Valid {
			i.ServerName = &sn.V
		}
		if at.Valid {
			i.AETitle = &at.V
		}
		if p.Valid {
			i.Port = &p.V
		}
		if scg.Valid {
			i.StorageCapacityGB = &scg.V
		}
		if usg.Valid {
			i.UsedStorageGB = &usg.V
		}
		if lsa.Valid {
			i.LastSyncAt = &lsa.V
		}
		if ss.Valid {
			i.SyncStatus = &ss.V
		}
		if el.Valid {
			i.ErrorLog = &el.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate PACS integration"}
	}
	return &DiagnosticsPACSIntegrationListResponse{Data: items}, nil
}
