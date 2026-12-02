package abdm

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

func TestHandleHIPConsent_ResolvesTenantAndTransitionsConsent(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()
	tenantID := uuid.New()
	patientID := uuid.New()
	artifactID := uuid.New()

	repo.abhaRecords[uuid.New()] = &ABHARecord{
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
	repo.consentArtifacts[artifactID] = &ConsentArtifact{
		ID:          artifactID,
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHAAddress: "123456789012@sbx",
		RequestID:   "consent-request-1",
		Status:      ConsentStatusRequested,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	service := &Service{
		repo:     repo,
		security: NewSecurityManager("secret", false),
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
	}

	payload := HIPConsentRequest{
		RequestID: "consent-request-1",
		Timestamp: time.Now().UTC(),
		Consent: ConsentDetail{
			ConsentID: "consent-granted-1",
			Patient: PatientReference{
				ID: "123456789012@sbx",
			},
			HIU: HIUReference{ID: "hiu-1"},
			HIP: &HIPReference{ID: "hip-1"},
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", bytes.NewReader(body))
	if err := service.HandleHIPConsent(ctx, req); err != nil {
		t.Fatalf("HandleHIPConsent() error = %v", err)
	}

	log := repo.callbackLogs[payload.RequestID]
	if log == nil {
		t.Fatalf("expected callback log for %q", payload.RequestID)
	}
	if log.TenantID != tenantID {
		t.Fatalf("callback tenant = %s, want %s", log.TenantID, tenantID)
	}

	artifact := repo.consentArtifacts[artifactID]
	if artifact.Status != ConsentStatusGranted {
		t.Fatalf("consent status = %s, want %s", artifact.Status, ConsentStatusGranted)
	}
	if artifact.ConsentID != payload.Consent.ConsentID {
		t.Fatalf("consent ID = %q, want %q", artifact.ConsentID, payload.Consent.ConsentID)
	}
}

func TestHandleHIPDataRequest_DeduplicatesAndKeepsTenantScope(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()
	tenantID := uuid.New()
	patientID := uuid.New()
	consentID := "consent-active-1"

	repo.abhaRecords[uuid.New()] = &ABHARecord{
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
	repo.consentArtifacts[uuid.New()] = &ConsentArtifact{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHAAddress: "123456789012@sbx",
		ConsentID:   consentID,
		RequestID:   "consent-request-2",
		Status:      ConsentStatusGranted,
		FromDate:    time.Now().Add(-1 * time.Hour),
		ToDate:      time.Now().Add(1 * time.Hour),
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	service := &Service{
		repo:     repo,
		security: NewSecurityManager("secret", false),
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
		client: &Client{
			config: &ABDMConfig{
				ClientID:       "client-id",
				ClientSecret:   "client-secret",
				RequestTimeout: 2 * time.Second,
			},
		},
	}

	pushServer := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusAccepted)
	}))
	defer pushServer.Close()
	service.client.httpClient = pushServer.Client()

	_, remotePublicKey, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair() error = %v", err)
	}

	payload := HIPDataRequest{
		RequestID:     "callback-hip-data-1",
		TransactionID: "txn-hip-data-1",
		ConsentID:     consentID,
		Timestamp:     time.Now().UTC(),
		HIRequest: HIRequest{
			DataPushURL: pushServer.URL + "/health-information/data/push",
			KeyMaterial: &KeyMaterial{
				CryptoAlg: "ECDH",
				Curve:     "Curve25519",
				DHPublicKey: DHPublicKey{
					Expiry:     time.Now().Add(10 * time.Minute).UTC(),
					Parameters: "Curve25519/32byteBase64",
					KeyValue:   base64.StdEncoding.EncodeToString(remotePublicKey),
				},
				Nonce: base64.StdEncoding.EncodeToString([]byte("12345678901234567890")),
			},
			Consent: ConsentDetail{
				ConsentID: consentID,
				Patient: PatientReference{
					ID: "123456789012@sbx",
				},
				HIU: HIUReference{ID: "hiu-1"},
				HIP: &HIPReference{ID: "hip-1"},
			},
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	req := httptest.NewRequest("POST", "/abdm/callback/hip/data", bytes.NewReader(body))
	resp, err := service.HandleHIPDataRequest(ctx, req)
	if err != nil {
		t.Fatalf("HandleHIPDataRequest() error = %v", err)
	}
	if resp.Status != "OK" {
		t.Fatalf("response status = %q, want OK", resp.Status)
	}
	if len(repo.callbackLogs) != 1 {
		t.Fatalf("callback log count = %d, want 1", len(repo.callbackLogs))
	}
	if repo.callbackLogs[payload.RequestID].TenantID != tenantID {
		t.Fatalf("callback tenant = %s, want %s", repo.callbackLogs[payload.RequestID].TenantID, tenantID)
	}

	req = httptest.NewRequest("POST", "/abdm/callback/hip/data", bytes.NewReader(body))
	resp, err = service.HandleHIPDataRequest(ctx, req)
	if err != nil {
		t.Fatalf("HandleHIPDataRequest() duplicate error = %v", err)
	}
	if resp.Status != "OK" {
		t.Fatalf("duplicate response status = %q, want OK", resp.Status)
	}
	if len(repo.callbackLogs) != 1 {
		t.Fatalf("callback log count after duplicate = %d, want 1", len(repo.callbackLogs))
	}
}

func TestHandleHIUNotify_ResolvesConsentTenantAndUpdatesStatus(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()
	tenantID := uuid.New()
	patientID := uuid.New()
	artifactID := uuid.New()

	repo.abhaRecords[uuid.New()] = &ABHARecord{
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
	repo.consentArtifacts[artifactID] = &ConsentArtifact{
		ID:          artifactID,
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHAAddress: "123456789012@sbx",
		ConsentID:   "consent-granted-2",
		RequestID:   "consent-request-3",
		Status:      ConsentStatusRequested,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	service := &Service{
		repo:     repo,
		security: NewSecurityManager("secret", false),
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
	}

	payload := HIUNotifyRequest{
		RequestID: "callback-hiu-notify-1",
		Timestamp: time.Now().UTC(),
		Notification: NotificationData{
			ConsentID:     "consent-granted-2",
			TransactionID: "txn-hiu-1",
			DoneAt:        time.Now().UTC(),
			Status:        ConsentStatusGranted,
			Notifier: NotifierRef{
				Type: "HIP",
				ID:   "hip-1",
			},
			ConsentDetail: &ConsentDetail{
				ConsentID: "consent-granted-2",
				Patient: PatientReference{
					ID: "123456789012@sbx",
				},
				HIU: HIUReference{ID: "hiu-1"},
				HIP: &HIPReference{ID: "hip-1"},
			},
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	req := httptest.NewRequest("POST", "/abdm/callback/hiu/notify", bytes.NewReader(body))
	if err := service.HandleHIUNotify(ctx, req); err != nil {
		t.Fatalf("HandleHIUNotify() error = %v", err)
	}

	log := repo.callbackLogs[payload.RequestID]
	if log == nil {
		t.Fatalf("expected callback log for %q", payload.RequestID)
	}
	if log.TenantID != tenantID {
		t.Fatalf("callback tenant = %s, want %s", log.TenantID, tenantID)
	}

	artifact := repo.consentArtifacts[artifactID]
	if artifact.Status != ConsentStatusGranted {
		t.Fatalf("consent status = %s, want %s", artifact.Status, ConsentStatusGranted)
	}
}

func TestHandleHIPConsent_ValidHMAC_SucceedsWithVerificationEnabled(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()
	tenantID := uuid.New()
	patientID := uuid.New()
	artifactID := uuid.New()

	repo.abhaRecords[uuid.New()] = &ABHARecord{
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
	repo.consentArtifacts[artifactID] = &ConsentArtifact{
		ID:          artifactID,
		TenantID:    tenantID,
		PatientID:   patientID,
		ABHAAddress: "123456789012@sbx",
		RequestID:   "consent-verify-1",
		Status:      ConsentStatusRequested,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	security := NewSecurityManager("test-secret", true)
	service := &Service{
		repo:     repo,
		security: security,
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
	}

	payload := HIPConsentRequest{
		RequestID: "consent-verify-1",
		Timestamp: time.Now().UTC(),
		Consent: ConsentDetail{
			ConsentID: "consent-granted-verify",
			Patient: PatientReference{
				ID: "123456789012@sbx",
			},
			HIU: HIUReference{ID: "hiu-1"},
			HIP: &HIPReference{ID: "hip-1"},
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", bytes.NewReader(body))
	req.Header.Set("X-Signature", encodeLegacyHMACSignature(security.SignRequest(body)))

	if err := service.HandleHIPConsent(ctx, req); err != nil {
		t.Fatalf("HandleHIPConsent() error = %v", err)
	}

	artifact := repo.consentArtifacts[artifactID]
	if artifact.Status != ConsentStatusGranted {
		t.Fatalf("consent status = %s, want %s", artifact.Status, ConsentStatusGranted)
	}
}

func TestHandleHIPConsent_InvalidHMAC_ReturnsPermissionDenied(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()

	security := NewSecurityManager("test-secret", true)
	service := &Service{
		repo:     repo,
		security: security,
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
	}

	payload := HIPConsentRequest{
		RequestID: "consent-verify-2",
		Timestamp: time.Now().UTC(),
		Consent: ConsentDetail{
			ConsentID: "consent-granted-verify-2",
			Patient: PatientReference{
				ID: "123456789012@sbx",
			},
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", bytes.NewReader(body))
	req.Header.Set("X-Signature", "invalid-signature")

	err = service.HandleHIPConsent(ctx, req)
	if err == nil {
		t.Fatal("HandleHIPConsent() expected error, got nil")
	}

	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("HandleHIPConsent() error = %v, want PermissionDenied", err)
	}
}

func TestHandleHIPConsent_MissingSignature_ReturnsPermissionDenied(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()

	security := NewSecurityManager("test-secret", true)
	service := &Service{
		repo:     repo,
		security: security,
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
	}

	payload := HIPConsentRequest{
		RequestID: "consent-verify-3",
		Timestamp: time.Now().UTC(),
		Consent: ConsentDetail{
			ConsentID: "consent-granted-verify-3",
			Patient: PatientReference{
				ID: "123456789012@sbx",
			},
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", bytes.NewReader(body))
	// No signature header

	err = service.HandleHIPConsent(ctx, req)
	if err == nil {
		t.Fatal("HandleHIPConsent() expected error, got nil")
	}

	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("HandleHIPConsent() error = %v, want PermissionDenied", err)
	}
}
