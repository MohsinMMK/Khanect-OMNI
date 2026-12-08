package inpatient

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// AdmitPatient admits a patient to a bed.
//
//encore:api method=POST path=/inpatient/admissions auth
func (s *Service) AdmitPatient(ctx context.Context, req *AdmitPatientRequest) (*AdmissionResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermAdmissionCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	// Validate inputs
	if req.PatientID == uuid.Nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "patient_id is required"}
	}
	if req.WardID == uuid.Nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "ward_id is required"}
	}
	if req.BedID == uuid.Nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "bed_id is required"}
	}
	if req.AdmissionDiagnosis == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "admission_diagnosis is required"}
	}
	if req.ExpectedStayDays <= 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "expected_stay_days must be greater than 0"}
	}

	// Fetch bed
	var bed Bed
	var patientID sql.Null[string]
	err = s.db.QueryRow(ctx,
		`SELECT id, ward_id, bed_number, status, patient_id, created_at, updated_at FROM beds WHERE id = $1 AND tenant_id = $2`,
		req.BedID, tenantID).Scan(&bed.ID, &bed.WardID, &bed.BedNumber, &bed.Status, &patientID, &bed.CreatedAt, &bed.UpdatedAt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "bed not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get bed"}
	}

	if bed.Status != BedStatusAvailable {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "bed is not available"}
	}
	if patientID.Valid {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "bed is already assigned to a patient"}
	}

	userID := getUserID(ctx)
	now := time.Now()
	admission := &Admission{
		ID:                 uuid.New(),
		TenantID:           tenantID,
		PatientID:          req.PatientID,
		WardID:             req.WardID,
		BedID:              req.BedID,
		AdmissionDiagnosis: req.AdmissionDiagnosis,
		ExpectedStayDays:   req.ExpectedStayDays,
		AdmittedAt:         now,
		AdmittedBy:         &userID,
		CreatedAt:          now,
		UpdatedAt:          now,
	}

	// Use a transaction
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to begin transaction"}
	}
	defer tx.Rollback()

	_, err = tx.Exec(ctx,
		`INSERT INTO admissions (id, tenant_id, patient_id, ward_id, bed_id, admission_diagnosis, expected_stay_days, admitted_at, admitted_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
		admission.ID, admission.TenantID, admission.PatientID, admission.WardID, admission.BedID, admission.AdmissionDiagnosis, admission.ExpectedStayDays, admission.AdmittedAt, admission.AdmittedBy, admission.CreatedAt, admission.UpdatedAt)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create admission"}
	}

	_, err = tx.Exec(ctx,
		`UPDATE beds SET status = 'occupied', patient_id = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3`,
		req.PatientID, req.BedID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update bed status"}
	}

	if err := tx.Commit(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to commit transaction"}
	}

	s.auditLog(ctx, "PATIENT_ADMITTED", "admission", admission.ID, nil, admission)
	return &AdmissionResponse{Data: admission}, nil
}
