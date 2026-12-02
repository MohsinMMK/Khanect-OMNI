// Package abdm provides ABDM integration service.
package abdm

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

// Callback Handlers

// HandleHIPConsent handles consent notifications from ABDM (HIP role).
//
//encore:api public raw method=POST path=/abdm/callback/hip/consent
func HandleHIPConsent(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultABDMServiceForRaw(w)
	if !ok {
		return
	}

	if err := service.HandleHIPConsent(req.Context(), req); err != nil {
		writeABDMRawError(w, err)
		return
	}

	w.WriteHeader(http.StatusOK)
}

// HandleHIPConsent handles consent notifications from ABDM (HIP role).
func (s *Service) HandleHIPConsent(ctx context.Context, req *http.Request) error {
	body, err := io.ReadAll(req.Body)
	if err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "failed to read body",
		}
	}

	// Verify signature
	if err := s.security.VerifyRequestAuthenticity(req, body); err != nil {
		safeWarn("signature verification failed", "error", err)
		return &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "signature verification failed",
		}
	}

	var consentReq HIPConsentRequest
	if err := json.Unmarshal(body, &consentReq); err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid JSON payload",
		}
	}

	tenantID := s.extractTenantFromConsent(ctx, consentReq.Consent.Patient.ID)
	if tenantID == uuid.Nil {
		return &errs.Error{
			Code:    errs.NotFound,
			Message: "tenant not found for patient reference",
		}
	}

	// Check idempotency
	processed, err := s.repo.IsCallbackProcessed(ctx, tenantID, consentReq.RequestID)
	if err != nil {
		safeError("failed to check callback idempotency", "error", err)
	}
	if processed {
		safeInfo("duplicate callback ignored", "request_id", consentReq.RequestID)
		return nil
	}

	safeInfo("processing HIP consent notification",
		"request_id", consentReq.RequestID,
		"consent_id", consentReq.Consent.ConsentID,
	)

	// Log callback
	callbackLog := &CallbackLog{
		ID:           uuid.New(),
		TenantID:     tenantID,
		CallbackID:   consentReq.RequestID,
		CallbackType: "HIP_CONSENT",
		Payload:      body,
		ProcessedAt:  time.Now(),
		Signature:    strPtr(ExtractSignature(req)),
		CreatedAt:    time.Now(),
	}
	if err := s.repo.LogCallback(ctx, callbackLog); err != nil {
		safeError("failed to log callback", "error", err)
	}

	responseJSON, _ := json.Marshal(consentReq)
	raw := json.RawMessage(responseJSON)
	artifact, err := s.repo.GetConsentArtifactByRequestID(ctx, tenantID, consentReq.RequestID)
	if err != nil {
		return fmt.Errorf("failed to get consent artifact by request ID: %w", err)
	}
	if artifact != nil {
		if err := s.repo.UpdateConsentGrant(ctx, tenantID, artifact.ID, consentReq.Consent.ConsentID, ConsentStatusGranted, &raw); err != nil {
			return fmt.Errorf("failed to update consent grant: %w", err)
		}
	}

	return nil
}

// HandleHIPDataRequest handles data requests from ABDM (HIP role).
//
//encore:api public raw method=POST path=/abdm/callback/hip/data
func HandleHIPDataRequest(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultABDMServiceForRaw(w)
	if !ok {
		return
	}

	response, err := service.HandleHIPDataRequest(req.Context(), req)
	if err != nil {
		writeABDMRawError(w, err)
		return
	}

	if response == nil {
		w.WriteHeader(http.StatusOK)
		return
	}

	writeABDMJSON(w, http.StatusOK, response)
}

