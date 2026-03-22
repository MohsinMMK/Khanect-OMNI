package abdm

import (
	"context"
	"encoding/json"
	"fmt"
	"slices"
	"time"

	"github.com/google/uuid"
)

type abhaRepository interface {
	CreateABHARecord(ctx context.Context, record *ABHARecord) error
	GetABHARecordByID(ctx context.Context, tenantID, id uuid.UUID) (*ABHARecord, error)
	GetABHARecordByNumber(ctx context.Context, tenantID uuid.UUID, abhaNumber string) (*ABHARecord, error)
	GetABHARecordByPatient(ctx context.Context, tenantID, patientID uuid.UUID) (*ABHARecord, error)
	ResolveTenantByPatientReference(ctx context.Context, patientRef string) (uuid.UUID, error)
	ResolveTenantByConsentID(ctx context.Context, consentID string) (uuid.UUID, error)
	UpdateABHARecordStatus(ctx context.Context, tenantID, id uuid.UUID, status string, unlinkedAt *time.Time) error
	CreateConsentArtifact(ctx context.Context, artifact *ConsentArtifact) error
	GetConsentArtifactByID(ctx context.Context, tenantID, id uuid.UUID) (*ConsentArtifact, error)
	GetConsentArtifactByRequestID(ctx context.Context, tenantID uuid.UUID, requestID string) (*ConsentArtifact, error)
	GetConsentArtifactByConsentID(ctx context.Context, tenantID uuid.UUID, consentID string) (*ConsentArtifact, error)
	ListPatientConsents(ctx context.Context, criteria *ConsentSearchCriteria) ([]ConsentArtifact, error)
	UpdateConsentGrant(ctx context.Context, tenantID, id uuid.UUID, consentID string, status ConsentStatus, abdmResponse *json.RawMessage) error
	UpdateConsentStatus(ctx context.Context, tenantID, id uuid.UUID, status ConsentStatus, abdmResponse *json.RawMessage) error
	IsCallbackProcessed(ctx context.Context, tenantID uuid.UUID, callbackID string) (bool, error)
	LogCallback(ctx context.Context, log *CallbackLog) error
	GetCallbackLog(ctx context.Context, tenantID uuid.UUID, callbackID string) (*CallbackLog, error)
}

type linkTransaction struct {
	ABDMTransaction *ABDMLinkTransaction
	PatientID       uuid.UUID
	TenantID        uuid.UUID
	UserID          uuid.UUID
	VerifiedOTP     bool
}

func (s *Service) ensureLinkTransactions() {
	if s.linkTransactions == nil {
		s.linkTransactions = make(map[string]*linkTransaction)
	}
}

func (s *Service) DiscoverLinkAuthModes(_ context.Context, tenantID, userID uuid.UUID, req *LinkAuthModeRequest) (*LinkAuthModeResponse, error) {
	if req == nil || req.PatientID == uuid.Nil || req.ABHANumber == "" {
		return nil, fmt.Errorf("patient_id and abha_number are required")
	}

	s.linkMu.Lock()
	defer s.linkMu.Unlock()
	s.ensureLinkTransactions()

	transactionID := uuid.NewString()
	expiresAt := time.Now().Add(10 * time.Minute)
	tx := &linkTransaction{
		PatientID: req.PatientID,
		TenantID:  tenantID,
		UserID:    userID,
		ABDMTransaction: &ABDMLinkTransaction{
			TransactionID: transactionID,
			ABHANumber:    req.ABHANumber,
			AuthModes:     []LinkAuthMode{LinkAuthModeMobileOTP, LinkAuthModeAadhaarOTP},
			Status:        "discovered",
			ExpiresAt:     &expiresAt,
		},
	}
	s.linkTransactions[transactionID] = tx

	return &LinkAuthModeResponse{
		TransactionID: transactionID,
		ABHANumber:    req.ABHANumber,
		AuthModes:     tx.ABDMTransaction.AuthModes,
		Status:        tx.ABDMTransaction.Status,
	}, nil
}

