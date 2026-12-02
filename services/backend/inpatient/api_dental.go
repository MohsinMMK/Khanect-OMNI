package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Dental Charting ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-charting auth
func (s *Service) ListDentalCharting(ctx context.Context) (*DentalChartingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, tooth_number, surface, condition, notes, charted_by, charted_at, created_at, updated_at FROM dental_charting WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dental charting"}
	}
	defer rows.Close()
	var items []DentalCharting
	for rows.Next() {
		var i DentalCharting
		var surface, notes sql.Null[string]
		var chartedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ToothNumber, &surface, &i.Condition, &notes, &chartedBy, &i.ChartedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dental charting"}
		}
		if surface.Valid {
			i.Surface = &surface.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if chartedBy.Valid {
			i.ChartedBy = &chartedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dental charting"}
	}
	return &DentalChartingListResponse{Data: items}, nil
}

// ── 02 Dental Treatment Plans ────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-treatment-plans auth
func (s *Service) ListDentalTreatmentPlans(ctx context.Context) (*DentalTreatmentPlanListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, plan_name, diagnosis, proposed_treatments, estimated_cost, status, approved_by, approved_at, created_at, updated_at FROM dental_treatment_plans WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dental treatment plans"}
	}
	defer rows.Close()
	var items []DentalTreatmentPlan
	for rows.Next() {
		var i DentalTreatmentPlan
		var approvedBy sql.Null[uuid.UUID]
		var approvedAt sql.Null[time.Time]
		var proposedTreatments []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.PlanName, &i.Diagnosis, &proposedTreatments, &i.EstimatedCost, &i.Status, &approvedBy, &approvedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dental treatment plan"}
		}
		if len(proposedTreatments) > 0 {
			i.ProposedTreatments = proposedTreatments
		}
		if approvedBy.Valid {
			i.ApprovedBy = &approvedBy.V
		}
		if approvedAt.Valid {
			i.ApprovedAt = &approvedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dental treatment plans"}
	}
	return &DentalTreatmentPlanListResponse{Data: items}, nil
}

// ── 03 Dental Orthodontic Tracking ───────────────────────────────────

//encore:api method=GET path=/inpatient/dental-orthodontic-tracking auth
func (s *Service) ListDentalOrthodonticTracking(ctx context.Context) (*DentalOrthodonticTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, treatment_type, start_date, estimated_end_date, actual_end_date, progress_notes, adjustment_count, status, created_at, updated_at FROM dental_orthodontic_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list orthodontic tracking"}
	}
	defer rows.Close()
	var items []DentalOrthodonticTracking
	for rows.Next() {
		var i DentalOrthodonticTracking
		var estimatedEndDate, actualEndDate sql.Null[time.Time]
		var progressNotes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TreatmentType, &i.StartDate, &estimatedEndDate, &actualEndDate, &progressNotes, &i.AdjustmentCount, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan orthodontic tracking"}
		}
		if estimatedEndDate.Valid {
			i.EstimatedEndDate = &estimatedEndDate.V
		}
		if actualEndDate.Valid {
			i.ActualEndDate = &actualEndDate.V
		}
		if progressNotes.Valid {
			i.ProgressNotes = &progressNotes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate orthodontic tracking"}
	}
	return &DentalOrthodonticTrackingListResponse{Data: items}, nil
}

// ── 04 Dental Oral Surgery ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-oral-surgery auth
func (s *Service) ListDentalOralSurgery(ctx context.Context) (*DentalOralSurgeryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, procedure_type, tooth_number, surgeon_id, surgery_date, anesthesia_type, complications, post_op_instructions, follow_up_required, status, created_at, updated_at FROM dental_oral_surgery WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list oral surgery"}
	}
	defer rows.Close()
	var items []DentalOralSurgery
	for rows.Next() {
		var i DentalOralSurgery
		var toothNumber sql.Null[int]
		var surgeonID sql.Null[uuid.UUID]
		var anesthesiaType, complications, postOpInstructions sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ProcedureType, &toothNumber, &surgeonID, &i.SurgeryDate, &anesthesiaType, &complications, &postOpInstructions, &i.FollowUpRequired, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan oral surgery"}
		}
		if toothNumber.Valid {
			i.ToothNumber = &toothNumber.V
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
		if postOpInstructions.Valid {
			i.PostOpInstructions = &postOpInstructions.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate oral surgery"}
	}
	return &DentalOralSurgeryListResponse{Data: items}, nil
}

