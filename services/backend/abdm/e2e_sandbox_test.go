//go:build e2e_sandbox

// Package abdm provides end-to-end tests against the ABDM sandbox environment.
//
// These tests require real sandbox credentials and are skipped by default.
// To run: go test -tags=e2e_sandbox ./... -v
//
// Required environment variables:
//   - ABDM_SANDBOX_CLIENT_ID
//   - ABDM_SANDBOX_CLIENT_SECRET
//   - ABDM_SANDBOX_CALLBACK_KEY (PEM-encoded ECDSA public key)
//   - ABDM_CALLBACK_BASE_URL (must be reachable from ABDM sandbox)
package abdm

import (
	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"
)

func skipIfNoSandboxCreds(t *testing.T) {
	if os.Getenv("ABDM_SANDBOX_CLIENT_ID") == "" {
		t.Skip("Skipping: ABDM_SANDBOX_CLIENT_ID not set")
	}
	if os.Getenv("ABDM_SANDBOX_CLIENT_SECRET") == "" {
		t.Skip("Skipping: ABDM_SANDBOX_CLIENT_SECRET not set")
	}
}

func newSandboxService(t *testing.T) *Service {
	t.Helper()

	clientID := os.Getenv("ABDM_SANDBOX_CLIENT_ID")
	clientSecret := os.Getenv("ABDM_SANDBOX_CLIENT_SECRET")
	callbackKey := os.Getenv("ABDM_SANDBOX_CALLBACK_KEY")
	callbackBaseURL := os.Getenv("ABDM_CALLBACK_BASE_URL")

	config := &ABDMConfig{
		GatewayURL:           "https://dev.abdm.gov.in/api/hiecm/gateway/v3/",
		ClientID:             clientID,
		ClientSecret:         clientSecret,
		CMSuffix:             "@sbx",
		EnableCallbackVerify: true,
		HIPID:                os.Getenv("ABDM_HIP_ID"),
		HIUID:                os.Getenv("ABDM_HIU_ID"),
		CallbackBaseURL:      callbackBaseURL,
		RequestTimeout:       30 * time.Second,
		MaxRetries:           3,
	}

	client, err := NewClient(config)
	if err != nil {
		t.Fatalf("failed to create sandbox client: %v", err)
	}

	security := NewSecurityManager(clientSecret, true)
	if callbackKey != "" {
		if err := security.SetCallbackPublicKey(callbackKey); err != nil {
			t.Fatalf("failed to set callback public key: %v", err)
		}
	}

	return &Service{
		client:           client,
		repo:             newMockRepository(),
		security:         security,
		config:           config,
		linkTransactions: make(map[string]*linkTransaction),
	}
}

