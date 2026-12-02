package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Eye Exams ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-eye-exams auth
func (s *Service) ListOphthalEyeExams(ctx context.Context) (*OphthalEyeExamListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, exam_date, exam_type, chief_complaint, history_of_present_illness, past_ocular_history, family_history, medications, allergies, visual_acuity_right, visual_acuity_left, intraocular_pressure_right, intraocular_pressure_left, refraction_right, refraction_left, slit_lamp_exam, fundus_exam, diagnosis, plan, examined_by, notes, status, created_at, updated_at FROM ophthal_eye_exams WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list eye exams"}
	}
	defer rows.Close()
	var items []OphthalEyeExam
	for rows.Next() {
		var i OphthalEyeExam
		var cc, hopi, poh, fh, meds, allergies, varR, varL, refR, refL, sle, fe, dx, plan, notes sql.Null[string]
		var iopr, iopl sql.Null[float64]
		var examinedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ExamDate, &i.ExamType, &cc, &hopi, &poh, &fh, &meds, &allergies, &varR, &varL, &iopr, &iopl, &refR, &refL, &sle, &fe, &dx, &plan, &examinedBy, &notes, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan eye exam"}
		}
		if cc.Valid {
			i.ChiefComplaint = &cc.V
		}
		if hopi.Valid {
			i.HistoryOfPresentIllness = &hopi.V
		}
		if poh.Valid {
			i.PastOcularHistory = &poh.V
		}
		if fh.Valid {
			i.FamilyHistory = &fh.V
		}
		if meds.Valid {
			i.Medications = &meds.V
		}
		if allergies.Valid {
			i.Allergies = &allergies.V
		}
		if varR.Valid {
			i.VisualAcuityRight = &varR.V
		}
		if varL.Valid {
			i.VisualAcuityLeft = &varL.V
		}
		if iopr.Valid {
			i.IntraocularPressureRight = &iopr.V
		}
		if iopl.Valid {
			i.IntraocularPressureLeft = &iopl.V
		}
		if refR.Valid {
			i.RefractionRight = &refR.V
		}
		if refL.Valid {
			i.RefractionLeft = &refL.V
		}
		if sle.Valid {
			i.SlitLampExam = &sle.V
		}
		if fe.Valid {
			i.FundusExam = &fe.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if plan.Valid {
			i.Plan = &plan.V
		}
		if examinedBy.Valid {
			i.ExaminedBy = &examinedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate eye exams"}
	}
	return &OphthalEyeExamListResponse{Data: items}, nil
}

// ── 02 Visual Acuity ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-visual-acuity auth
func (s *Service) ListOphthalVisualAcuity(ctx context.Context) (*OphthalVisualAcuityListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, test_date, test_type, right_eye_snellen, left_eye_snellen, right_eye_logmar, left_eye_logmar, right_eye_decimal, left_eye_decimal, pinhole_right, pinhole_left, near_vision_right, near_vision_left, tested_by, notes, created_at, updated_at FROM ophthal_visual_acuity WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list visual acuity"}
	}
	defer rows.Close()
	var items []OphthalVisualAcuity
	for rows.Next() {
		var i OphthalVisualAcuity
		var res, les, pr, pl, nvr, nvl, notes sql.Null[string]
		var relm, lelm, red, led sql.Null[float64]
		var testedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TestDate, &i.TestType, &res, &les, &relm, &lelm, &red, &led, &pr, &pl, &nvr, &nvl, &testedBy, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan visual acuity"}
		}
		if res.Valid {
			i.RightEyeSnellen = &res.V
		}
		if les.Valid {
			i.LeftEyeSnellen = &les.V
		}
		if relm.Valid {
			i.RightEyeLogmar = &relm.V
		}
		if lelm.Valid {
			i.LeftEyeLogmar = &lelm.V
		}
		if red.Valid {
			i.RightEyeDecimal = &red.V
		}
		if led.Valid {
			i.LeftEyeDecimal = &led.V
		}
		if pr.Valid {
			i.PinholeRight = &pr.V
		}
		if pl.Valid {
			i.PinholeLeft = &pl.V
		}
		if nvr.Valid {
			i.NearVisionRight = &nvr.V
		}
		if nvl.Valid {
			i.NearVisionLeft = &nvl.V
		}
		if testedBy.Valid {
			i.TestedBy = &testedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate visual acuity"}
	}
	return &OphthalVisualAcuityListResponse{Data: items}, nil
}