// ── 05 Dental Endodontics ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-endodontics auth
func (s *Service) ListDentalEndodontics(ctx context.Context) (*DentalEndodonticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, tooth_number, procedure_type, canals_treated, filling_material, dentist_id, procedure_date, outcome, notes, created_at, updated_at FROM dental_endodontics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list endodontics"}
	}
	defer rows.Close()
	var items []DentalEndodontic
	for rows.Next() {
		var i DentalEndodontic
		var canalsTreated sql.Null[int]
		var fillingMaterial, outcome, notes sql.Null[string]
		var dentistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ToothNumber, &i.ProcedureType, &canalsTreated, &fillingMaterial, &dentistID, &i.ProcedureDate, &outcome, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan endodontic"}
		}
		if canalsTreated.Valid {
			i.CanalsTreated = &canalsTreated.V
		}
		if fillingMaterial.Valid {
			i.FillingMaterial = &fillingMaterial.V
		}
		if dentistID.Valid {
			i.DentistID = &dentistID.V
		}
		if outcome.Valid {
			i.Outcome = &outcome.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate endodontics"}
	}
	return &DentalEndodonticListResponse{Data: items}, nil
}

// ── 06 Dental Prosthodontics ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-prosthodontics auth
func (s *Service) ListDentalProsthodontics(ctx context.Context) (*DentalProsthodonticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, restoration_type, tooth_numbers, material, lab_order_id, shade, dentist_id, insertion_date, status, created_at, updated_at FROM dental_prosthodontics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list prosthodontics"}
	}
	defer rows.Close()
	var items []DentalProsthodontic
	for rows.Next() {
		var i DentalProsthodontic
		var material, labOrderID, shade sql.Null[string]
		var dentistID sql.Null[uuid.UUID]
		var insertionDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.RestorationType, &i.ToothNumbers, &material, &labOrderID, &shade, &dentistID, &insertionDate, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan prosthodontic"}
		}
		if material.Valid {
			i.Material = &material.V
		}
		if labOrderID.Valid {
			i.LabOrderID = &labOrderID.V
		}
		if shade.Valid {
			i.Shade = &shade.V
		}
		if dentistID.Valid {
			i.DentistID = &dentistID.V
		}
		if insertionDate.Valid {
			i.InsertionDate = &insertionDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate prosthodontics"}
	}
	return &DentalProsthodonticListResponse{Data: items}, nil
}

// ── 07 Dental Imaging ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-imaging auth
func (s *Service) ListDentalImaging(ctx context.Context) (*DentalImagingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, image_type, image_url, tooth_numbers, findings, radiologist_id, image_date, radiation_dose_msv, created_at, updated_at FROM dental_imaging WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dental imaging"}
	}
	defer rows.Close()
	var items []DentalImaging
	for rows.Next() {
		var i DentalImaging
		var findings sql.Null[string]
		var radiologistID sql.Null[uuid.UUID]
		var radiationDose sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ImageType, &i.ImageURL, &i.ToothNumbers, &findings, &radiologistID, &i.ImageDate, &radiationDose, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dental imaging"}
		}
		if findings.Valid {
			i.Findings = &findings.V
		}
		if radiologistID.Valid {
			i.RadiologistID = &radiologistID.V
		}
		if radiationDose.Valid {
			i.RadiationDoseMs = &radiationDose.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dental imaging"}
	}
	return &DentalImagingListResponse{Data: items}, nil
}

// ── 08 Dental Periodontics ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-periodontics auth
func (s *Service) ListDentalPeriodontics(ctx context.Context) (*DentalPeriodonticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, diagnosis, pocket_depths, bleeding_on_probing, mobility_grades, recession_mm, treatment_plan, dentist_id, assessment_date, created_at, updated_at FROM dental_periodontics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list periodontics"}
	}
	defer rows.Close()
	var items []DentalPeriodontic
	for rows.Next() {
		var i DentalPeriodontic
		var pocketDepths, mobilityGrades []byte
		var recessionMm sql.Null[float64]
		var treatmentPlan sql.Null[string]
		var dentistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.Diagnosis, &pocketDepths, &i.BleedingOnProbing, &mobilityGrades, &recessionMm, &treatmentPlan, &dentistID, &i.AssessmentDate, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan periodontic"}
		}
		if len(pocketDepths) > 0 {
			i.PocketDepths = pocketDepths
		}
		if len(mobilityGrades) > 0 {
			i.MobilityGrades = mobilityGrades
		}
		if recessionMm.Valid {
			i.RecessionMm = &recessionMm.V
		}
		if treatmentPlan.Valid {
			i.TreatmentPlan = &treatmentPlan.V
		}
		if dentistID.Valid {
			i.DentistID = &dentistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate periodontics"}
	}
	return &DentalPeriodonticListResponse{Data: items}, nil
}

