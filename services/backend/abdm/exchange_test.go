package abdm

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func TestDocumentBundle_CompositionFirstAndResolvableReferences(t *testing.T) {
	input := HIPFHIRDocumentInput{
		TransactionID: "txn-123",
		GeneratedAt:   time.Date(2026, 3, 22, 9, 30, 0, 0, time.UTC),
		Patient: HIPFHIRPatient{
			ID:         "patient-1",
			ABHAID:     "123456789012@sbx",
			GivenName:  "Asha",
			FamilyName: "Reddy",
			Gender:     "female",
			BirthDate:  "1990-04-12",
		},
		Encounter: HIPFHIREncounter{
			ID:         "encounter-1",
			Status:     "finished",
			ClassCode:  "AMB",
			StartedAt:  "2026-03-20T09:00:00Z",
			FinishedAt: "2026-03-20T09:30:00Z",
		},
		Documents: []HIPFHIRDocumentReference{
			{
				ID:          "document-1",
				ContentType: "application/pdf",
				Title:       "Discharge Summary",
				URL:         "https://example.test/documents/1.pdf",
				CreatedAt:   "2026-03-20T09:25:00Z",
			},
		},
	}

	bundle, err := BuildFHIRDocumentBundle(input)
	if err != nil {
		t.Fatalf("BuildFHIRDocumentBundle() error = %v", err)
	}

	if bundle.ResourceType != "Bundle" {
		t.Fatalf("resourceType = %q, want Bundle", bundle.ResourceType)
	}
	if bundle.Type != "document" {
		t.Fatalf("bundle type = %q, want document", bundle.Type)
	}
	if len(bundle.Entry) < 4 {
		t.Fatalf("entry count = %d, want at least 4", len(bundle.Entry))
	}
	if bundle.Entry[0].Resource["resourceType"] != "Composition" {
		t.Fatalf("first resourceType = %v, want Composition", bundle.Entry[0].Resource["resourceType"])
	}

	compositionSection, ok := bundle.Entry[0].Resource["section"].([]map[string]any)
	if !ok || len(compositionSection) == 0 {
		t.Fatalf("composition section missing or invalid: %#v", bundle.Entry[0].Resource["section"])
	}
	sectionEntry, ok := compositionSection[0]["entry"].([]map[string]string)
	if !ok || len(sectionEntry) == 0 {
		t.Fatalf("composition entry refs missing or invalid: %#v", compositionSection[0]["entry"])
	}
	if sectionEntry[0]["reference"] != "DocumentReference/document-1" {
		t.Fatalf("document reference = %q, want DocumentReference/document-1", sectionEntry[0]["reference"])
	}

	patientReference, ok := bundle.Entry[0].Resource["subject"].(map[string]string)
	if !ok || patientReference["reference"] != "Patient/patient-1" {
		t.Fatalf("composition subject = %#v, want Patient/patient-1", bundle.Entry[0].Resource["subject"])
	}
}

func TestX25519_DerivesMatchingSharedSecret(t *testing.T) {
	hipPrivateKey, hipPublicKey, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair() hip error = %v", err)
	}
	hiuPrivateKey, hiuPublicKey, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair() hiu error = %v", err)
	}

	hipSecret, err := DeriveX25519SharedSecret(hipPrivateKey, hiuPublicKey)
	if err != nil {
		t.Fatalf("DeriveX25519SharedSecret() hip error = %v", err)
	}
	hiuSecret, err := DeriveX25519SharedSecret(hiuPrivateKey, hipPublicKey)
	if err != nil {
		t.Fatalf("DeriveX25519SharedSecret() hiu error = %v", err)
	}
	if string(hipSecret) != string(hiuSecret) {
		t.Fatalf("shared secrets differ")
	}
}

func TestHKDF_DerivesStableSessionKey(t *testing.T) {
	sharedSecret := []byte("01234567890123456789012345678901")
	nonceA := "MDEyMzQ1Njc4OWFiY2RlZg=="
	nonceB := "ZmVkY2JhOTg3NjU0MzIxMA=="

	keyOne, err := DeriveABDMSessionKey(sharedSecret, nonceA, nonceB)
	if err != nil {
		t.Fatalf("DeriveABDMSessionKey() first error = %v", err)
	}
	keyTwo, err := DeriveABDMSessionKey(sharedSecret, nonceA, nonceB)
	if err != nil {
		t.Fatalf("DeriveABDMSessionKey() second error = %v", err)
	}
	if len(keyOne) != 32 {
		t.Fatalf("session key length = %d, want 32", len(keyOne))
	}
	if string(keyOne) != string(keyTwo) {
		t.Fatalf("session key derivation not deterministic")
	}
}