// ── 03 IOP Monitoring ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-iop-monitoring auth
func (s *Service) ListOphthalIOPMonitoring(ctx context.Context) (*OphthalIOPMonitoringListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, measurement_date, right_iop, left_iop, method, time_of_day, medications, corneal_thickness_right, corneal_thickness_left, notes, recorded_by, created_at, updated_at FROM ophthal_iop_monitoring WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list IOP monitoring"}
	}
	defer rows.Close()
	var items []OphthalIOPMonitoring
	for rows.Next() {
		var i OphthalIOPMonitoring
		var riop, liop, ctr, ctl sql.Null[float64]
		var tod sql.Null[time.Time]
		var meds, notes sql.Null[string]
		var recordedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.MeasurementDate, &riop, &liop, &i.Method, &tod, &meds, &ctr, &ctl, &notes, &recordedBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan IOP monitoring"}
		}
		if riop.Valid {
			i.RightIOP = &riop.V
		}
		if liop.Valid {
			i.LeftIOP = &liop.V
		}
		if tod.Valid {
			i.TimeOfDay = &tod.V
		}
		if meds.Valid {
			i.Medications = &meds.V
		}
		if ctr.Valid {
			i.CornealThicknessRight = &ctr.V
		}
		if ctl.Valid {
			i.CornealThicknessLeft = &ctl.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if recordedBy.Valid {
			i.RecordedBy = &recordedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate IOP monitoring"}
	}
	return &OphthalIOPMonitoringListResponse{Data: items}, nil
}

// ── 04 Cataract Surgery ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-cataract-surgery auth
func (s *Service) ListOphthalCataractSurgery(ctx context.Context) (*OphthalCataractSurgeryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, surgery_date, eye, surgery_type, iol_type, iol_power, surgeon_id, anesthesia_type, complications, post_op_va_right, post_op_va_left, status, notes, created_at, updated_at FROM ophthal_cataract_surgeries WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cataract surgeries"}
	}
	defer rows.Close()
	var items []OphthalCataractSurgery
	for rows.Next() {
		var i OphthalCataractSurgery
		var iolType, anesthesiaType, complications, povaR, povaL, notes sql.Null[string]
		var iolPower sql.Null[float64]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SurgeryDate, &i.Eye, &i.SurgeryType, &iolType, &iolPower, &surgeonID, &anesthesiaType, &complications, &povaR, &povaL, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cataract surgery"}
		}
		if iolType.Valid {
			i.IOLType = &iolType.V
		}
		if iolPower.Valid {
			i.IOLPower = &iolPower.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		if anesthesiaType.Valid {
			i.AnesthesiaType = &anesthesiaType.V
		}
		if complications.Valid {
			i.Complications = &complications.V
		}
		if povaR.Valid {
			i.PostOpVARight = &povaR.V
		}
		if povaL.Valid {
			i.PostOpVALeft = &povaL.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cataract surgeries"}
	}
	return &OphthalCataractSurgeryListResponse{Data: items}, nil
}

// ── 05 Retinal Imaging ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-retinal-imaging auth
func (s *Service) ListOphthalRetinalImaging(ctx context.Context) (*OphthalRetinalImagingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, image_date, image_type, image_url, eye, findings, diagnosis, technician_id, radiologist_id, report, status, created_at, updated_at FROM ophthal_retinal_imaging WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list retinal imaging"}
	}
	defer rows.Close()
	var items []OphthalRetinalImaging
	for rows.Next() {
		var i OphthalRetinalImaging
		var findings, dx, report sql.Null[string]
		var technicianID, radiologistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ImageDate, &i.ImageType, &i.ImageURL, &i.Eye, &findings, &dx, &technicianID, &radiologistID, &report, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan retinal imaging"}
		}
		if findings.Valid {
			i.Findings = &findings.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if technicianID.Valid {
			i.TechnicianID = &technicianID.V
		}
		if radiologistID.Valid {
			i.RadiologistID = &radiologistID.V
		}
		if report.Valid {
			i.Report = &report.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate retinal imaging"}
	}
	return &OphthalRetinalImagingListResponse{Data: items}, nil
}