// HandleHIPDataRequest handles data requests from ABDM (HIP role).
func (s *Service) HandleHIPDataRequest(ctx context.Context, req *http.Request) (*HIPDataResponse, error) {
	body, err := io.ReadAll(req.Body)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "failed to read body",
		}
	}

	// Verify signature
	if err := s.security.VerifyRequestAuthenticity(req, body); err != nil {
		safeWarn("signature verification failed", "error", err)
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "signature verification failed",
		}
	}

	var dataReq HIPDataRequest
	if err := json.Unmarshal(body, &dataReq); err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid JSON payload",
		}
	}

	// Extract tenant ID
	tenantID := s.extractTenantFromConsent(ctx, dataReq.HIRequest.Consent.Patient.ID)
	if tenantID == uuid.Nil {
		return nil, &errs.Error{
			Code:    errs.NotFound,
			Message: "tenant not found for patient reference",
		}
	}

	// Check idempotency
	processed, err := s.repo.IsCallbackProcessed(ctx, tenantID, dataReq.RequestID)
	if err != nil {
		safeError("failed to check callback idempotency", "error", err)
	}
	if processed {
		safeInfo("duplicate callback ignored", "request_id", dataReq.RequestID)
		return &HIPDataResponse{
			RequestID:     dataReq.RequestID,
			TransactionID: dataReq.TransactionID,
			ConsentID:     dataReq.ConsentID,
			Timestamp:     time.Now(),
			Status:        "OK",
		}, nil
	}

	safeInfo("processing HIP data request",
		"request_id", dataReq.RequestID,
		"transaction_id", dataReq.TransactionID,
		"consent_id", dataReq.ConsentID,
	)

	// Log callback
	callbackLog := &CallbackLog{
		ID:           uuid.New(),
		TenantID:     tenantID,
		CallbackID:   dataReq.RequestID,
		CallbackType: "HIP_DATA_REQUEST",
		Payload:      body,
		ProcessedAt:  time.Now(),
		Signature:    strPtr(ExtractSignature(req)),
		CreatedAt:    time.Now(),
	}
	if err := s.repo.LogCallback(ctx, callbackLog); err != nil {
		safeError("failed to log callback", "error", err)
	}

	// Verify consent is valid
	artifact, err := s.repo.GetConsentArtifactByConsentID(ctx, tenantID, dataReq.ConsentID)
	if err != nil {
		safeError("failed to get consent", "error", err)
		return &HIPDataResponse{
			RequestID:     dataReq.RequestID,
			TransactionID: dataReq.TransactionID,
			ConsentID:     dataReq.ConsentID,
			Timestamp:     time.Now(),
			Status:        "ERROR",
			Error: &ErrorDetail{
				Code:    400,
				Message: "Consent not found",
			},
		}, nil
	}

	if artifact == nil || !artifact.IsActive() {
		return &HIPDataResponse{
			RequestID:     dataReq.RequestID,
			TransactionID: dataReq.TransactionID,
			ConsentID:     dataReq.ConsentID,
			Timestamp:     time.Now(),
			Status:        "ERROR",
			Error: &ErrorDetail{
				Code:    400,
				Message: "Consent is not active",
			},
		}, nil
	}

	// dataPushUrl comes from the callback body: validate it before any PHI is
	// assembled, so an untrusted URL never becomes an exfiltration target.
	if err := ValidateDataPushURL(dataReq.HIRequest.DataPushURL, s.config.DataPushAllowedHosts, s.config.RequireDataPushAllowlist); err != nil {
		safeWarn("rejected HIP data push URL", "error", err, "transaction_id", dataReq.TransactionID)
		return &HIPDataResponse{
			RequestID:     dataReq.RequestID,
			TransactionID: dataReq.TransactionID,
			ConsentID:     dataReq.ConsentID,
			Timestamp:     time.Now(),
			Status:        "ERROR",
			Error: &ErrorDetail{
				Code:    400,
				Message: "invalid data push URL",
			},
		}, nil
	}

	documentBundle, err := BuildFHIRDocumentBundle(HIPFHIRDocumentInput{
		TransactionID: dataReq.TransactionID,
		GeneratedAt:   time.Now().UTC(),
		Patient: HIPFHIRPatient{
			ID:         artifact.PatientID.String(),
			ABHAID:     artifact.ABHAAddress,
			GivenName:  "Patient",
			FamilyName: artifact.PatientID.String(),
			Gender:     "unknown",
			BirthDate:  time.Now().AddDate(-30, 0, 0).UTC().Format("2006-01-02"),
		},
		Encounter: HIPFHIREncounter{
			ID:         dataReq.TransactionID,
			Status:     "finished",
			ClassCode:  "AMB",
			StartedAt:  artifact.FromDate.UTC().Format(time.RFC3339),
			FinishedAt: artifact.ToDate.UTC().Format(time.RFC3339),
		},
		Documents: []HIPFHIRDocumentReference{
			{
				ID:          fmt.Sprintf("document-%s", artifact.PatientID),
				ContentType: "application/json",
				Title:       "ABDM Clinical Summary",
				URL:         dataReq.HIRequest.DataPushURL,
				CreatedAt:   time.Now().UTC().Format(time.RFC3339),
			},
		},
	})
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to build FHIR document bundle",
		}
	}

	documentBytes, err := json.Marshal(documentBundle)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to serialize FHIR document bundle",
		}
	}

	if err := s.client.PushHIPData(ctx, HIPDataPushRequest{
		TransactionID: dataReq.TransactionID,
		DataPushURL:   dataReq.HIRequest.DataPushURL,
		Document:      documentBytes,
		KeyMaterial:   derefKeyMaterial(dataReq.HIRequest.KeyMaterial),
	}); err != nil {
		safeError("failed to push HIP data", "error", err, "transaction_id", dataReq.TransactionID)
		return &HIPDataResponse{
			RequestID:     dataReq.RequestID,
			TransactionID: dataReq.TransactionID,
			ConsentID:     dataReq.ConsentID,
			Timestamp:     time.Now(),
			Status:        "ERROR",
			Error: &ErrorDetail{
				Code:    502,
				Message: "failed to push encrypted data to HIU",
			},
		}, nil
	}

	return &HIPDataResponse{
		RequestID:     dataReq.RequestID,
		TransactionID: dataReq.TransactionID,
		ConsentID:     dataReq.ConsentID,
		Timestamp:     time.Now(),
		Status:        "OK",
	}, nil
}