// ── 09 Dental Pediatric ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-pediatric auth
func (s *Service) ListDentalPediatric(ctx context.Context) (*DentalPediatricListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, age_at_visit, primary_teeth_present, permanent_teeth_present, caries_risk, fluoride_applied, sealants_applied, behavioral_notes, dentist_id, visit_date, created_at, updated_at FROM dental_pediatric WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pediatric dentistry"}
	}
	defer rows.Close()
	var items []DentalPediatric
	for rows.Next() {
		var i DentalPediatric
		var primaryTeeth, permanentTeeth sql.Null[int]
		var cariesRisk, behavioralNotes sql.Null[string]
		var dentistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AgeAtVisit, &primaryTeeth, &permanentTeeth, &cariesRisk, &i.FluorideApplied, &i.SealantsApplied, &behavioralNotes, &dentistID, &i.VisitDate, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pediatric dentistry"}
		}
		if primaryTeeth.Valid {
			i.PrimaryTeethPresent = &primaryTeeth.V
		}
		if permanentTeeth.Valid {
			i.PermanentTeethPresent = &permanentTeeth.V
		}
		if cariesRisk.Valid {
			i.CariesRisk = &cariesRisk.V
		}
		if behavioralNotes.Valid {
			i.BehavioralNotes = &behavioralNotes.V
		}
		if dentistID.Valid {
			i.DentistID = &dentistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pediatric dentistry"}
	}
	return &DentalPediatricListResponse{Data: items}, nil
}

// ── 10 Dental Implants ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-implants auth
func (s *Service) ListDentalImplants(ctx context.Context) (*DentalImplantListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, implant_brand, implant_size, placement_site, surgeon_id, placement_date, loading_date, bone_quality, stability_value, status, created_at, updated_at FROM dental_implants WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dental implants"}
	}
	defer rows.Close()
	var items []DentalImplant
	for rows.Next() {
		var i DentalImplant
		var implantBrand, implantSize, boneQuality sql.Null[string]
		var surgeonID sql.Null[uuid.UUID]
		var loadingDate sql.Null[time.Time]
		var stabilityValue sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &implantBrand, &implantSize, &i.PlacementSite, &surgeonID, &i.PlacementDate, &loadingDate, &boneQuality, &stabilityValue, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dental implant"}
		}
		if implantBrand.Valid {
			i.ImplantBrand = &implantBrand.V
		}
		if implantSize.Valid {
			i.ImplantSize = &implantSize.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		if loadingDate.Valid {
			i.LoadingDate = &loadingDate.V
		}
		if boneQuality.Valid {
			i.BoneQuality = &boneQuality.V
		}
		if stabilityValue.Valid {
			i.StabilityValue = &stabilityValue.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dental implants"}
	}
	return &DentalImplantListResponse{Data: items}, nil
}

// ── 11 Dental Oral Pathology ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-oral-pathology auth
func (s *Service) ListDentalOralPathology(ctx context.Context) (*DentalOralPathologyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lesion_location, lesion_description, lesion_type, biopsy_taken, biopsy_date, histopath_diagnosis, pathologist_id, dentist_id, examination_date, created_at, updated_at FROM dental_oral_pathology WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list oral pathology"}
	}
	defer rows.Close()
	var items []DentalOralPathology
	for rows.Next() {
		var i DentalOralPathology
		var lesionType, histopathDiagnosis sql.Null[string]
		var biopsyDate sql.Null[time.Time]
		var pathologistID, dentistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.LesionLocation, &i.LesionDescription, &lesionType, &i.BiopsyTaken, &biopsyDate, &histopathDiagnosis, &pathologistID, &dentistID, &i.ExaminationDate, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan oral pathology"}
		}
		if lesionType.Valid {
			i.LesionType = &lesionType.V
		}
		if biopsyDate.Valid {
			i.BiopsyDate = &biopsyDate.V
		}
		if histopathDiagnosis.Valid {
			i.HistopathDiagnosis = &histopathDiagnosis.V
		}
		if pathologistID.Valid {
			i.PathologistID = &pathologistID.V
		}
		if dentistID.Valid {
			i.DentistID = &dentistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate oral pathology"}
	}
	return &DentalOralPathologyListResponse{Data: items}, nil
}

// ── 12 Dental Lab Orders ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/dental-lab-orders auth
func (s *Service) ListDentalLabOrders(ctx context.Context) (*DentalLabOrderListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lab_name, order_type, work_description, due_date, received_date, quality_check_passed, cost, status, created_at, updated_at FROM dental_lab_orders WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dental lab orders"}
	}
	defer rows.Close()
	var items []DentalLabOrder
	for rows.Next() {
		var i DentalLabOrder
		var dueDate, receivedDate sql.Null[time.Time]
		var qualityCheckPassed sql.Null[bool]
		var cost sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.LabName, &i.OrderType, &i.WorkDescription, &dueDate, &receivedDate, &qualityCheckPassed, &cost, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dental lab order"}
		}
		if dueDate.Valid {
			i.DueDate = &dueDate.V
		}
		if receivedDate.Valid {
			i.ReceivedDate = &receivedDate.V
		}
		if qualityCheckPassed.Valid {
			i.QualityCheckPassed = &qualityCheckPassed.V
		}
		if cost.Valid {
			i.Cost = &cost.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dental lab orders"}
	}
	return &DentalLabOrderListResponse{Data: items}, nil
}
