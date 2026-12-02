// Package abdm provides ABDM integration service.
package abdm

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

// RequestConsent requests consent from a patient.
//
//encore:api method=POST path=/abdm/consent-requests auth
func (s *Service) RequestConsent(ctx context.Context, req *ConsentRequest) (*ConsentResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if err := req.Validate(); err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: err.Error(),
		}
	}

	// Parse patient ID
	patientID, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid patient_id",
		}
	}

	// Get ABHA record for patient
	abhaRecord, err := s.repo.GetABHARecordByPatient(ctx, tenantID, patientID)
	if err != nil {
		return nil, fmt.Errorf("failed to get ABHA record: %w", err)
	}
	if abhaRecord == nil {
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: "patient does not have a linked ABHA",
		}
	}

	// Update request with ABHA address
	req.PatientID = abhaRecord.ABHAAddress
	req.RequesterID = s.config.HIUID
	if req.RequesterName == "" {
		req.RequesterName = "Hospital" // Could be fetched from tenant config
	}

	safeInfo("requesting consent",
		"patient_ref_hash", HashSensitiveData(abhaRecord.ABHAAddress),
		"purpose", req.Purpose.Code,
	)

	// Call ABDM
	resp, err := s.client.RequestConsent(ctx, req)
	if err != nil {
		safeError("failed to request consent", "error", err)
		return nil, &errs.Error{
			Code:    errs.Unavailable,
			Message: "failed to request consent",
		}
	}

	// Store consent artifact
	artifact := &ConsentArtifact{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHAAddress: abhaRecord.ABHAAddress,
		RequestID:   resp.RequestID,
		Status:      ConsentStatusRequested,
		Purpose:     req.Purpose,
		HiTypes:     req.HiTypes,
		AccessMode:  req.AccessMode,
		FromDate:    req.FromDate,
		ToDate:      req.ToDate,
		DataEraseAt: req.DataEraseAt,
		Frequency:   req.Frequency,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
		CreatedBy:   getUserID(ctx),
	}

	if err := s.repo.CreateConsentArtifact(ctx, artifact); err != nil {
		safeError("failed to store consent artifact", "error", err)
		// Don't fail the request, but log the error
	}

	return &ConsentResponse{
		RequestID: resp.RequestID,
		Status:    ConsentStatusRequested,
	}, nil
}

// GetConsentStatus gets the status of a consent request.
//
//encore:api method=GET path=/abdm/consent/:id/status auth
func (s *Service) GetConsentStatus(ctx context.Context, id string) (*ConsentStatusResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	consentID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid consent ID",
		}
	}

	artifact, err := s.repo.GetConsentArtifactByID(ctx, tenantID, consentID)
	if err != nil {
		return nil, fmt.Errorf("failed to get consent: %w", err)
	}
	if artifact == nil {
		return nil, &errs.Error{
			Code:    errs.NotFound,
			Message: "consent not found",
		}
	}

	// If consent ID is set, query ABDM for fresh status
	if artifact.ConsentID != "" {
		abdmStatus, err := s.client.GetConsentStatus(ctx, artifact.ConsentID)
		if err == nil && abdmStatus.Status != artifact.Status {
			// Update local status
			responseJSON, _ := json.Marshal(abdmStatus)
			raw := json.RawMessage(responseJSON)
			s.repo.UpdateConsentStatus(ctx, tenantID, consentID, abdmStatus.Status, &raw)
			artifact.Status = abdmStatus.Status
		}
	}

	return &ConsentStatusResponse{
		Consent: artifact,
		Status:  artifact.Status,
	}, nil
}

// RevokeConsent revokes a granted consent.
//
//encore:api method=POST path=/abdm/consent/:id/revoke auth
func (s *Service) RevokeConsent(ctx context.Context, id string) error {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return err
	}

	consentID, err := uuid.Parse(id)
	if err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid consent ID",
		}
	}

	artifact, err := s.repo.GetConsentArtifactByID(ctx, tenantID, consentID)
	if err != nil {
		return fmt.Errorf("failed to get consent: %w", err)
	}
	if artifact == nil {
		return &errs.Error{
			Code:    errs.NotFound,
			Message: "consent not found",
		}
	}

	if artifact.Status != ConsentStatusGranted {
		return &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: "consent is not in GRANTED state",
		}
	}

	// Call ABDM to revoke
	if artifact.ConsentID != "" {
		if err := s.client.RevokeConsent(ctx, artifact.ConsentID); err != nil {
			safeError("failed to revoke consent with ABDM", "error", err)
			// Continue to update local status even if ABDM call fails
		}
	}

	// Update local status
	if err := s.repo.UpdateConsentStatus(ctx, tenantID, consentID, ConsentStatusRevoked, nil); err != nil {
		return fmt.Errorf("failed to update consent status: %w", err)
	}

	safeInfo("consent revoked", "consent_id", id)
	return nil
}

// ListPatientConsents lists consents for a patient.
//
//encore:api method=GET path=/abdm/patients/:id/consents auth
func (s *Service) ListPatientConsents(ctx context.Context, id string, criteria *ConsentSearchCriteria) (*ConsentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patientID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid patient ID",
		}
	}

	if criteria == nil {
		criteria = &ConsentSearchCriteria{Limit: 50, Offset: 0}
	}
	criteria.PatientID = patientID.String()
	criteria.TenantID = tenantID.String()

	if criteria.Limit <= 0 || criteria.Limit > 100 {
		criteria.Limit = 50
	}

	consents, err := s.repo.ListPatientConsents(ctx, criteria)
	if err != nil {
		return nil, fmt.Errorf("failed to list consents: %w", err)
	}

	return &ConsentListResponse{
		Data:   consents,
		Total:  len(consents),
		Limit:  criteria.Limit,
		Offset: criteria.Offset,
	}, nil
}
