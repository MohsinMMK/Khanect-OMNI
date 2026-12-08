// Package billing provides the billing service implementation.
package billing

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

// ================== Insurance Claim Endpoints ==================

// CreateInsuranceClaim creates a new insurance claim.
//
//encore:api method=POST path=/billing/insurance-claims
func (s *Service) CreateInsuranceClaim(ctx context.Context, req *CreateInsuranceClaimRequest) (*InsuranceClaim, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patientID, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}
	if req.InsurancePolicyID == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "insurance_policy_id is required"}
	}
	if len(req.InvoiceIDs) == 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "at least one invoice_id is required"}
	}
	if req.ClaimAmount <= 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "claim_amount must be positive"}
	}

	// Generate claim number
	var seq int
	err = s.db.QueryRow(ctx,
		"SELECT COALESCE(MAX(CAST(SUBSTRING(claim_number FROM '\\d+$') AS INTEGER)),0)+1 FROM insurance_claims WHERE tenant_id=$1",
		tenantID,
	).Scan(&seq)
	if err != nil {
		seq = 1
	}

	now := time.Now()
	claim := &InsuranceClaim{
		ID:                uuid.New(),
		TenantID:          tenantID,
		ClaimNumber:       GenerateClaimNumber(seq),
		PatientID:         patientID,
		InsurancePolicyID: req.InsurancePolicyID,
		ClaimAmount:       RupeesToPaisa(req.ClaimAmount),
		Status:            ClaimStatusDraft,
		SubmissionDate:    now.Format("2006-01-02"),
		Notes:             req.Notes,
		InvoiceIDs:        req.InvoiceIDs,
		CreatedAt:         now,
		UpdatedAt:         now,
		CreatedBy:         getUserID(ctx),
		UpdatedBy:         getUserID(ctx),
	}

	if err := claim.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	insertClaim := `
		INSERT INTO insurance_claims (
			id, tenant_id, claim_number, patient_id, insurance_policy_id,
			claim_amount, approved_amount, status, submission_date,
			resubmission_count, notes, created_at, updated_at, created_by, updated_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
	`
	_, err = s.db.Exec(ctx, insertClaim,
		claim.ID, claim.TenantID, claim.ClaimNumber, claim.PatientID,
		claim.InsurancePolicyID, claim.ClaimAmount, claim.ApprovedAmount,
		claim.Status, claim.SubmissionDate, claim.ResubmissionCount,
		claim.Notes, claim.CreatedAt, claim.UpdatedAt, claim.CreatedBy, claim.UpdatedBy,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create insurance claim: %w", err)
	}

	s.auditLog(ctx, "INSURANCE_CLAIM_CREATED", "insurance_claim", claim.ID, nil, claim)
	return claim, nil
}

// GetInsuranceClaim retrieves an insurance claim by ID.
//
//encore:api method=GET path=/billing/insurance-claims/:id
func (s *Service) GetInsuranceClaim(ctx context.Context, id string) (*InsuranceClaim, error) {
	claimID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	claim, err := s.getClaimByID(ctx, tenantID, claimID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "insurance claim not found"}
		}
		return nil, err
	}
	return claim, nil
}

// UpdateInsuranceClaim updates an insurance claim.
//
//encore:api method=PATCH path=/billing/insurance-claims/:id
func (s *Service) UpdateInsuranceClaim(ctx context.Context, id string, req *UpdateInsuranceClaimRequest) (*InsuranceClaim, error) {
	claimID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.getClaimByID(ctx, tenantID, claimID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "insurance claim not found"}
		}
		return nil, err
	}

	updated := *old
	if req.ClaimAmount != nil {
		updated.ClaimAmount = RupeesToPaisa(*req.ClaimAmount)
	}
	if req.Notes != nil {
		updated.Notes = req.Notes
	}
	updated.UpdatedAt = time.Now()
	updated.UpdatedBy = getUserID(ctx)

	_, err = s.db.Exec(ctx,
		"UPDATE insurance_claims SET claim_amount=$1, notes=$2, updated_at=$3, updated_by=$4 WHERE id=$5 AND tenant_id=$6",
		updated.ClaimAmount, updated.Notes, updated.UpdatedAt, updated.UpdatedBy, claimID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update insurance claim: %w", err)
	}

	s.auditLog(ctx, "INSURANCE_CLAIM_UPDATED", "insurance_claim", claimID, old, &updated)
	return &updated, nil
}