// HandleHIUNotify handles notifications from ABDM (HIU role).
//
//encore:api public raw method=POST path=/abdm/callback/hiu/notify
func HandleHIUNotify(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultABDMServiceForRaw(w)
	if !ok {
		return
	}

	if err := service.HandleHIUNotify(req.Context(), req); err != nil {
		writeABDMRawError(w, err)
		return
	}

	w.WriteHeader(http.StatusOK)
}

// HandleHIUNotify handles notifications from ABDM (HIU role).
func (s *Service) HandleHIUNotify(ctx context.Context, req *http.Request) error {
	body, err := io.ReadAll(req.Body)
	if err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "failed to read body",
		}
	}

	// Verify signature
	if err := s.security.VerifyRequestAuthenticity(req, body); err != nil {
		safeWarn("signature verification failed", "error", err)
		return &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "signature verification failed",
		}
	}

	var notifyReq HIUNotifyRequest
	if err := json.Unmarshal(body, &notifyReq); err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid JSON payload",
		}
	}

	// Extract tenant ID
	tenantID := uuid.Nil
	if notifyReq.Notification.ConsentDetail != nil {
		tenantID = s.extractTenantFromConsent(ctx, notifyReq.Notification.ConsentDetail.Patient.ID)
	}
	if tenantID == uuid.Nil && notifyReq.Notification.ConsentID != "" {
		resolvedTenantID, resolveErr := s.repo.ResolveTenantByConsentID(ctx, notifyReq.Notification.ConsentID)
		if resolveErr != nil {
			return fmt.Errorf("failed to resolve tenant by consent ID: %w", resolveErr)
		}
		tenantID = resolvedTenantID
	}
	if tenantID == uuid.Nil {
		return &errs.Error{
			Code:    errs.NotFound,
			Message: "tenant not found for HIU notification",
		}
	}

	// Check idempotency
	processed, err := s.repo.IsCallbackProcessed(ctx, tenantID, notifyReq.RequestID)
	if err != nil {
		safeError("failed to check callback idempotency", "error", err)
	}
	if processed {
		safeInfo("duplicate callback ignored", "request_id", notifyReq.RequestID)
		return nil
	}

	safeInfo("processing HIU notification",
		"request_id", notifyReq.RequestID,
		"consent_id", notifyReq.Notification.ConsentID,
		"status", notifyReq.Notification.Status,
	)

	// Log callback
	callbackLog := &CallbackLog{
		ID:           uuid.New(),
		TenantID:     tenantID,
		CallbackID:   notifyReq.RequestID,
		CallbackType: "HIU_NOTIFY",
		Payload:      body,
		ProcessedAt:  time.Now(),
		Signature:    strPtr(ExtractSignature(req)),
		CreatedAt:    time.Now(),
	}
	if err := s.repo.LogCallback(ctx, callbackLog); err != nil {
		safeError("failed to log callback", "error", err)
	}

	// Update consent status based on notification
	if notifyReq.Notification.ConsentDetail != nil {
		artifact, err := s.repo.GetConsentArtifactByConsentID(ctx, tenantID, notifyReq.Notification.ConsentID)
		if err != nil {
			safeError("failed to find consent for notification", "error", err)
		} else if artifact != nil {
			newStatus := ConsentStatus(notifyReq.Notification.Status)
			responseJSON, _ := json.Marshal(notifyReq)
			raw := json.RawMessage(responseJSON)
			s.repo.UpdateConsentStatus(ctx, tenantID, artifact.ID, newStatus, &raw)
		}
	}

	return nil
}

// HandleGatewayError handles error callbacks from ABDM gateway.
//
//encore:api public raw method=POST path=/abdm/callback/gateway/error
func HandleGatewayError(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultABDMServiceForRaw(w)
	if !ok {
		return
	}

	if err := service.HandleGatewayError(req.Context(), req); err != nil {
		writeABDMRawError(w, err)
		return
	}

	w.WriteHeader(http.StatusOK)
}

// HandleGatewayError handles error callbacks from ABDM gateway.
func (s *Service) HandleGatewayError(ctx context.Context, req *http.Request) error {
	body, err := io.ReadAll(req.Body)
	if err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "failed to read body",
		}
	}

	// Unverified error callbacks would let anyone inject fake gateway errors into logs/alerts.
	if err := s.security.VerifyRequestAuthenticity(req, body); err != nil {
		safeWarn("signature verification failed", "error", err)
		return &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "signature verification failed",
		}
	}

	var errorReq GatewayErrorRequest
	if err := json.Unmarshal(body, &errorReq); err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid JSON payload",
		}
	}

	safeError("ABDM gateway error",
		"request_id", errorReq.RequestID,
		"error_code", errorReq.Error.Code,
		"error_message", errorReq.Error.Message,
	)

	// Log error for monitoring/alerting
	// Could also update request status in database if tracked

	return nil
}
