// Package abdm provides ABDM integration service.
package abdm

import (
	"context"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

// CreateABHA creates a new ABHA via ABDM gateway.
//
//encore:api method=POST path=/abdm/abha/create auth
func (s *Service) CreateABHA(ctx context.Context, req *CreateABHARequest) (*CreateABHAResponse, error) {
	_, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Validate request
	if req.Mobile == "" || req.Name == "" || req.Gender == "" {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "mobile, name, and gender are required",
		}
	}

	// Sanitize for logging
	sanitizedReq := map[string]interface{}{
		"mobile": MaskMobile(req.Mobile),
		"name":   req.Name,
		"gender": req.Gender,
	}
	safeInfo("creating ABHA", "request", sanitizedReq)

	resp, err := s.client.CreateABHA(ctx, req)
	if err != nil {
		safeError("failed to create ABHA", "error", err)
		return nil, &errs.Error{
			Code:    errs.Unavailable,
			Message: "failed to create ABHA: " + err.Error(),
		}
	}

	return resp, nil
}

// LinkABHA links an existing ABHA to a patient.
//
//encore:api method=POST path=/abdm/abha/link auth
func (s *Service) LinkABHA(ctx context.Context, req *LinkABHARequest) (*LinkABHAResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if req.PatientID == uuid.Nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "patient_id is required",
		}
	}
	if req.ABHANumber == "" {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "abha_number is required",
		}
	}

	// Check if already linked
	existing, err := s.repo.GetABHARecordByNumber(ctx, tenantID, req.ABHANumber)
	if err != nil {
		return nil, fmt.Errorf("failed to check existing record: %w", err)
	}
	if existing != nil && existing.Status == "LINKED" {
		return &LinkABHAResponse{
			ABHARecord: existing,
			Status:     "ALREADY_LINKED",
			Message:    "ABHA already linked to patient",
		}, nil
	}

	// Get ABHA status from ABDM
	status, err := s.client.GetABHAStatus(ctx, req.ABHANumber)
	if err != nil {
		safeError("failed to verify ABHA", "error", err)
		return nil, &errs.Error{
			Code:    errs.NotFound,
			Message: "ABHA not found or invalid",
		}
	}

	// Create ABHA record
	record := &ABHARecord{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   req.PatientID,
		ABHANumber:  req.ABHANumber,
		ABHAAddress: req.ABHANumber + s.config.CMSuffix,
		Status:      "LINKED",
		LinkedAt:    time.Now(),
		LinkedBy:    getUserID(ctx),
		KYCStatus:   status.KYCStatus,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	if err := s.repo.CreateABHARecord(ctx, record); err != nil {
		safeError("failed to create ABHA record", "error", err)
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to link ABHA",
		}
	}

	safeInfo("ABHA linked successfully",
		"patient_id", record.PatientID,
		"abha", MaskABHANumber(record.ABHANumber),
	)

	return &LinkABHAResponse{
		ABHARecord: record,
		Status:     "LINKED",
		Message:    "ABHA linked successfully",
	}, nil
}

// SearchABHA searches for ABHA by mobile or ABHA number.
//
//encore:api method=POST path=/abdm/abha/search auth
func (s *Service) SearchABHA(ctx context.Context, req *SearchABHARequest) (*SearchABHAResponse, error) {
	_, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if req.ABHANumber == "" && req.Mobile == "" {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "either abha_number or mobile must be provided",
		}
	}

	safeInfo("searching ABHA",
		"abha", MaskABHANumber(req.ABHANumber),
		"mobile", MaskMobile(req.Mobile),
	)

	resp, err := s.client.SearchABHA(ctx, req)
	if err != nil {
		safeError("failed to search ABHA", "error", err)
		return nil, &errs.Error{
			Code:    errs.Unavailable,
			Message: "search failed: " + err.Error(),
		}
	}

	return resp, nil
}

// GetABHAStatus gets the status of a linked ABHA.
//
//encore:api method=GET path=/abdm/abha/:id/status auth
func (s *Service) GetABHAStatus(ctx context.Context, id string) (*ABHAStatusResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	recordID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid ABHA record ID",
		}
	}

	record, err := s.repo.GetABHARecordByID(ctx, tenantID, recordID)
	if err != nil {
		return nil, fmt.Errorf("failed to get ABHA record: %w", err)
	}
	if record == nil {
		return nil, &errs.Error{
			Code:    errs.NotFound,
			Message: "ABHA record not found",
		}
	}

	// Get fresh status from ABDM
	status, err := s.client.GetABHAStatus(ctx, record.ABHANumber)
	if err != nil {
		// Return local status if ABDM call fails
		return &ABHAStatusResponse{
			ABHANumber: record.ABHANumber,
			Status:     record.Status,
			KYCStatus:  record.KYCStatus,
		}, nil
	}

	return status, nil
}