func TestAESGCM_EncryptsAndDecryptsPayload(t *testing.T) {
	key := []byte("01234567890123456789012345678901")
	plaintext := []byte(`{"resourceType":"Bundle","type":"document"}`)

	ciphertext, nonce, err := EncryptPayloadAESGCM(key, plaintext, rand.Reader)
	if err != nil {
		t.Fatalf("EncryptPayloadAESGCM() error = %v", err)
	}
	if len(ciphertext) == 0 {
		t.Fatal("EncryptPayloadAESGCM() returned empty ciphertext")
	}
	if len(nonce) == 0 {
		t.Fatal("EncryptPayloadAESGCM() returned empty nonce")
	}
	if string(ciphertext) == string(plaintext) {
		t.Fatal("ciphertext should not equal plaintext")
	}

	decrypted, err := DecryptPayloadAESGCM(key, nonce, ciphertext)
	if err != nil {
		t.Fatalf("DecryptPayloadAESGCM() error = %v", err)
	}
	if string(decrypted) != string(plaintext) {
		t.Fatalf("decrypted payload = %s, want %s", decrypted, plaintext)
	}
}

func TestPushHIPData_PostsEncryptedPayloadToDataPushURL(t *testing.T) {
	var requestPath string
	var requestBody map[string]any

	server := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requestPath = r.URL.Path
		if err := json.NewDecoder(r.Body).Decode(&requestBody); err != nil {
			t.Fatalf("Decode() error = %v", err)
		}
		w.WriteHeader(http.StatusAccepted)
	}))
	defer server.Close()

	client, err := NewClient(&ABDMConfig{
		GatewayURL:     server.URL,
		ClientID:       "client-id",
		ClientSecret:   "client-secret",
		RequestTimeout: 2 * time.Second,
		MaxRetries:     0,
	})
	if err != nil {
		t.Fatalf("NewClient() error = %v", err)
	}
	client.httpClient = server.Client()

	remotePrivateKey, remotePublicKey, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair() remote error = %v", err)
	}
	if len(remotePrivateKey) == 0 {
		t.Fatal("remote private key should not be empty")
	}
	keyMaterial := KeyMaterial{
		CryptoAlg: "ECDH",
		Curve:     "Curve25519",
		DHPublicKey: DHPublicKey{
			Expiry:     time.Now().Add(10 * time.Minute).UTC(),
			Parameters: "Curve25519/32byteBase64",
			KeyValue:   base64.StdEncoding.EncodeToString(remotePublicKey),
		},
		Nonce: base64.StdEncoding.EncodeToString([]byte("12345678901234567890")),
	}

	if err := client.PushHIPData(context.Background(), HIPDataPushRequest{
		TransactionID: "txn-123",
		DataPushURL:   server.URL + "/health-information/data/push",
		Document:      []byte(`{"resourceType":"Bundle","type":"document"}`),
		KeyMaterial:   keyMaterial,
	}); err != nil {
		t.Fatalf("PushHIPData() error = %v", err)
	}

	if requestPath != "/health-information/data/push" {
		t.Fatalf("request path = %q, want /health-information/data/push", requestPath)
	}
	if requestBody["transactionId"] != "txn-123" {
		t.Fatalf("transactionId = %v, want txn-123", requestBody["transactionId"])
	}

	entries, ok := requestBody["entries"].([]any)
	if !ok || len(entries) != 1 {
		t.Fatalf("entries = %#v, want 1 encrypted entry", requestBody["entries"])
	}
	entry, ok := entries[0].(map[string]any)
	if !ok {
		t.Fatalf("entry = %#v", entries[0])
	}
	content, ok := entry["content"].(string)
	if !ok || content == "" {
		t.Fatalf("entry content = %#v", entry["content"])
	}
	if content == `{"resourceType":"Bundle","type":"document"}` {
		t.Fatal("entry content should be encrypted, not plaintext")
	}
	if _, err := base64.StdEncoding.DecodeString(content); err != nil {
		t.Fatalf("encrypted entry content not base64: %v", err)
	}

	keyPayload, ok := requestBody["keyMaterial"].(map[string]any)
	if !ok {
		t.Fatalf("keyMaterial = %#v", requestBody["keyMaterial"])
	}
	if keyPayload["curve"] != "Curve25519" {
		t.Fatalf("keyMaterial.curve = %v, want Curve25519", keyPayload["curve"])
	}
	if keyPayload["nonce"] == keyMaterial.Nonce {
		t.Fatal("response keyMaterial nonce should be HIP-generated, not the HIU nonce")
	}
}