// ── 06 Optical Dispensing ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-optical-dispensing auth
func (s *Service) ListOphthalOpticalDispensing(ctx context.Context) (*OphthalOpticalDispensingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, dispense_date, prescription_id, frame_type, frame_brand, lens_type, lens_material, coating, right_sph, right_cyl, right_axis, right_add, left_sph, left_cyl, left_axis, left_add, pd, total_cost, dispensed_by, status, notes, created_at, updated_at FROM ophthal_optical_dispensing WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list optical dispensing"}
	}
	defer rows.Close()
	var items []OphthalOpticalDispensing
	for rows.Next() {
		var i OphthalOpticalDispensing
		var frameType, frameBrand, lensType, lensMaterial, coating, notes sql.Null[string]
		var prescriptionID, dispensedBy sql.Null[uuid.UUID]
		var rSph, rCyl, rAdd, lSph, lCyl, lAdd, pd, totalCost sql.Null[float64]
		var rAxis, lAxis sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.DispenseDate, &prescriptionID, &frameType, &frameBrand, &lensType, &lensMaterial, &coating, &rSph, &rCyl, &rAxis, &rAdd, &lSph, &lCyl, &lAxis, &lAdd, &pd, &totalCost, &dispensedBy, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan optical dispensing"}
		}
		if prescriptionID.Valid {
			i.PrescriptionID = &prescriptionID.V
		}
		if frameType.Valid {
			i.FrameType = &frameType.V
		}
		if frameBrand.Valid {
			i.FrameBrand = &frameBrand.V
		}
		if lensType.Valid {
			i.LensType = &lensType.V
		}
		if lensMaterial.Valid {
			i.LensMaterial = &lensMaterial.V
		}
		if coating.Valid {
			i.Coating = &coating.V
		}
		if rSph.Valid {
			i.RightSph = &rSph.V
		}
		if rCyl.Valid {
			i.RightCyl = &rCyl.V
		}
		if rAxis.Valid {
			i.RightAxis = &rAxis.V
		}
		if rAdd.Valid {
			i.RightAdd = &rAdd.V
		}
		if lSph.Valid {
			i.LeftSph = &lSph.V
		}
		if lCyl.Valid {
			i.LeftCyl = &lCyl.V
		}
		if lAxis.Valid {
			i.LeftAxis = &lAxis.V
		}
		if lAdd.Valid {
			i.LeftAdd = &lAdd.V
		}
		if pd.Valid {
			i.PD = &pd.V
		}
		if totalCost.Valid {
			i.TotalCost = &totalCost.V
		}
		if dispensedBy.Valid {
			i.DispensedBy = &dispensedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate optical dispensing"}
	}
	return &OphthalOpticalDispensingListResponse{Data: items}, nil
}