func (s *Service) InitiateABHALinkOTP(ctx context.Context, tenantID, userID uuid.UUID, req *InitiateLinkOTPRequest) (*InitiateLinkOTPResponse, error) {
	discovery, err := s.DiscoverLinkAuthModes(ctx, tenantID, userID, &LinkAuthModeRequest{
		PatientID:  req.PatientID,
		ABHANumber: req.ABHANumber,
	})
	if err != nil {
		return nil, err
	}

	s.linkMu.Lock()
	defer s.linkMu.Unlock()
	tx := s.linkTransactions[discovery.TransactionID]
	if !slices.Contains(tx.ABDMTransaction.AuthModes, req.AuthMode) {
		return nil, fmt.Errorf("unsupported auth mode")
	}

	tx.ABDMTransaction.SelectedAuthMode = req.AuthMode
	tx.ABDMTransaction.Status = "otp_requested"

	return &InitiateLinkOTPResponse{
		TransactionID: tx.ABDMTransaction.TransactionID,
		AuthMode:      req.AuthMode,
		Status:        tx.ABDMTransaction.Status,
	}, nil
}

func (s *Service) SubmitABHALinkOTP(_ context.Context, _, _ uuid.UUID, req *SubmitLinkOTPRequest) (*SubmitLinkOTPResponse, error) {
	if req == nil || req.TransactionID == "" || req.OTP == "" {
		return nil, fmt.Errorf("transaction_id and otp are required")
	}

	s.linkMu.Lock()
	defer s.linkMu.Unlock()
	tx, ok := s.linkTransactions[req.TransactionID]
	if !ok {
		return nil, fmt.Errorf("link transaction not found")
	}

	tx.VerifiedOTP = true
	tx.ABDMTransaction.LinkReference = fmt.Sprintf("linkref-%s", req.TransactionID)
	tx.ABDMTransaction.Status = "otp_verified"

	return &SubmitLinkOTPResponse{
		TransactionID: req.TransactionID,
		LinkReference: tx.ABDMTransaction.LinkReference,
		Status:        tx.ABDMTransaction.Status,
	}, nil
}

func (s *Service) ConfirmABHALink(ctx context.Context, tenantID, userID uuid.UUID, req *ConfirmLinkRequest) (*LinkABHAResponse, error) {
	if req == nil || req.TransactionID == "" || req.LinkReference == "" || req.PatientID == uuid.Nil {
		return nil, fmt.Errorf("patient_id, transaction_id, and link_reference are required")
	}

	s.linkMu.Lock()
	tx, ok := s.linkTransactions[req.TransactionID]
	s.linkMu.Unlock()
	if !ok || !tx.VerifiedOTP {
		return nil, fmt.Errorf("link transaction is not ready for confirmation")
	}
	if tx.PatientID != req.PatientID || tx.TenantID != tenantID {
		return nil, fmt.Errorf("link transaction does not match patient context")
	}
	if tx.ABDMTransaction.LinkReference != req.LinkReference {
		return nil, fmt.Errorf("link reference mismatch")
	}

	existing, err := s.repo.GetABHARecordByNumber(ctx, tenantID, tx.ABDMTransaction.ABHANumber)
	if err != nil {
		return nil, err
	}
	if existing != nil && existing.Status == "LINKED" {
		return &LinkABHAResponse{ABHARecord: existing, Status: "ALREADY_LINKED"}, nil
	}

	now := time.Now()
	record := &ABHARecord{
		ID:                uuid.New(),
		TenantID:          tenantID,
		PatientID:         req.PatientID,
		ABHANumber:        tx.ABDMTransaction.ABHANumber,
		ABHAAddress:       tx.ABDMTransaction.ABHANumber + s.config.CMSuffix,
		Status:            "LINKED",
		LinkTransactionID: req.TransactionID,
		LinkReference:     req.LinkReference,
		LinkAuthMethods:   []string{string(tx.ABDMTransaction.SelectedAuthMode)},
		LinkAttemptedAt:   &now,
		LinkedAt:          now,
		LinkedBy:          userID,
		KYCStatus:         "PENDING",
		CreatedAt:         now,
		UpdatedAt:         now,
	}

	if err := s.repo.CreateABHARecord(ctx, record); err != nil {
		return nil, err
	}

	s.linkMu.Lock()
	delete(s.linkTransactions, req.TransactionID)
	s.linkMu.Unlock()

	return &LinkABHAResponse{
		ABHARecord: record,
		Status:     "LINKED",
		Message:    "ABHA linked successfully",
		TXNID:      req.TransactionID,
	}, nil
}
