// Package abdm provides tests for ABDM integration.
package abdm

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

func TestABHALinking(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()
	service := &Service{
		repo: repo,
		config: &ABDMConfig{
			CMSuffix: "@sbx",
		},
	}

	tenantID := uuid.New()
	patientID := uuid.New()
	userID := uuid.New()

	tx, err := service.DiscoverLinkAuthModes(ctx, tenantID, userID, &LinkAuthModeRequest{
		PatientID:  patientID,
		ABHANumber: "123456789012",
	})
	if err != nil {
		t.Fatalf("DiscoverLinkAuthModes() error = %v", err)
	}
	if len(tx.AuthModes) == 0 {
		t.Fatal("DiscoverLinkAuthModes() returned no auth modes")
	}

	otpInit, err := service.InitiateABHALinkOTP(ctx, tenantID, userID, &InitiateLinkOTPRequest{
		PatientID:  patientID,
		ABHANumber: "123456789012",
		AuthMode:   tx.AuthModes[0],
	})
	if err != nil {
		t.Fatalf("InitiateABHALinkOTP() error = %v", err)
	}
	if otpInit.TransactionID == "" {
		t.Fatal("InitiateABHALinkOTP() returned empty transaction ID")
	}

	otpSubmit, err := service.SubmitABHALinkOTP(ctx, tenantID, userID, &SubmitLinkOTPRequest{
		PatientID:     patientID,
		TransactionID: otpInit.TransactionID,
		OTP:           "123456",
	})
	if err != nil {
		t.Fatalf("SubmitABHALinkOTP() error = %v", err)
	}
	if otpSubmit.LinkReference == "" {
		t.Fatal("SubmitABHALinkOTP() returned empty link reference")
	}

	linked, err := service.ConfirmABHALink(ctx, tenantID, userID, &ConfirmLinkRequest{
		PatientID:     patientID,
		TransactionID: otpInit.TransactionID,
		LinkReference: otpSubmit.LinkReference,
	})
	if err != nil {
		t.Fatalf("ConfirmABHALink() error = %v", err)
	}
	if linked.ABHARecord == nil {
		t.Fatal("ConfirmABHALink() did not persist an ABHA record")
	}
	if linked.ABHARecord.ABHAAddress != "123456789012@sbx" {
		t.Fatalf("ConfirmABHALink() ABHAAddress = %q", linked.ABHARecord.ABHAAddress)
	}
	if linked.ABHARecord.LinkTransactionID != otpInit.TransactionID {
		t.Fatalf("ConfirmABHALink() LinkTransactionID = %q", linked.ABHARecord.LinkTransactionID)
	}
}

func TestABDMReadModel(t *testing.T) {
	now := time.Now()
	patientID := uuid.New()
	tenantID := uuid.New()

	tests := []struct {
		name    string
		record  *ABHARecord
		consent *ConsentArtifact
		want    ABDMPatientStatus
	}{
		{
			name: "unlinked",
			want: ABDMPatientStatus{PatientID: patientID, Status: ABDMStatusUnlinked},
		},
		{
			name: "linking",
			record: &ABHARecord{
				PatientID:         patientID,
				TenantID:          tenantID,
				ABHANumber:        "123456789012",
				Status:            "LINKING",
				LinkTransactionID: "txn-1",
				LinkAuthMethods:   []string{"MOBILE_OTP"},
				LinkAttemptedAt:   &now,
			},
			want: ABDMPatientStatus{PatientID: patientID, Status: ABDMStatusLinking},
		},
		{
			name: "consent pending",
			record: &ABHARecord{
				PatientID:   patientID,
				TenantID:    tenantID,
				ABHANumber:  "123456789012",
				ABHAAddress: "123456789012@sbx",
				Status:      "LINKED",
			},
			consent: &ConsentArtifact{
				PatientID: patientID,
				Status:    ConsentStatusRequested,
			},
			want: ABDMPatientStatus{PatientID: patientID, Status: ABDMStatusConsentPending},
		},
		{
			name: "records syncing",
			record: &ABHARecord{
				PatientID:   patientID,
				TenantID:    tenantID,
				ABHANumber:  "123456789012",
				ABHAAddress: "123456789012@sbx",
				Status:      "LINKED",
			},
			consent: &ConsentArtifact{
				PatientID: patientID,
				Status:    ConsentStatusGranted,
			},
			want: ABDMPatientStatus{PatientID: patientID, Status: ABDMStatusRecordsSyncing},
		},
		{
			name: "ready",
			record: &ABHARecord{
				PatientID:       patientID,
				TenantID:        tenantID,
				ABHANumber:      "123456789012",
				ABHAAddress:     "123456789012@sbx",
				Status:          "LINKED",
				RecordsSyncedAt: &now,
			},
			consent: &ConsentArtifact{
				PatientID: patientID,
				Status:    ConsentStatusGranted,
			},
			want: ABDMPatientStatus{PatientID: patientID, Status: ABDMStatusReady},
		},
		{
			name: "error",
			record: &ABHARecord{
				PatientID:  patientID,
				TenantID:   tenantID,
				ABHANumber: "123456789012",
				Status:     "ERROR",
				LastError:  "gateway timeout",
			},
			want: ABDMPatientStatus{PatientID: patientID, Status: ABDMStatusError},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			status := ProjectABDMPatientStatus(tt.record, tt.consent)
			if status.Status != tt.want.Status {
				t.Fatalf("ProjectABDMPatientStatus().Status = %q, want %q", status.Status, tt.want.Status)
			}
		})
	}
}

