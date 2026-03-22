// Package abdm provides ABDM integration service.
package abdm

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"sync"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/tenant"
)

// Service provides ABDM operations.
//
//encore:service
type Service struct {
	client           *Client
	repo             abhaRepository
	security         *SecurityManager
	config           *ABDMConfig
	linkTransactions map[string]*linkTransaction
	linkMu           sync.Mutex
}

func newABDMDatabase() *sqldb.Database {
	return sqldb.NewDatabase("abdm", sqldb.DatabaseConfig{
		Migrations: "./migrations",
	})
}

// initService initializes the ABDM service.
var secrets struct {
	ABDMClientID     string
	ABDMClientSecret string
	ABDMCallbackKey  string
}

// initService is called on service startup.
func initService() (*Service, error) {
	config := &ABDMConfig{
		GatewayURL:           getEnv("ABDM_GATEWAY_URL", "https://dev.abdm.gov.in/api"),
		ClientID:             secrets.ABDMClientID,
		ClientSecret:         secrets.ABDMClientSecret,
		CMSuffix:             getEnv("ABDM_CM_SUFFIX", "@sbx"),
		EnableCallbackVerify: getEnv("ABDM_ENABLE_CALLBACK_VERIFY", "true") == "true",
		HIPID:                getEnv("ABDM_HIP_ID", ""),
		HIUID:                getEnv("ABDM_HIU_ID", ""),
		CallbackBaseURL:      getEnv("ABDM_CALLBACK_BASE_URL", ""),
		RequestTimeout:       30 * time.Second,
		MaxRetries:           3,
	}

	client, err := NewClient(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create ABDM client: %w", err)
	}

	security := NewSecurityManager(secrets.ABDMClientSecret, config.EnableCallbackVerify)
	if secrets.ABDMCallbackKey != "" {
		if err := security.SetCallbackPublicKey(secrets.ABDMCallbackKey); err != nil {
			safeWarn("failed to set callback public key", "error", err)
		}
	}

	return &Service{
		client:           client,
		repo:             NewRepository(newABDMDatabase()),
		security:         security,
		config:           config,
		linkTransactions: make(map[string]*linkTransaction),
	}, nil
}

var defaultABDMService = sync.OnceValues(initService)

func getDefaultABDMService() (*Service, error) {
	return defaultABDMService()
}

func writeABDMJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeABDMRawError(w http.ResponseWriter, err error) {
	var encoreErr *errs.Error
	if errors.As(err, &encoreErr) {
		writeABDMJSON(w, encoreErr.Code.HTTPStatus(), map[string]any{
			"code":    encoreErr.Code.String(),
			"message": encoreErr.Message,
			"details": encoreErr.Details,
		})
		return
	}

	safeError("unexpected ABDM raw handler error", "error", err)
	writeABDMJSON(w, http.StatusInternalServerError, map[string]any{
		"code":    errs.Internal.String(),
		"message": "internal error",
		"details": nil,
	})
}

func getDefaultABDMServiceForRaw(w http.ResponseWriter) (*Service, bool) {
	service, err := getDefaultABDMService()
	if err != nil {
		safeError("failed to initialize ABDM service", "error", err)
		writeABDMRawError(w, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to initialize ABDM service",
		})
		return nil, false
	}
	return service, true
}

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
		"patient", abhaRecord.ABHAAddress,
		"purpose", req.Purpose.Code,
	)

	// Call ABDM
	resp, err := s.client.RequestConsent(ctx, req)
	if err != nil {
		safeError("failed to request consent", "error", err)
		return nil, &errs.Error{
			Code:    errs.Unavailable,
			Message: "failed to request consent: " + err.Error(),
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
			Message: "invalid JSON: " + err.Error(),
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
			Message: "invalid JSON: " + err.Error(),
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
			Message: "invalid JSON: " + err.Error(),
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

	var errorReq GatewayErrorRequest
	if err := json.Unmarshal(body, &errorReq); err != nil {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "invalid JSON: " + err.Error(),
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

// Helper methods

func (s *Service) extractTenantFromConsent(ctx context.Context, patientID string) uuid.UUID {
	if patientID == "" {
		return uuid.Nil
	}

	tenantID, err := s.repo.ResolveTenantByPatientReference(ctx, patientID)
	if err != nil {
		safeError("failed to resolve tenant from consent", "patient_id", patientID, "error", err)
		return uuid.Nil
	}
	return tenantID
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "tenant context required",
		}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func getEnv(key, defaultValue string) string {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		return value
	}
	return defaultValue
}

func derefKeyMaterial(keyMaterial *KeyMaterial) KeyMaterial {
	if keyMaterial == nil {
		return KeyMaterial{}
	}
	return *keyMaterial
}

// InitService is exported for Encore service initialization.
var _ = initService