// ── 07 Contact Lens ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-contact-lens auth
func (s *Service) ListOphthalContactLens(ctx context.Context) (*OphthalContactLensListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, fitting_date, lens_type, lens_brand, lens_material, wearing_schedule, right_power, right_bc, right_dia, left_power, left_bc, left_dia, replacement_schedule, fit_assessment, over_refraction_right, over_refraction_left, fitted_by, status, notes, created_at, updated_at FROM ophthal_contact_lens WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list contact lens"}
	}
	defer rows.Close()
	var items []OphthalContactLens
	for rows.Next() {
		var i OphthalContactLens
		var lensBrand, lensMaterial, wearingSchedule, replacementSchedule, fitAssessment, orR, orL, notes sql.Null[string]
		var rPower, rBC, rDia, lPower, lBC, lDia sql.Null[float64]
		var fittedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.FittingDate, &i.LensType, &lensBrand, &lensMaterial, &wearingSchedule, &rPower, &rBC, &rDia, &lPower, &lBC, &lDia, &replacementSchedule, &fitAssessment, &orR, &orL, &fittedBy, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan contact lens"}
		}
		if lensBrand.Valid {
			i.LensBrand = &lensBrand.V
		}
		if lensMaterial.Valid {
			i.LensMaterial = &lensMaterial.V
		}
		if wearingSchedule.Valid {
			i.WearingSchedule = &wearingSchedule.V
		}
		if rPower.Valid {
			i.RightPower = &rPower.V
		}
		if rBC.Valid {
			i.RightBC = &rBC.V
		}
		if rDia.Valid {
			i.RightDia = &rDia.V
		}
		if lPower.Valid {
			i.LeftPower = &lPower.V
		}
		if lBC.Valid {
			i.LeftBC = &lBC.V
		}
		if lDia.Valid {
			i.LeftDia = &lDia.V
		}
		if replacementSchedule.Valid {
			i.ReplacementSchedule = &replacementSchedule.V
		}
		if fitAssessment.Valid {
			i.FitAssessment = &fitAssessment.V
		}
		if orR.Valid {
			i.OverRefractionRight = &orR.V
		}
		if orL.Valid {
			i.OverRefractionLeft = &orL.V
		}
		if fittedBy.Valid {
			i.FittedBy = &fittedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate contact lens"}
	}
	return &OphthalContactLensListResponse{Data: items}, nil
}

// ── 08 Glaucoma Monitoring ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-glaucoma auth
func (s *Service) ListOphthalGlaucomaMonitoring(ctx context.Context) (*OphthalGlaucomaMonitoringListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, diagnosis, stage, right_cup_disc_ratio, left_cup_disc_ratio, right_rnfl_thickness, left_rnfl_thickness, right_visual_field, left_visual_field, medications, target_iop, compliance, next_followup, assessed_by, notes, created_at, updated_at FROM ophthal_glaucoma_monitoring WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list glaucoma monitoring"}
	}
	defer rows.Close()
	var items []OphthalGlaucomaMonitoring
	for rows.Next() {
		var i OphthalGlaucomaMonitoring
		var dx, stage, rvf, lvf, compliance, notes sql.Null[string]
		var rcdr, lcdr, rrnt, lrnt, targetIOP sql.Null[float64]
		var meds []byte
		var nextFollowup sql.Null[time.Time]
		var assessedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &dx, &stage, &rcdr, &lcdr, &rrnt, &lrnt, &rvf, &lvf, &meds, &targetIOP, &compliance, &nextFollowup, &assessedBy, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan glaucoma monitoring"}
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if stage.Valid {
			i.Stage = &stage.V
		}
		if rcdr.Valid {
			i.RightCupDiscRatio = &rcdr.V
		}
		if lcdr.Valid {
			i.LeftCupDiscRatio = &lcdr.V
		}
		if rrnt.Valid {
			i.RightRNFLThickness = &rrnt.V
		}
		if lrnt.Valid {
			i.LeftRNFLThickness = &lrnt.V
		}
		if rvf.Valid {
			i.RightVisualField = &rvf.V
		}
		if lvf.Valid {
			i.LeftVisualField = &lvf.V
		}
		if len(meds) > 0 {
			i.Medications = meds
		}
		if targetIOP.Valid {
			i.TargetIOP = &targetIOP.V
		}
		if compliance.Valid {
			i.Compliance = &compliance.V
		}
		if nextFollowup.Valid {
			i.NextFollowup = &nextFollowup.V
		}
		if assessedBy.Valid {
			i.AssessedBy = &assessedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate glaucoma monitoring"}
	}
	return &OphthalGlaucomaMonitoringListResponse{Data: items}, nil
}