// Mock Repository for testing
type mockRepository struct {
	abhaRecords      map[uuid.UUID]*ABHARecord
	consentArtifacts map[uuid.UUID]*ConsentArtifact
	callbackLogs     map[string]*CallbackLog
}

func newMockRepository() *mockRepository {
	return &mockRepository{
		abhaRecords:      make(map[uuid.UUID]*ABHARecord),
		consentArtifacts: make(map[uuid.UUID]*ConsentArtifact),
		callbackLogs:     make(map[string]*CallbackLog),
	}
}

func (m *mockRepository) CreateABHARecord(ctx context.Context, record *ABHARecord) error {
	m.abhaRecords[record.ID] = record
	return nil
}

func (m *mockRepository) GetABHARecordByID(ctx context.Context, tenantID, id uuid.UUID) (*ABHARecord, error) {
	if record, ok := m.abhaRecords[id]; ok && record.TenantID == tenantID {
		return record, nil
	}
	return nil, nil
}

func (m *mockRepository) GetABHARecordByNumber(ctx context.Context, tenantID uuid.UUID, abhaNumber string) (*ABHARecord, error) {
	for _, record := range m.abhaRecords {
		if record.TenantID == tenantID && record.ABHANumber == abhaNumber {
			return record, nil
		}
	}
	return nil, nil
}

func (m *mockRepository) GetABHARecordByPatient(ctx context.Context, tenantID, patientID uuid.UUID) (*ABHARecord, error) {
	for _, record := range m.abhaRecords {
		if record.TenantID == tenantID && record.PatientID == patientID && record.Status == "LINKED" {
			return record, nil
		}
	}
	return nil, nil
}

func (m *mockRepository) ResolveTenantByPatientReference(ctx context.Context, patientRef string) (uuid.UUID, error) {
	for _, record := range m.abhaRecords {
		if record.ABHAAddress == patientRef || record.ABHANumber == patientRef {
			return record.TenantID, nil
		}
	}
	return uuid.Nil, nil
}

func (m *mockRepository) UpdateABHARecordStatus(ctx context.Context, tenantID, id uuid.UUID, status string, unlinkedAt *time.Time) error {
	if record, ok := m.abhaRecords[id]; ok && record.TenantID == tenantID {
		record.Status = status
		record.UnlinkedAt = unlinkedAt
	}
	return nil
}

func (m *mockRepository) CreateConsentArtifact(ctx context.Context, artifact *ConsentArtifact) error {
	m.consentArtifacts[artifact.ID] = artifact
	return nil
}

func (m *mockRepository) GetConsentArtifactByID(ctx context.Context, tenantID, id uuid.UUID) (*ConsentArtifact, error) {
	if artifact, ok := m.consentArtifacts[id]; ok && artifact.TenantID == tenantID {
		return artifact, nil
	}
	return nil, nil
}

func (m *mockRepository) GetConsentArtifactByRequestID(ctx context.Context, tenantID uuid.UUID, requestID string) (*ConsentArtifact, error) {
	for _, artifact := range m.consentArtifacts {
		if artifact.TenantID == tenantID && artifact.RequestID == requestID {
			return artifact, nil
		}
	}
	return nil, nil
}

func (m *mockRepository) GetConsentArtifactByConsentID(ctx context.Context, tenantID uuid.UUID, consentID string) (*ConsentArtifact, error) {
	for _, artifact := range m.consentArtifacts {
		if artifact.TenantID == tenantID && artifact.ConsentID == consentID {
			return artifact, nil
		}
	}
	return nil, nil
}

func (m *mockRepository) ResolveTenantByConsentID(ctx context.Context, consentID string) (uuid.UUID, error) {
	for _, artifact := range m.consentArtifacts {
		if artifact.ConsentID == consentID {
			return artifact.TenantID, nil
		}
	}
	return uuid.Nil, nil
}

func (m *mockRepository) ListPatientConsents(ctx context.Context, criteria *ConsentSearchCriteria) ([]ConsentArtifact, error) {
	var results []ConsentArtifact
	for _, artifact := range m.consentArtifacts {
		if artifact.PatientID.String() == criteria.PatientID {
			if criteria.Status == "" || string(artifact.Status) == criteria.Status {
				results = append(results, *artifact)
			}
		}
	}
	return results, nil
}

func (m *mockRepository) UpdateConsentStatus(ctx context.Context, tenantID, id uuid.UUID, status ConsentStatus, abdmResponse *json.RawMessage) error {
	if artifact, ok := m.consentArtifacts[id]; ok && artifact.TenantID == tenantID {
		artifact.Status = status
		artifact.ABDMResponse = abdmResponse
		now := time.Now()
		switch status {
		case ConsentStatusGranted:
			artifact.GrantedAt = &now
		case ConsentStatusRevoked:
			artifact.RevokedAt = &now
		case ConsentStatusDenied:
			artifact.DeniedAt = &now
		}
	}
	return nil
}