// UpdateClaimStatus changes insurance claim status with state machine validation.
//
//encore:api method=PATCH path=/billing/insurance-claims/:id/status
func (s *Service) UpdateClaimStatus(ctx context.Context, id string, req *UpdateClaimStatusRequest) (*InsuranceClaim, error) {
	claimID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if !IsValidClaimStatus(req.Status) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim status"}
	}

	old, err := s.getClaimByID(ctx, tenantID, claimID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "insurance claim not found"}
		}
		return nil, err
	}

	newStatus := ClaimStatus(req.Status)
	if !IsValidClaimTransition(old.Status, newStatus) {
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: fmt.Sprintf("invalid claim status transition from %s to %s", old.Status, newStatus),
		}
	}

	updated := *old
	updated.Status = newStatus
	updated.UpdatedAt = time.Now()
	updated.UpdatedBy = getUserID(ctx)

	if req.ApprovedAmount != nil {
		updated.ApprovedAmount = RupeesToPaisa(*req.ApprovedAmount)
	}
	if req.RejectionReason != nil {
		updated.RejectionReason = req.RejectionReason
	}
	if newStatus == ClaimStatusResubmitted {
		updated.ResubmissionCount++
	}
	if newStatus == ClaimStatusApproved {
		now := time.Now().Format("2006-01-02")
		updated.ApprovalDate = &now
	}

	_, err = s.db.Exec(ctx,
		`UPDATE insurance_claims SET
			status=$1, approved_amount=$2, rejection_reason=$3, resubmission_count=$4,
			approval_date=$5, notes=$6, updated_at=$7, updated_by=$8
		WHERE id=$9 AND tenant_id=$10`,
		updated.Status, updated.ApprovedAmount, updated.RejectionReason,
		updated.ResubmissionCount, updated.ApprovalDate, updated.Notes,
		updated.UpdatedAt, updated.UpdatedBy, claimID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update claim status: %w", err)
	}

	s.auditLog(ctx, "INSURANCE_CLAIM_STATUS_CHANGED", "insurance_claim", claimID, old, &updated)
	return &updated, nil
}

// UploadClaimDocument uploads a document for a claim to Supabase Storage.
//
//encore:api method=POST path=/billing/insurance-claims/:id/documents
func (s *Service) UploadClaimDocument(ctx context.Context, id string, req *UploadClaimDocumentRequest) (*ClaimDocument, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	claimID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	_, err = s.getClaimByID(ctx, tenantID, claimID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "insurance claim not found"}
		}
		return nil, err
	}

	if req.FileName == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "file_name is required"}
	}
	if req.DocumentType == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "document_type is required"}
	}
	if len(req.Data) == 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "file data is required"}
	}

	if s.storage == nil {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "storage not configured"}
	}

	storagePath := fmt.Sprintf("%s/%s/%s", tenantID.String(), claimID.String(), req.FileName)
	bucket := "claim-documents"
	contentType := req.ContentType
	if contentType == "" {
		contentType = "application/octet-stream"
	}

	if err := s.storage.UploadFile(ctx, bucket, storagePath, req.Data, contentType); err != nil {
		return nil, fmt.Errorf("failed to upload document: %w", err)
	}

	fileURL, err := s.storage.CreateSignedURL(ctx, bucket, storagePath, 3600)
	if err != nil {
		return nil, fmt.Errorf("failed to generate signed URL: %w", err)
	}

	doc := &ClaimDocument{
		ID:           uuid.New().String(),
		ClaimID:      claimID.String(),
		DocumentType: req.DocumentType,
		FileName:     req.FileName,
		FileURL:      fileURL,
		Description:  req.Description,
		UploadedAt:   time.Now(),
	}

	insertDoc := `
		INSERT INTO claim_documents (
			id, tenant_id, claim_id, document_type, file_name, file_url, storage_path, description, uploaded_by
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
	`
	_, err = s.db.Exec(ctx, insertDoc,
		doc.ID, tenantID, claimID, doc.DocumentType, doc.FileName, doc.FileURL, storagePath, doc.Description, getUserID(ctx),
	)
	if err != nil {
		return nil, fmt.Errorf("failed to save document metadata: %w", err)
	}

	s.auditLog(ctx, "CLAIM_DOCUMENT_UPLOADED", "claim_document", uuid.MustParse(doc.ID), nil, doc)
	return doc, nil
}