// ── 09 Pediatric Eye ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-pediatric-eye auth
func (s *Service) ListOphthalPediatricEye(ctx context.Context) (*OphthalPediatricEyeListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visit_date, age_at_visit, fixation, tracking, accommodation, stereopsis, color_vision, ocular_alignment, cycloplegic_refraction_right, cycloplegic_refraction_left, amblyopia_present, amblyopia_treatment, patch_hours, glasses_prescribed, follow_up, examined_by, notes, created_at, updated_at FROM ophthal_pediatric_eye WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pediatric eye"}
	}
	defer rows.Close()
	var items []OphthalPediatricEye
	for rows.Next() {
		var i OphthalPediatricEye
		var fixation, tracking, accommodation, stereopsis, colorVision, ocularAlignment, crr, crl, amblyopiaTreatment, notes sql.Null[string]
		var patchHours sql.Null[int]
		var followUp sql.Null[time.Time]
		var examinedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VisitDate, &i.AgeAtVisit, &fixation, &tracking, &accommodation, &stereopsis, &colorVision, &ocularAlignment, &crr, &crl, &i.AmblyopiaPresent, &amblyopiaTreatment, &patchHours, &i.GlassesPrescribed, &followUp, &examinedBy, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pediatric eye"}
		}
		if fixation.Valid {
			i.Fixation = &fixation.V
		}
		if tracking.Valid {
			i.Tracking = &tracking.V
		}
		if accommodation.Valid {
			i.Accommodation = &accommodation.V
		}
		if stereopsis.Valid {
			i.Stereopsis = &stereopsis.V
		}
		if colorVision.Valid {
			i.ColorVision = &colorVision.V
		}
		if ocularAlignment.Valid {
			i.OcularAlignment = &ocularAlignment.V
		}
		if crr.Valid {
			i.CycloplegicRefractionRight = &crr.V
		}
		if crl.Valid {
			i.CycloplegicRefractionLeft = &crl.V
		}
		if amblyopiaTreatment.Valid {
			i.AmblyopiaTreatment = &amblyopiaTreatment.V
		}
		if patchHours.Valid {
			i.PatchHours = &patchHours.V
		}
		if followUp.Valid {
			i.FollowUp = &followUp.V
		}
		if examinedBy.Valid {
			i.ExaminedBy = &examinedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pediatric eye"}
	}
	return &OphthalPediatricEyeListResponse{Data: items}, nil
}

// ── 10 Cornea Clinic ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-cornea-clinic auth
func (s *Service) ListOphthalCorneaClinic(ctx context.Context) (*OphthalCorneaClinicListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visit_date, chief_complaint, right_cornea, left_cornea, topography_right, topography_left, pachymetry_right, pachymetry_left, endothelial_count_right, endothelial_count_left, diagnosis, treatment_plan, surgical_plan, follow_up, examined_by, notes, created_at, updated_at FROM ophthal_cornea_clinic WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cornea clinic"}
	}
	defer rows.Close()
	var items []OphthalCorneaClinic
	for rows.Next() {
		var i OphthalCorneaClinic
		var cc, rc, lc, tr, tl, dx, tp, sp, notes sql.Null[string]
		var pr, pl, ecr, ecl sql.Null[float64]
		var followUp sql.Null[time.Time]
		var examinedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VisitDate, &cc, &rc, &lc, &tr, &tl, &pr, &pl, &ecr, &ecl, &dx, &tp, &sp, &followUp, &examinedBy, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cornea clinic"}
		}
		if cc.Valid {
			i.ChiefComplaint = &cc.V
		}
		if rc.Valid {
			i.RightCornea = &rc.V
		}
		if lc.Valid {
			i.LeftCornea = &lc.V
		}
		if tr.Valid {
			i.TopographyRight = &tr.V
		}
		if tl.Valid {
			i.TopographyLeft = &tl.V
		}
		if pr.Valid {
			i.PachymetryRight = &pr.V
		}
		if pl.Valid {
			i.PachymetryLeft = &pl.V
		}
		if ecr.Valid {
			i.EndothelialCountRight = &ecr.V
		}
		if ecl.Valid {
			i.EndothelialCountLeft = &ecl.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if tp.Valid {
			i.TreatmentPlan = &tp.V
		}
		if sp.Valid {
			i.SurgicalPlan = &sp.V
		}
		if followUp.Valid {
			i.FollowUp = &followUp.V
		}
		if examinedBy.Valid {
			i.ExaminedBy = &examinedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cornea clinic"}
	}
	return &OphthalCorneaClinicListResponse{Data: items}, nil
}