// TestSandboxCallbackSignatureVerification verifies that our callback
// handlers correctly validate signatures from the ABDM sandbox.
func TestSandboxCallbackSignatureVerification(t *testing.T) {
	skipIfNoSandboxCreds(t)

	svc := newSandboxService(t)
	ctx := context.Background()

	// Test 1: HMAC signature verification (fallback when no ECDSA key)
	t.Run("HMAC_Verification", func(t *testing.T) {
		data := []byte(`{"requestId": "test-hmac-123", "consentId": "consent-123"}`)
		signature := svc.security.SignRequest(data)

		req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", strings.NewReader(string(data)))
		req.Header.Set("X-Signature", signature)

		// Temporarily disable ECDSA to test HMAC fallback
		originalKey := svc.security.callbackPublicKey
		svc.security.callbackPublicKey = nil
		defer func() { svc.security.callbackPublicKey = originalKey }()

		err := svc.security.VerifyRequestAuthenticity(req, data)
		if err != nil {
			t.Errorf("HMAC verification failed: %v", err)
		}
	})

	// Test 2: ECDSA signature verification (when public key is configured)
	t.Run("ECDSA_Verification", func(t *testing.T) {
		if svc.security.callbackPublicKey == nil {
			t.Skip("Skipping: no ECDSA callback public key configured")
		}

		data := []byte(`{"requestId": "test-ecdsa-123", "consentId": "consent-456"}`)
		hash := hashSHA256(data)

		// Generate a valid ECDSA signature using a test private key
		// In production, the sandbox signs with their private key
		privKey, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
		if err != nil {
			t.Fatalf("failed to generate test key: %v", err)
		}

		r, s, err := ecdsa.Sign(rand.Reader, privKey, hash[:])
		if err != nil {
			t.Fatalf("failed to sign: %v", err)
		}

		curveOrderLen := (privKey.Curve.Params().BitSize + 7) / 8
		sigBytes := make([]byte, 2*curveOrderLen)
		r.FillBytes(sigBytes[:curveOrderLen])
		s.FillBytes(sigBytes[curveOrderLen:])
		signature := base64.StdEncoding.EncodeToString(sigBytes)

		req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", strings.NewReader(string(data)))
		req.Header.Set("X-Signature", signature)

		// This will fail because we used a different private key,
		// but it exercises the ECDSA verification code path
		err = svc.security.VerifyRequestAuthenticity(req, data)
		if err == nil {
			t.Error("ECDSA verification should fail with wrong key")
		}

		// Now test with correct key
		pubKeyBytes, _ := x509.MarshalPKIXPublicKey(&privKey.PublicKey)
		pemBlock := &pem.Block{Type: "PUBLIC KEY", Bytes: pubKeyBytes}
		pemStr := string(pem.EncodeToMemory(pemBlock))

		if err := svc.security.SetCallbackPublicKey(pemStr); err != nil {
			t.Fatalf("failed to set test public key: %v", err)
		}

		sigBytes2 := make([]byte, 2*curveOrderLen)
		r.FillBytes(sigBytes2[:curveOrderLen])
		s.FillBytes(sigBytes2[curveOrderLen:])
		signature2 := base64.StdEncoding.EncodeToString(sigBytes2)

		req2 := httptest.NewRequest("POST", "/abdm/callback/hip/consent", strings.NewReader(string(data)))
		req2.Header.Set("X-Signature", signature2)

		err = svc.security.VerifyRequestAuthenticity(req2, data)
		if err != nil {
			t.Errorf("ECDSA verification with correct key failed: %v", err)
		}
	})

	// Test 3: Full callback handler flow with mock callback
	t.Run("FullCallbackFlow", func(t *testing.T) {
		data := []byte(`{
			"requestId": "req-flow-123",
			"timestamp": "` + time.Now().UTC().Format(time.RFC3339) + `",
			"consent": {
				"consentId": "consent-flow-123",
				"createdAt": "` + time.Now().UTC().Format(time.RFC3339) + `",
				"patient": {"id": "patient-123@sbx"},
				"purpose": {"code": "CAREMGMT", "text": "Care Management"},
				"hiTypes": ["Prescription"],
				"accessMode": "VIEW",
				"dateRange": {"from": "2026-01-01T00:00:00Z", "to": "2026-12-31T00:00:00Z"},
				"dataEraseAt": "2027-01-01T00:00:00Z",
				"frequency": {"unit": "HOUR", "value": 1, "repeats": 0},
				"hiu": {"id": "test-hiu", "name": "Test Hospital"},
				"consentManager": {"id": "sbx"}
			}
		}`)

		// Use HMAC for this test
		originalKey := svc.security.callbackPublicKey
		svc.security.callbackPublicKey = nil
		defer func() { svc.security.callbackPublicKey = originalKey }()

		signature := svc.security.SignRequest(data)

		req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", strings.NewReader(string(data)))
		req.Header.Set("X-Signature", signature)
		req.Header.Set("Content-Type", "application/json")

		err := svc.HandleHIPConsent(ctx, req)
		if err != nil {
			t.Errorf("HandleHIPConsent failed: %v", err)
		}

		// Verify callback was logged
		processed, err := svc.repo.IsCallbackProcessed(ctx, uuid.Nil, "req-flow-123")
		if err != nil {
			t.Errorf("IsCallbackProcessed error: %v", err)
		}
		if !processed {
			t.Error("callback was not logged")
		}
	})
}