func TestPushHIPData_RejectsUnsafeDataPushURLWithoutContactingIt(t *testing.T) {
	var hits atomic.Int32
	server := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits.Add(1)
		w.WriteHeader(http.StatusAccepted)
	}))
	defer server.Close()
	plainServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits.Add(1)
		w.WriteHeader(http.StatusAccepted)
	}))
	defer plainServer.Close()

	_, remotePublicKey, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair() error = %v", err)
	}
	keyMaterial := KeyMaterial{
		CryptoAlg: "ECDH",
		Curve:     "Curve25519",
		DHPublicKey: DHPublicKey{
			Expiry:     time.Now().Add(10 * time.Minute).UTC(),
			Parameters: "Curve25519/32byteBase64",
			KeyValue:   base64.StdEncoding.EncodeToString(remotePublicKey),
		},
		Nonce: base64.StdEncoding.EncodeToString([]byte("12345678901234567890")),
	}

	tests := []struct {
		name             string
		dataPushURL      string
		allowedHosts     []string
		requireAllowlist bool
	}{
		{name: "plain http", dataPushURL: plainServer.URL + "/push"},
		{name: "host not allowlisted", dataPushURL: server.URL + "/push", allowedHosts: []string{"hiu.example.org"}},
		{name: "production without allowlist", dataPushURL: server.URL + "/push", requireAllowlist: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			client, err := NewClient(&ABDMConfig{
				GatewayURL:               "https://gateway.example.org",
				ClientID:                 "client-id",
				ClientSecret:             "client-secret",
				RequestTimeout:           2 * time.Second,
				DataPushAllowedHosts:     tt.allowedHosts,
				RequireDataPushAllowlist: tt.requireAllowlist,
			})
			if err != nil {
				t.Fatalf("NewClient() error = %v", err)
			}
			client.httpClient = server.Client()

			err = client.PushHIPData(context.Background(), HIPDataPushRequest{
				TransactionID: "txn-unsafe",
				DataPushURL:   tt.dataPushURL,
				Document:      []byte(`{"resourceType":"Bundle"}`),
				KeyMaterial:   keyMaterial,
			})
			if !errors.Is(err, errInvalidDataPushURL) {
				t.Fatalf("PushHIPData() error = %v, want errInvalidDataPushURL", err)
			}
		})
	}

	if got := hits.Load(); got != 0 {
		t.Fatalf("unsafe data push URLs were contacted %d times, want 0", got)
	}
}

func TestPushHIPData_AllowlistedHostIsAccepted(t *testing.T) {
	server := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusAccepted)
	}))
	defer server.Close()

	_, remotePublicKey, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair() error = %v", err)
	}

	client, err := NewClient(&ABDMConfig{
		GatewayURL:               "https://gateway.example.org",
		ClientID:                 "client-id",
		ClientSecret:             "client-secret",
		RequestTimeout:           2 * time.Second,
		DataPushAllowedHosts:     []string{"127.0.0.1"},
		RequireDataPushAllowlist: true,
	})
	if err != nil {
		t.Fatalf("NewClient() error = %v", err)
	}
	client.httpClient = server.Client()

	if err := client.PushHIPData(context.Background(), HIPDataPushRequest{
		TransactionID: "txn-allowlisted",
		DataPushURL:   server.URL + "/push",
		Document:      []byte(`{"resourceType":"Bundle"}`),
		KeyMaterial: KeyMaterial{
			DHPublicKey: DHPublicKey{KeyValue: base64.StdEncoding.EncodeToString(remotePublicKey)},
			Nonce:       base64.StdEncoding.EncodeToString([]byte("12345678901234567890")),
		},
	}); err != nil {
		t.Fatalf("PushHIPData() error = %v, want nil for allowlisted host", err)
	}
}

func TestDoRequest_ErrorsNeverIncludeResponseBody(t *testing.T) {
	const phi = `{"name":"Ravi Kumar","healthIdNumber":"91-1234-5678-9012"}`
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusBadRequest)
		_, _ = w.Write([]byte(phi))
	}))
	defer server.Close()

	client, err := NewClient(&ABDMConfig{
		GatewayURL:     server.URL,
		ClientID:       "client-id",
		ClientSecret:   "client-secret",
		RequestTimeout: 2 * time.Second,
	})
	if err != nil {
		t.Fatalf("NewClient() error = %v", err)
	}

	_, err = client.SearchABHA(context.Background(), &SearchABHARequest{Mobile: "9876543210"})
	if err == nil {
		t.Fatal("SearchABHA() error = nil, want API error")
	}
	var apiErr *APIError
	if !errors.As(err, &apiErr) || apiErr.StatusCode != http.StatusBadRequest {
		t.Fatalf("SearchABHA() error = %v, want *APIError with status 400", err)
	}
	for _, leaked := range []string{"Ravi", "1234-5678", "healthIdNumber"} {
		if strings.Contains(err.Error(), leaked) {
			t.Fatalf("error %q leaks response body fragment %q", err.Error(), leaked)
		}
	}
}