// ── 11 Low Vision ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-low-vision auth
func (s *Service) ListOphthalLowVision(ctx context.Context) (*OphthalLowVisionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, visual_acuity_right, visual_acuity_left, visual_field_right, visual_field_left, contrast_sensitivity, glare_disability, recommended_aids, training_provided, training_sessions, functional_goals, outcomes, assessed_by, status, notes, created_at, updated_at FROM ophthal_low_vision WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list low vision"}
	}
	defer rows.Close()
	var items []OphthalLowVision
	for rows.Next() {
		var i OphthalLowVision
		var varR, varL, vfr, vfl, cs, gd, fg, outcomes, notes sql.Null[string]
		var recommendedAids []byte
		var assessedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &varR, &varL, &vfr, &vfl, &cs, &gd, &recommendedAids, &i.TrainingProvided, &i.TrainingSessions, &fg, &outcomes, &assessedBy, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan low vision"}
		}
		if varR.Valid {
			i.VisualAcuityRight = &varR.V
		}
		if varL.Valid {
			i.VisualAcuityLeft = &varL.V
		}
		if vfr.Valid {
			i.VisualFieldRight = &vfr.V
		}
		if vfl.Valid {
			i.VisualFieldLeft = &vfl.V
		}
		if cs.Valid {
			i.ContrastSensitivity = &cs.V
		}
		if gd.Valid {
			i.GlareDisability = &gd.V
		}
		if len(recommendedAids) > 0 {
			i.RecommendedAids = recommendedAids
		}
		if fg.Valid {
			i.FunctionalGoals = &fg.V
		}
		if outcomes.Valid {
			i.Outcomes = &outcomes.V
		}
		if assessedBy.Valid {
			i.AssessedBy = &assessedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate low vision"}
	}
	return &OphthalLowVisionListResponse{Data: items}, nil
}

// ── 12 Oculoplasty ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ophthalmology-oculoplasty auth
func (s *Service) ListOphthalOculoplasty(ctx context.Context) (*OphthalOculoplastyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, procedure_date, procedure_type, eye, surgeon_id, anesthesia_type, pre_op_diagnosis, post_op_diagnosis, complications, post_op_instructions, follow_up, status, notes, created_at, updated_at FROM ophthal_oculoplasty WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list oculoplasty"}
	}
	defer rows.Close()
	var items []OphthalOculoplasty
	for rows.Next() {
		var i OphthalOculoplasty
		var procedureDate, followUp sql.Null[time.Time]
		var surgeonID sql.Null[uuid.UUID]
		var anesthesiaType, preOpDx, postOpDx, complications, postOpInstructions, notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &procedureDate, &i.ProcedureType, &i.Eye, &surgeonID, &anesthesiaType, &preOpDx, &postOpDx, &complications, &postOpInstructions, &followUp, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan oculoplasty"}
		}
		if procedureDate.Valid {
			i.ProcedureDate = &procedureDate.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		if anesthesiaType.Valid {
			i.AnesthesiaType = &anesthesiaType.V
		}
		if preOpDx.Valid {
			i.PreOpDiagnosis = &preOpDx.V
		}
		if postOpDx.Valid {
			i.PostOpDiagnosis = &postOpDx.V
		}
		if complications.Valid {
			i.Complications = &complications.V
		}
		if postOpInstructions.Valid {
			i.PostOpInstructions = &postOpInstructions.V
		}
		if followUp.Valid {
			i.FollowUp = &followUp.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate oculoplasty"}
	}
	return &OphthalOculoplastyListResponse{Data: items}, nil
}