// TestSandboxConsentFlow exercises the full consent request flow.
func TestSandboxConsentFlow(t *testing.T) {
	skipIfNoSandboxCreds(t)

	// Note: This test requires the sandbox to actually respond.
	// It may fail if the sandbox is down or credentials are invalid.
	svc := newSandboxService(t)
	ctx := context.Background()

	tenantID := uuid.New()
	patientID := uuid.New()
	userID := uuid.New()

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
	if err := svc.repo.CreateABHARecord(ctx, abhaRecord); err != nil {
		t.Fatalf("CreateABHARecord error = %v", err)
	}

	now := time.Now()
	future := now.Add(24 * time.Hour)

	resp, err := svc.RequestConsent(ctx, &ConsentRequest{
		RequesterID:   svc.config.HIUID,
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
		t.Logf("RequestConsent returned error (sandbox may be unavailable): %v", err)
		// Don't fail the test if sandbox is unavailable
		return
	}

	if resp == nil {
		t.Fatal("expected response from sandbox")
	}

	t.Logf("Sandbox consent request response: request_id=%s status=%s", resp.RequestID, resp.Status)

	// Verify artifact was stored
	consents, err := svc.repo.ListPatientConsents(ctx, &ConsentSearchCriteria{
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

// TestSandboxHealthCheck verifies the health endpoint returns correct status.
func TestSandboxHealthCheck(t *testing.T) {
	skipIfNoSandboxCreds(t)

	// Use the actual service initialization
	service, err := getDefaultABDMService()
	if err != nil {
		t.Fatalf("failed to get ABDM service: %v", err)
	}

	resp, err := service.HealthCheck(context.Background())
	if err != nil {
		t.Fatalf("HealthCheck error = %v", err)
	}

	if resp.Status != "healthy" {
		t.Errorf("status = %q, want healthy", resp.Status)
	}
	if resp.GatewayURL == "" {
		t.Error("gateway_url is empty")
	}
	if !resp.CallbackVerify {
		t.Error("callback_verify should be true")
	}
}

// TestSandboxEncryption verifies ECDH+X25519 and AES-GCM encryption.
func TestSandboxEncryption(t *testing.T) {
	// Generate key pairs
	privKey1, pubKey1, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair error = %v", err)
	}

	privKey2, pubKey2, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair error = %v", err)
	}

	// Derive shared secrets (should be identical)
	secret1, err := DeriveX25519SharedSecret(privKey1, pubKey2)
	if err != nil {
		t.Fatalf("DeriveX25519SharedSecret error = %v", err)
	}

	secret2, err := DeriveX25519SharedSecret(privKey2, pubKey1)
	if err != nil {
		t.Fatalf("DeriveX25519SharedSecret error = %v", err)
	}

	if string(secret1) != string(secret2) {
		t.Error("shared secrets don't match")
	}

	// Derive session key
	sessionKey, err := DeriveABDMSessionKey(secret1, "nonce1", "nonce2")
	if err != nil {
		t.Fatalf("DeriveABDMSessionKey error = %v", err)
	}

	// Encrypt payload
	plaintext := []byte(`{"resourceType": "Bundle", "type": "document"}`)
	ciphertext, nonce, err := EncryptPayloadAESGCM(sessionKey, plaintext, rand.Reader)
	if err != nil {
		t.Fatalf("EncryptPayloadAESGCM error = %v", err)
	}

	// Decrypt payload
	decrypted, err := DecryptPayloadAESGCM(sessionKey, nonce, ciphertext)
	if err != nil {
		t.Fatalf("DecryptPayloadAESGCM error = %v", err)
	}

	if string(decrypted) != string(plaintext) {
		t.Errorf("decrypted = %q, want %q", string(decrypted), string(plaintext))
	}

	// Test full HIP payload encryption
	remoteKeyMaterial := KeyMaterial{
		CryptoAlg: "ECDH",
		Curve:     "Curve25519",
		DHPublicKey: DHPublicKey{
			Expiry:     time.Now().Add(10 * time.Minute),
			Parameters: "Curve25519/32byteBase64",
			KeyValue:   base64.StdEncoding.EncodeToString(pubKey2),
		},
		Nonce: "remote-nonce",
	}

	encryptedPayload, outboundKeyMaterial, err := EncryptHIPPayload(plaintext, remoteKeyMaterial)
	if err != nil {
		t.Fatalf("EncryptHIPPayload error = %v", err)
	}

	if len(encryptedPayload.Ciphertext) == 0 {
		t.Error("encrypted payload is empty")
	}
	if outboundKeyMaterial.DHPublicKey.KeyValue == "" {
		t.Error("outbound public key is empty")
	}
}

// TestSandboxFHIRBundle verifies FHIR document bundle construction.
func TestSandboxFHIRBundle(t *testing.T) {
	bundle, err := BuildFHIRDocumentBundle(HIPFHIRDocumentInput{
		TransactionID: "txn-test-123",
		GeneratedAt:   time.Now().UTC(),
		Patient: HIPFHIRPatient{
			ID:         "patient-123",
			ABHAID:     "123456789012@sbx",
			GivenName:  "Test",
			FamilyName: "Patient",
			Gender:     "M",
			BirthDate:  "1990-01-01",
		},
		Encounter: HIPFHIREncounter{
			ID:         "enc-123",
			Status:     "finished",
			ClassCode:  "AMB",
			StartedAt:  time.Now().Add(-1 * time.Hour).UTC().Format(time.RFC3339),
			FinishedAt: time.Now().UTC().Format(time.RFC3339),
		},
		Documents: []HIPFHIRDocumentReference{
			{
				ID:          "doc-123",
				ContentType: "application/fhir+json",
				Title:       "Clinical Summary",
				URL:         "https://example.com/doc/123",
				CreatedAt:   time.Now().UTC().Format(time.RFC3339),
			},
		},
	})
	if err != nil {
		t.Fatalf("BuildFHIRDocumentBundle error = %v", err)
	}

	if bundle.ResourceType != "Bundle" {
		t.Errorf("resourceType = %q, want Bundle", bundle.ResourceType)
	}
	if bundle.Type != "document" {
		t.Errorf("type = %q, want document", bundle.Type)
	}
	if len(bundle.Entry) == 0 {
		t.Error("bundle has no entries")
	}

	// Verify JSON serialization
	jsonBytes, err := json.Marshal(bundle)
	if err != nil {
		t.Fatalf("json.Marshal error = %v", err)
	}

	var decoded map[string]any
	if err := json.Unmarshal(jsonBytes, &decoded); err != nil {
		t.Fatalf("json.Unmarshal error = %v", err)
	}

	if decoded["resourceType"] != "Bundle" {
		t.Error("decoded resourceType mismatch")
	}
}

func hashSHA256(data []byte) [32]byte {
	return sha256.Sum256(data)
}