// ListInsuranceClaims returns a filtered, paginated list of claims.
//
//encore:api method=GET path=/billing/insurance-claims
func (s *Service) ListInsuranceClaims(ctx context.Context, criteria *ClaimListCriteria) (*ClaimListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &ClaimListCriteria{Page: 1, Limit: 20}
	}
	if criteria.Limit <= 0 || criteria.Limit > 100 {
		criteria.Limit = 20
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, claim_number, patient_id, insurance_policy_id,
			claim_amount, approved_amount, status, submission_date, approval_date,
			rejection_reason, resubmission_count, notes, created_at, updated_at,
			created_by, updated_by
		FROM insurance_claims WHERE tenant_id = $1
	`
	args := []any{tenantID}
	argN := 1

	if criteria.PatientID != "" {
		argN++
		query += fmt.Sprintf(" AND patient_id = $%d", argN)
		args = append(args, criteria.PatientID)
	}
	if len(criteria.Status) > 0 {
		argN++
		query += fmt.Sprintf(" AND status = ANY($%d)", argN)
		args = append(args, criteria.Status)
	}
	if criteria.ClaimNumber != "" {
		argN++
		query += fmt.Sprintf(" AND claim_number = $%d", argN)
		args = append(args, criteria.ClaimNumber)
	}

	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list claims: %w", err)
	}
	defer rows.Close()

	var claims []InsuranceClaim
	for rows.Next() {
		var c InsuranceClaim
		err := rows.Scan(
			&c.ID, &c.TenantID, &c.ClaimNumber, &c.PatientID, &c.InsurancePolicyID,
			&c.ClaimAmount, &c.ApprovedAmount, &c.Status, &c.SubmissionDate,
			&c.ApprovalDate, &c.RejectionReason, &c.ResubmissionCount, &c.Notes,
			&c.CreatedAt, &c.UpdatedAt, &c.CreatedBy, &c.UpdatedBy,
		)
		if err != nil {
			return nil, err
		}
		claims = append(claims, c)
	}

	// Count total matching filtered results (not just tenant-wide)
	countQuery := "SELECT COUNT(*) FROM insurance_claims WHERE tenant_id = $1"
	countArgs := []any{tenantID}
	countArgN := 1
	if criteria.PatientID != "" {
		countArgN++
		countQuery += fmt.Sprintf(" AND patient_id = $%d", countArgN)
		countArgs = append(countArgs, criteria.PatientID)
	}
	if len(criteria.Status) > 0 {
		countArgN++
		countQuery += fmt.Sprintf(" AND status = ANY($%d)", countArgN)
		countArgs = append(countArgs, criteria.Status)
	}
	if criteria.ClaimNumber != "" {
		countArgN++
		countQuery += fmt.Sprintf(" AND claim_number = $%d", countArgN)
		countArgs = append(countArgs, criteria.ClaimNumber)
	}

	var total int
	err = s.db.QueryRow(ctx, countQuery, countArgs...).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &ClaimListResponse{
		Data:       claims,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}
