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

// DischargePatient discharges a patient and creates a discharge summary.
//
//encore:api method=POST path=/inpatient/admissions/:id/discharge auth
func (s *Service) DischargePatient(ctx context.Context, id string, req *DischargePatientRequest) (*DischargeSummaryResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermDischargeCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	admissionID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid admission ID"}
	}

	if req.DischargeDiagnosis == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "discharge_diagnosis is required"}
	}

	var admission Admission
	var dischargedAt sql.Null[time.Time]
	var admittedBy sql.Null[string]
	var dischargeSummaryID sql.Null[string]
	err = s.db.QueryRow(ctx,
		`SELECT id, tenant_id, patient_id, ward_id, bed_id, admission_diagnosis, expected_stay_days, admitted_at, admitted_by, discharged_at, discharge_summary_id, created_at, updated_at FROM admissions WHERE id = $1 AND tenant_id = $2`,
		admissionID, tenantID).Scan(&admission.ID, &admission.TenantID, &admission.PatientID, &admission.WardID, &admission.BedID, &admission.AdmissionDiagnosis, &admission.ExpectedStayDays, &admission.AdmittedAt, &admittedBy, &dischargedAt, &dischargeSummaryID, &admission.CreatedAt, &admission.UpdatedAt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "admission not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get admission"}
	}
	if admittedBy.Valid {
		uid, _ := uuid.Parse(admittedBy.V)
		admission.AdmittedBy = &uid
	}
	if dischargedAt.Valid {
		admission.DischargedAt = &dischargedAt.V
	}
	if dischargeSummaryID.Valid {
		uid, _ := uuid.Parse(dischargeSummaryID.V)
		admission.DischargeSummaryID = &uid
	}

	if admission.DischargedAt != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "patient already discharged"}
	}

	userID := getUserID(ctx)
	now := time.Now()
	summary := &DischargeSummary{
		ID:                   uuid.New(),
		TenantID:             tenantID,
		PatientID:            admission.PatientID,
		AdmissionID:          admissionID,
		DischargeDiagnosis:   req.DischargeDiagnosis,
		DischargeNotes:       req.DischargeNotes,
		FollowUpInstructions: req.FollowUpInstructions,
		DischargedAt:         now,
		DischargedBy:         &userID,
		CreatedAt:            now,
		UpdatedAt:            now,
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to begin transaction"}
	}
	defer tx.Rollback()

	_, err = tx.Exec(ctx,
		`INSERT INTO discharge_summaries (id, tenant_id, patient_id, admission_id, discharge_diagnosis, discharge_notes, follow_up_instructions, discharged_at, discharged_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
		summary.ID, summary.TenantID, summary.PatientID, summary.AdmissionID, summary.DischargeDiagnosis, summary.DischargeNotes, summary.FollowUpInstructions, summary.DischargedAt, summary.DischargedBy, summary.CreatedAt, summary.UpdatedAt)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create discharge summary"}
	}

	_, err = tx.Exec(ctx,
		`UPDATE admissions SET discharged_at = NOW(), discharge_summary_id = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3`,
		summary.ID, admissionID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update admission"}
	}

	_, err = tx.Exec(ctx,
		`UPDATE beds SET status = 'cleaning', patient_id = NULL, updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
		admission.BedID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update bed status"}
	}

	if err := tx.Commit(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to commit transaction"}
	}

	s.auditLog(ctx, "PATIENT_DISCHARGED", "admission", admissionID, &admission, nil)
	s.auditLog(ctx, "DISCHARGE_SUMMARY_CREATED", "discharge_summary", summary.ID, nil, summary)
	return &DischargeSummaryResponse{Data: summary}, nil
}