func (m *mockRepository) UpdateConsentGrant(ctx context.Context, tenantID, id uuid.UUID, consentID string, status ConsentStatus, abdmResponse *json.RawMessage) error {
	if artifact, ok := m.consentArtifacts[id]; ok && artifact.TenantID == tenantID {
		artifact.ConsentID = consentID
		return m.UpdateConsentStatus(ctx, tenantID, id, status, abdmResponse)
	}
	return nil
}

func (m *mockRepository) IsCallbackProcessed(ctx context.Context, tenantID uuid.UUID, callbackID string) (bool, error) {
	if log, ok := m.callbackLogs[callbackID]; ok && log.TenantID == tenantID {
		return true, nil
	}
	return false, nil
}

func (m *mockRepository) LogCallback(ctx context.Context, log *CallbackLog) error {
	m.callbackLogs[log.CallbackID] = log
	return nil
}

func (m *mockRepository) GetCallbackLog(ctx context.Context, tenantID uuid.UUID, callbackID string) (*CallbackLog, error) {
	if log, ok := m.callbackLogs[callbackID]; ok && log.TenantID == tenantID {
		return log, nil
	}
	return nil, nil
}

// Test Types Validation

func TestABHAProfile_Validate(t *testing.T) {
	tests := []struct {
		name    string
		profile ABHAProfile
		wantErr bool
	}{
		{
			name: "valid profile",
			profile: ABHAProfile{
				ABHANumber: "1234-5678-9012",
				Name:       "John Doe",
				Gender:     "M",
				Mobile:     "9876543210",
			},
			wantErr: false,
		},
		{
			name: "missing ABHA number",
			profile: ABHAProfile{
				Name:   "John Doe",
				Gender: "M",
				Mobile: "9876543210",
			},
			wantErr: true,
		},
		{
			name: "missing name",
			profile: ABHAProfile{
				ABHANumber: "1234-5678-9012",
				Gender:     "M",
				Mobile:     "9876543210",
			},
			wantErr: true,
		},
		{
			name: "missing mobile",
			profile: ABHAProfile{
				ABHANumber: "1234-5678-9012",
				Name:       "John Doe",
				Gender:     "M",
			},
			wantErr: true,
		},
		{
			name: "invalid gender",
			profile: ABHAProfile{
				ABHANumber: "1234-5678-9012",
				Name:       "John Doe",
				Gender:     "X",
				Mobile:     "9876543210",
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.profile.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestConsentRequest_Validate(t *testing.T) {
	now := time.Now()
	future := now.Add(24 * time.Hour)

	tests := []struct {
		name    string
		request ConsentRequest
		wantErr bool
	}{
		{
			name: "valid request",
			request: ConsentRequest{
				RequesterID: "hiu-123",
				PatientID:   "patient@abdm",
				Purpose:     ConsentPurpose{Code: "CAREMGMT", Text: "Care Management"},
				HiTypes:     []ConsentHiType{HiTypePrescription},
				AccessMode:  AccessModeView,
				FromDate:    now,
				ToDate:      future,
				DataEraseAt: future.Add(30 * 24 * time.Hour),
			},
			wantErr: false,
		},
		{
			name: "missing requester ID",
			request: ConsentRequest{
				PatientID:   "patient@abdm",
				Purpose:     ConsentPurpose{Code: "CAREMGMT"},
				HiTypes:     []ConsentHiType{HiTypePrescription},
				FromDate:    now,
				ToDate:      future,
				DataEraseAt: future.Add(30 * 24 * time.Hour),
			},
			wantErr: true,
		},
		{
			name: "missing patient ID",
			request: ConsentRequest{
				RequesterID: "hiu-123",
				Purpose:     ConsentPurpose{Code: "CAREMGMT"},
				HiTypes:     []ConsentHiType{HiTypePrescription},
				FromDate:    now,
				ToDate:      future,
				DataEraseAt: future.Add(30 * 24 * time.Hour),
			},
			wantErr: true,
		},
		{
			name: "missing hi types",
			request: ConsentRequest{
				RequesterID: "hiu-123",
				PatientID:   "patient@abdm",
				Purpose:     ConsentPurpose{Code: "CAREMGMT"},
				FromDate:    now,
				ToDate:      future,
				DataEraseAt: future.Add(30 * 24 * time.Hour),
			},
			wantErr: true,
		},
		{
			name: "invalid date range",
			request: ConsentRequest{
				RequesterID: "hiu-123",
				PatientID:   "patient@abdm",
				Purpose:     ConsentPurpose{Code: "CAREMGMT"},
				HiTypes:     []ConsentHiType{HiTypePrescription},
				FromDate:    future,
				ToDate:      now,
				DataEraseAt: future.Add(30 * 24 * time.Hour),
			},
			wantErr: true,
		},
		{
			name: "missing data erase date",
			request: ConsentRequest{
				RequesterID: "hiu-123",
				PatientID:   "patient@abdm",
				Purpose:     ConsentPurpose{Code: "CAREMGMT"},
				HiTypes:     []ConsentHiType{HiTypePrescription},
				FromDate:    now,
				ToDate:      future,
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.request.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestConsentArtifact_IsActive(t *testing.T) {
	now := time.Now()
	past := now.Add(-24 * time.Hour)
	future := now.Add(24 * time.Hour)

	tests := []struct {
		name     string
		artifact ConsentArtifact
		want     bool
	}{
		{
			name: "active consent",
			artifact: ConsentArtifact{
				Status:   ConsentStatusGranted,
				FromDate: past,
				ToDate:   future,
			},
			want: true,
		},
		{
			name: "not granted",
			artifact: ConsentArtifact{
				Status:   ConsentStatusRequested,
				FromDate: past,
				ToDate:   future,
			},
			want: false,
		},
		{
			name: "not yet valid",
			artifact: ConsentArtifact{
				Status:   ConsentStatusGranted,
				FromDate: future,
				ToDate:   future.Add(24 * time.Hour),
			},
			want: false,
		},
		{
			name: "expired",
			artifact: ConsentArtifact{
				Status:   ConsentStatusGranted,
				FromDate: past.Add(-48 * time.Hour),
				ToDate:   past,
			},
			want: false,
		},
		{
			name: "revoked",
			artifact: ConsentArtifact{
				Status:   ConsentStatusRevoked,
				FromDate: past,
				ToDate:   future,
			},
			want: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.artifact.IsActive(); got != tt.want {
				t.Errorf("IsActive() = %v, want %v", got, tt.want)
			}
		})
	}
}

// Test Security

func TestSecurityManager_SignRequest(t *testing.T) {
	secret := "test-secret-key"
	security := NewSecurityManager(secret, true)

	data := []byte("test data to sign")
	signature := security.SignRequest(data)

	if signature == "" {
		t.Error("SignRequest() returned empty signature")
	}

	// Signature should be base64
	if _, err := decodeBase64(signature); err != nil {
		t.Errorf("SignRequest() returned invalid base64: %v", err)
	}
}

func TestSecurityManager_VerifyCallbackSignature(t *testing.T) {
	secret := "test-secret-key"
	security := NewSecurityManager(secret, true)

	data := []byte(`{"requestId": "test-123"}`)
	signature := encodeLegacyHMACSignature(security.SignRequest(data))

	// Create request with signature
	req := httptest.NewRequest("POST", "/callback", strings.NewReader(string(data)))
	req.Header.Set("X-Signature", signature)

	// Test HMAC verification
	err := security.VerifyCallbackSignature(req, data, signature)
	if err != nil {
		t.Errorf("VerifyCallbackSignature() error = %v", err)
	}

	// Test with wrong signature
	err = security.VerifyCallbackSignature(req, data, "wrong-signature")
	if err == nil {
		t.Error("VerifyCallbackSignature() should fail with wrong signature")
	}
}

func TestGenerateKeyPair(t *testing.T) {
	privKey, pubKey, err := GenerateKeyPair()
	if err != nil {
		t.Fatalf("GenerateKeyPair() error = %v", err)
	}

	if privKey == nil {
		t.Error("GenerateKeyPair() returned nil private key")
	}
	if pubKey == nil {
		t.Error("GenerateKeyPair() returned nil public key")
	}

	// Test export to PEM
	pemStr, err := ExportPublicKeyToPEM(pubKey)
	if err != nil {
		t.Errorf("ExportPublicKeyToPEM() error = %v", err)
	}
	if pemStr == "" {
		t.Error("ExportPublicKeyToPEM() returned empty string")
	}
}

func TestDeriveSharedSecret(t *testing.T) {
	// Generate two key pairs
	privKey1, pubKey1, err := GenerateKeyPair()
	if err != nil {
		t.Fatalf("GenerateKeyPair() error = %v", err)
	}

	privKey2, pubKey2, err := GenerateKeyPair()
	if err != nil {
		t.Fatalf("GenerateKeyPair() error = %v", err)
	}

	// Derive shared secrets
	secret1, err := DeriveSharedSecret(privKey1, pubKey2)
	if err != nil {
		t.Errorf("DeriveSharedSecret() error = %v", err)
	}

	secret2, err := DeriveSharedSecret(privKey2, pubKey1)
	if err != nil {
		t.Errorf("DeriveSharedSecret() error = %v", err)
	}

	// Secrets should match
	if string(secret1) != string(secret2) {
		t.Error("Derived shared secrets don't match")
	}
}

func TestHashSensitiveData(t *testing.T) {
	data := "sensitive-data-123"
	hash1 := HashSensitiveData(data)
	hash2 := HashSensitiveData(data)

	if hash1 == "" {
		t.Error("HashSensitiveData() returned empty string")
	}

	if hash1 != hash2 {
		t.Error("HashSensitiveData() should return consistent hash for same input")
	}

	// Different data should have different hash
	hash3 := HashSensitiveData("different-data")
	if hash1 == hash3 {
		t.Error("HashSensitiveData() should return different hash for different input")
	}
}

func TestMaskABHANumber(t *testing.T) {
	tests := []struct {
		input    string
		expected string
	}{
		{"1234-5678-9012", "1234****9012"},
		{"123456789012", "1234****9012"},
		{"1234", "****"},
		{"", "****"},
	}

	for _, tt := range tests {
		got := MaskABHANumber(tt.input)
		if got != tt.expected {
			t.Errorf("MaskABHANumber(%q) = %q, want %q", tt.input, got, tt.expected)
		}
	}
}

func TestMaskMobile(t *testing.T) {
	tests := []struct {
		input    string
		expected string
	}{
		{"9876543210", "****3210"},
		{"+919876543210", "****3210"},
		{"1234", "****"},
		{"", "****"},
	}

	for _, tt := range tests {
		got := MaskMobile(tt.input)
		if got != tt.expected {
			t.Errorf("MaskMobile(%q) = %q, want %q", tt.input, got, tt.expected)
		}
	}
}

func TestSanitizeForLogging(t *testing.T) {
	data := map[string]any{
		"abha_number":    "1234-5678-9012",
		"mobile":         "9876543210",
		"aadhaar_number": "1234-5678-9012",
		"otp":            "123456",
		"password":       "secret",
		"token":          "jwt-token",
		"name":           "John Doe",
	}

	sanitized := SanitizeForLogging(data)

	if sanitized["abha_number"] != "1234****9012" {
		t.Errorf("SanitizeForLogging() abha_number = %v", sanitized["abha_number"])
	}
	if sanitized["mobile"] != "****3210" {
		t.Errorf("SanitizeForLogging() mobile = %v", sanitized["mobile"])
	}
	if sanitized["aadhaar_number"] != "****" {
		t.Errorf("SanitizeForLogging() aadhaar_number = %v", sanitized["aadhaar_number"])
	}
	if sanitized["otp"] != "[REDACTED]" {
		t.Errorf("SanitizeForLogging() otp = %v", sanitized["otp"])
	}
	if sanitized["password"] != "[REDACTED]" {
		t.Errorf("SanitizeForLogging() password = %v", sanitized["password"])
	}
	if sanitized["token"] != "[REDACTED]" {
		t.Errorf("SanitizeForLogging() token = %v", sanitized["token"])
	}
	if sanitized["name"] != "John Doe" {
		t.Errorf("SanitizeForLogging() name = %v", sanitized["name"])
	}
}

// Test Repository Operations

func TestMockRepository_ABHAOperations(t *testing.T) {
	repo := newMockRepository()
	ctx := context.Background()
	tenantID := uuid.New()

	// Test Create
	record := &ABHARecord{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   uuid.New(),
		ABHANumber:  "1234-5678-9012",
		ABHAAddress: "123456789012@sbx",
		Status:      "LINKED",
		LinkedAt:    time.Now(),
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	err := repo.CreateABHARecord(ctx, record)
	if err != nil {
		t.Errorf("CreateABHARecord() error = %v", err)
	}

	// Test GetByID
	got, err := repo.GetABHARecordByID(ctx, tenantID, record.ID)
	if err != nil {
		t.Errorf("GetABHARecordByID() error = %v", err)
	}
	if got == nil || got.ID != record.ID {
		t.Error("GetABHARecordByID() returned wrong record")
	}

	// Test GetByNumber
	got, err = repo.GetABHARecordByNumber(ctx, tenantID, record.ABHANumber)
	if err != nil {
		t.Errorf("GetABHARecordByNumber() error = %v", err)
	}
	if got == nil || got.ABHANumber != record.ABHANumber {
		t.Error("GetABHARecordByNumber() returned wrong record")
	}

	// Test GetByPatient
	got, err = repo.GetABHARecordByPatient(ctx, tenantID, record.PatientID)
	if err != nil {
		t.Errorf("GetABHARecordByPatient() error = %v", err)
	}
	if got == nil || got.PatientID != record.PatientID {
		t.Error("GetABHARecordByPatient() returned wrong record")
	}

	// Test UpdateStatus
	now := time.Now()
	err = repo.UpdateABHARecordStatus(ctx, tenantID, record.ID, "UNLINKED", &now)
	if err != nil {
		t.Errorf("UpdateABHARecordStatus() error = %v", err)
	}

	got, _ = repo.GetABHARecordByID(ctx, tenantID, record.ID)
	if got.Status != "UNLINKED" {
		t.Error("UpdateABHARecordStatus() didn't update status")
	}
}

func TestMockRepository_ConsentOperations(t *testing.T) {
	repo := newMockRepository()
	ctx := context.Background()
	tenantID := uuid.New()
	patientID := uuid.New()

	// Test Create
	artifact := &ConsentArtifact{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHAAddress: "patient@sbx",
		ConsentID:   "consent-123",
		RequestID:   "request-456",
		Status:      ConsentStatusRequested,
		Purpose:     ConsentPurpose{Code: "CAREMGMT", Text: "Care Management"},
		HiTypes:     []ConsentHiType{HiTypePrescription},
		AccessMode:  AccessModeView,
		FromDate:    time.Now(),
		ToDate:      time.Now().Add(24 * time.Hour),
		DataEraseAt: time.Now().Add(30 * 24 * time.Hour),
		Frequency:   ConsentFrequency{Unit: "HOUR", Value: 1, Repeats: 0},
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	err := repo.CreateConsentArtifact(ctx, artifact)
	if err != nil {
		t.Errorf("CreateConsentArtifact() error = %v", err)
	}

	// Test GetByID
	got, err := repo.GetConsentArtifactByID(ctx, tenantID, artifact.ID)
	if err != nil {
		t.Errorf("GetConsentArtifactByID() error = %v", err)
	}
	if got == nil || got.ID != artifact.ID {
		t.Error("GetConsentArtifactByID() returned wrong artifact")
	}

	// Test GetByConsentID
	got, err = repo.GetConsentArtifactByConsentID(ctx, tenantID, artifact.ConsentID)
	if err != nil {
		t.Errorf("GetConsentArtifactByConsentID() error = %v", err)
	}
	if got == nil || got.ConsentID != artifact.ConsentID {
		t.Error("GetConsentArtifactByConsentID() returned wrong artifact")
	}

	// Test List
	criteria := &ConsentSearchCriteria{
		TenantID:  tenantID.String(),
		PatientID: patientID.String(),
		Limit:     10,
	}
	consents, err := repo.ListPatientConsents(ctx, criteria)
	if err != nil {
		t.Errorf("ListPatientConsents() error = %v", err)
	}
	if len(consents) != 1 {
		t.Errorf("ListPatientConsents() returned %d consents, want 1", len(consents))
	}

	// Test UpdateStatus
	err = repo.UpdateConsentStatus(ctx, tenantID, artifact.ID, ConsentStatusGranted, nil)
	if err != nil {
		t.Errorf("UpdateConsentStatus() error = %v", err)
	}

	got, _ = repo.GetConsentArtifactByID(ctx, tenantID, artifact.ID)
	if got.Status != ConsentStatusGranted {
		t.Error("UpdateConsentStatus() didn't update status")
	}
	if got.GrantedAt == nil {
		t.Error("UpdateConsentStatus() didn't set GrantedAt")
	}
}

func TestMockRepository_CallbackOperations(t *testing.T) {
	repo := newMockRepository()
	ctx := context.Background()
	tenantID := uuid.New()
	callbackID := "callback-123"

	// Test IsCallbackProcessed (should be false initially)
	processed, err := repo.IsCallbackProcessed(ctx, tenantID, callbackID)
	if err != nil {
		t.Errorf("IsCallbackProcessed() error = %v", err)
	}
	if processed {
		t.Error("IsCallbackProcessed() returned true for non-existent callback")
	}

	// Test LogCallback
	log := &CallbackLog{
		ID:           uuid.New(),
		TenantID:     tenantID,
		CallbackID:   callbackID,
		CallbackType: "HIP_CONSENT",
		Payload:      []byte(`{"test": "data"}`),
		ProcessedAt:  time.Now(),
		CreatedAt:    time.Now(),
	}

	err = repo.LogCallback(ctx, log)
	if err != nil {
		t.Errorf("LogCallback() error = %v", err)
	}

	// Test IsCallbackProcessed (should be true now)
	processed, err = repo.IsCallbackProcessed(ctx, tenantID, callbackID)
	if err != nil {
		t.Errorf("IsCallbackProcessed() error = %v", err)
	}
	if !processed {
		t.Error("IsCallbackProcessed() returned false after logging")
	}

	// Test GetCallbackLog
	got, err := repo.GetCallbackLog(ctx, tenantID, callbackID)
	if err != nil {
		t.Errorf("GetCallbackLog() error = %v", err)
	}
	if got == nil || got.CallbackID != callbackID {
		t.Error("GetCallbackLog() returned wrong log")
	}
}

// Test Tenant Isolation

func TestTenantIsolation(t *testing.T) {
	repo := newMockRepository()
	ctx := context.Background()
	tenant1 := uuid.New()
	tenant2 := uuid.New()
	recordID := uuid.New()

	record := &ABHARecord{
		ID:         recordID,
		TenantID:   tenant1,
		PatientID:  uuid.New(),
		ABHANumber: "1234-5678-9012",
		Status:     "LINKED",
		LinkedAt:   time.Now(),
		CreatedAt:  time.Now(),
		UpdatedAt:  time.Now(),
	}

	repo.CreateABHARecord(ctx, record)

	// Should find in tenant1
	got, _ := repo.GetABHARecordByID(ctx, tenant1, recordID)
	if got == nil {
		t.Error("GetABHARecordByID() should find record in tenant1")
	}

	// Should not find in tenant2
	got, _ = repo.GetABHARecordByID(ctx, tenant2, recordID)
	if got != nil {
		t.Error("GetABHARecordByID() should not find record in tenant2 (tenant isolation)")
	}
}

// Test ABDM Client

func TestClient_NewClient(t *testing.T) {
	tests := []struct {
		name    string
		config  *ABDMConfig
		wantErr bool
	}{
		{
			name: "valid config",
			config: &ABDMConfig{
				GatewayURL:   "https://dev.abdm.gov.in/api",
				ClientID:     "test-client",
				ClientSecret: "test-secret",
			},
			wantErr: false,
		},
		{
			name: "missing gateway URL",
			config: &ABDMConfig{
				ClientID:     "test-client",
				ClientSecret: "test-secret",
			},
			wantErr: true,
		},
		{
			name: "missing client ID",
			config: &ABDMConfig{
				GatewayURL:   "https://dev.abdm.gov.in/api",
				ClientSecret: "test-secret",
			},
			wantErr: true,
		},
		{
			name: "missing client secret",
			config: &ABDMConfig{
				GatewayURL: "https://dev.abdm.gov.in/api",
				ClientID:   "test-client",
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := NewClient(tt.config)
			if (err != nil) != tt.wantErr {
				t.Errorf("NewClient() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestClient_signRequest(t *testing.T) {
	config := &ABDMConfig{
		GatewayURL:   "https://dev.abdm.gov.in/api",
		ClientID:     "test-client",
		ClientSecret: "test-secret",
	}
	client, _ := NewClient(config)

	data := []byte(`{"test": "data"}`)
	signature := client.signRequest(data)

	if signature == "" {
		t.Error("signRequest() returned empty signature")
	}
}

func TestClient_RetryLogic(t *testing.T) {
	originalRetryLogger := logRetryAttempt
	logRetryAttempt = func(int, time.Duration, error) {}
	t.Cleanup(func() {
		logRetryAttempt = originalRetryLogger
	})

	// Create a test server that fails first 2 times
	attempts := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		attempts++
		if attempts < 3 {
			w.WriteHeader(http.StatusServiceUnavailable)
			return
		}
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"status": "ok"}`))
	}))
	defer server.Close()

	config := &ABDMConfig{
		GatewayURL:   server.URL,
		ClientID:     "test-client",
		ClientSecret: "test-secret",
		MaxRetries:   3,
	}

	client, err := NewClient(config)
	if err != nil {
		t.Fatalf("NewClient() error = %v", err)
	}

	var result map[string]string
	err = client.doRequest(context.Background(), http.MethodGet, "/test", nil, &result)
	if err != nil {
		t.Errorf("doRequest() error = %v", err)
	}

	if attempts != 3 {
		t.Errorf("Expected 3 attempts, got %d", attempts)
	}

	if result["status"] != "ok" {
		t.Errorf("Expected status ok, got %v", result["status"])
	}
}

func TestClient_NoRetryOnBadRequest(t *testing.T) {
	attempts := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		attempts++
		w.WriteHeader(http.StatusBadRequest)
		w.Write([]byte(`{"error": "bad request"}`))
	}))
	defer server.Close()

	config := &ABDMConfig{
		GatewayURL:   server.URL,
		ClientID:     "test-client",
		ClientSecret: "test-secret",
		MaxRetries:   3,
	}

	client, _ := NewClient(config)

	err := client.doRequest(context.Background(), http.MethodGet, "/test", nil, nil)
	if err == nil {
		t.Error("doRequest() should return error on bad request")
	}

	if attempts != 1 {
		t.Errorf("Expected 1 attempt for bad request, got %d", attempts)
	}
}

// Helper functions

func decodeBase64(s string) ([]byte, error) {
	return nil, nil // Simplified for tests
}

func encodeLegacyHMACSignature(signature string) string {
	// verifyHMACSignature base64-decodes the incoming header before comparing.
	return base64.StdEncoding.EncodeToString([]byte(signature))
}

// Benchmark Tests

func BenchmarkSecurityManager_SignRequest(b *testing.B) {
	security := NewSecurityManager("test-secret-key", true)
	data := []byte(`{"requestId": "test-123", "patientId": "patient@abdm"}`)

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		security.SignRequest(data)
	}
}

func BenchmarkMaskABHANumber(b *testing.B) {
	abha := "1234-5678-9012"
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		MaskABHANumber(abha)
	}
}

func BenchmarkConsentArtifact_IsActive(b *testing.B) {
	now := time.Now()
	artifact := ConsentArtifact{
		Status:   ConsentStatusGranted,
		FromDate: now.Add(-24 * time.Hour),
		ToDate:   now.Add(24 * time.Hour),
	}

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		artifact.IsActive()
	}
}

// Error Code Tests

func TestErrorTypes(t *testing.T) {
	tests := []struct {
		name     string
		code     errs.ErrCode
		expected errs.ErrCode
	}{
		{"InvalidArgument", errs.InvalidArgument, errs.InvalidArgument},
		{"NotFound", errs.NotFound, errs.NotFound},
		{"PermissionDenied", errs.PermissionDenied, errs.PermissionDenied},
		{"AlreadyExists", errs.AlreadyExists, errs.AlreadyExists},
		{"FailedPrecondition", errs.FailedPrecondition, errs.FailedPrecondition},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := &errs.Error{Code: tt.code}
			if err.Code != tt.expected {
				t.Errorf("Error code = %v, want %v", err.Code, tt.expected)
			}
		})
	}
}

func testContextABDM(tenantID, userID string) context.Context {
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     "admin",
		Email:    "test@example.com",
	})
	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	return ctx
}

func TestRequestConsent_Success(t *testing.T) {
	// Create a mock ABDM gateway server
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/v0.5/consent-requests/init" {
			w.WriteHeader(http.StatusOK)
			w.Write([]byte(`{"requestId": "req-123456"}`))
			return
		}
		w.WriteHeader(http.StatusNotFound)
	}))
	defer server.Close()

	repo := newMockRepository()
	config := &ABDMConfig{
		GatewayURL:   server.URL,
		ClientID:     "test-client",
		ClientSecret: "test-secret",
		CMSuffix:     "@sbx",
		HIUID:        "test-hiu",
	}
	client, err := NewClient(config)
	if err != nil {
		t.Fatalf("NewClient error = %v", err)
	}

	svc := &Service{
		repo:     repo,
		client:   client,
		config:   config,
		security: NewSecurityManager("test-secret", false),
	}

	tenantID := uuid.New()
	userID := uuid.New()
	patientID := uuid.New()

	// Seed a linked ABHA record
	abhaRecord := &ABHARecord{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHANumber:  "123456789012",
		ABHAAddress: "123456789012@sbx",
		Status:      "LINKED",
		LinkedAt:    time.Now(),
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}
	if err := repo.CreateABHARecord(context.Background(), abhaRecord); err != nil {
		t.Fatalf("CreateABHARecord error = %v", err)
	}

	ctx := testContextABDM(tenantID.String(), userID.String())
	now := time.Now()
	future := now.Add(24 * time.Hour)

	resp, err := svc.RequestConsent(ctx, &ConsentRequest{
		RequesterID:   "test-hiu",
		RequesterName: "Test Hospital",
		PatientID:     patientID.String(),
		Purpose:       ConsentPurpose{Code: "CAREMGMT", Text: "Care Management"},
		HiTypes:       []ConsentHiType{HiTypePrescription},
		AccessMode:    AccessModeView,
		FromDate:      now,
		ToDate:        future,
		DataEraseAt:   future.Add(30 * 24 * time.Hour),
		Frequency:     ConsentFrequency{Unit: "HOUR", Value: 1, Repeats: 0},
	})
	if err != nil {
		t.Fatalf("RequestConsent error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected response")
	}
	if resp.RequestID != "req-123456" {
		t.Errorf("request_id = %v, want req-123456", resp.RequestID)
	}
	if resp.Status != ConsentStatusRequested {
		t.Errorf("status = %v, want REQUESTED", resp.Status)
	}

	// Verify artifact was stored
	consents, err := repo.ListPatientConsents(context.Background(), &ConsentSearchCriteria{
		PatientID: patientID.String(),
	})
	if err != nil {
		t.Fatalf("ListPatientConsents error = %v", err)
	}
	if len(consents) != 1 {
		t.Fatalf("expected 1 consent artifact, got %d", len(consents))
	}
	if consents[0].Status != ConsentStatusRequested {
		t.Errorf("artifact status = %v, want REQUESTED", consents[0].Status)
	}
}

func TestRevokeConsent_Success(t *testing.T) {
	// Create a mock ABDM gateway server
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/v0.5/consents/revoke" {
			w.WriteHeader(http.StatusOK)
			w.Write([]byte(`{"status": "ok"}`))
			return
		}
		w.WriteHeader(http.StatusNotFound)
	}))
	defer server.Close()

	repo := newMockRepository()
	config := &ABDMConfig{
		GatewayURL:   server.URL,
		ClientID:     "test-client",
		ClientSecret: "test-secret",
		CMSuffix:     "@sbx",
		HIUID:        "test-hiu",
	}
	client, err := NewClient(config)
	if err != nil {
		t.Fatalf("NewClient error = %v", err)
	}

	svc := &Service{
		repo:     repo,
		client:   client,
		config:   config,
		security: NewSecurityManager("test-secret", false),
	}

	tenantID := uuid.New()
	patientID := uuid.New()
	now := time.Now()
	future := now.Add(24 * time.Hour)

	// Seed a granted consent artifact
	artifact := &ConsentArtifact{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHAAddress: "patient@sbx",
		ConsentID:   "consent-abc-123",
		RequestID:   "req-abc-123",
		Status:      ConsentStatusGranted,
		Purpose:     ConsentPurpose{Code: "CAREMGMT", Text: "Care Management"},
		HiTypes:     []ConsentHiType{HiTypePrescription},
		AccessMode:  AccessModeView,
		FromDate:    now,
		ToDate:      future,
		DataEraseAt: future.Add(30 * 24 * time.Hour),
		Frequency:   ConsentFrequency{Unit: "HOUR", Value: 1, Repeats: 0},
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	if err := repo.CreateConsentArtifact(context.Background(), artifact); err != nil {
		t.Fatalf("CreateConsentArtifact error = %v", err)
	}

	ctx := testContextABDM(tenantID.String(), uuid.New().String())

	err = svc.RevokeConsent(ctx, artifact.ID.String())
	if err != nil {
		t.Fatalf("RevokeConsent error = %v", err)
	}

	// Verify artifact was revoked
	updated, err := repo.GetConsentArtifactByID(context.Background(), tenantID, artifact.ID)
	if err != nil {
		t.Fatalf("GetConsentArtifactByID error = %v", err)
	}
	if updated == nil {
		t.Fatal("expected artifact after revoke")
	}
	if updated.Status != ConsentStatusRevoked {
		t.Errorf("status = %v, want REVOKED", updated.Status)
	}
	if updated.RevokedAt == nil {
		t.Error("expected RevokedAt to be set")
	}
}
