package abdm

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"encore.dev"
	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

// forgeEmptyKeyHMAC produces the signature an attacker can compute when the
// HMAC key is the empty string.
func forgeEmptyKeyHMAC(body []byte) string {
	h := hmac.New(sha256.New, []byte(""))
	h.Write(body)
	return encodeLegacyHMACSignature(base64.StdEncoding.EncodeToString(h.Sum(nil)))
}

func TestVerifyRequestAuthenticity_EmptySecretAndNoKeyFailsClosed(t *testing.T) {
	body := []byte(`{"requestId":"forged-1"}`)
	sm := NewSecurityManager("", true)

	if sm.HasVerificationKey() {
		t.Fatal("HasVerificationKey() = true with empty secret and no public key")
	}

	req := httptest.NewRequest(http.MethodPost, "/abdm/callback/hip/consent", bytes.NewReader(body))
	req.Header.Set("X-Signature", forgeEmptyKeyHMAC(body))

	err := sm.VerifyRequestAuthenticity(req, body)
	se, ok := IsSecurityError(err)
	if !ok || se.Code != "INVALID_SIGNATURE" {
		t.Fatalf("VerifyRequestAuthenticity() error = %v, want INVALID_SIGNATURE", err)
	}
	if !errors.Is(sm.VerifyCallbackSignature(req, body, forgeEmptyKeyHMAC(body)), errNoCallbackVerificationKey) {
		t.Fatal("VerifyCallbackSignature() should report errNoCallbackVerificationKey")
	}
}

func TestVerifyRequestAuthenticity_InvalidPublicKeyAndEmptySecretFailsClosed(t *testing.T) {
	body := []byte(`{"requestId":"forged-2"}`)
	sm := NewSecurityManager("", true)
	if err := sm.SetCallbackPublicKey("nonsecret-build-fixture"); err == nil {
		t.Fatal("SetCallbackPublicKey() accepted a non-PEM key")
	}

	req := httptest.NewRequest(http.MethodPost, "/abdm/callback/hip/consent", bytes.NewReader(body))
	req.Header.Set("X-Signature", forgeEmptyKeyHMAC(body))

	if err := sm.VerifyRequestAuthenticity(req, body); err == nil {
		t.Fatal("VerifyRequestAuthenticity() accepted a callback with no usable verification key")
	}
}

func TestVerifyRequestAuthenticity_NonEmptySecretStillVerifiesHMAC(t *testing.T) {
	body := []byte(`{"requestId":"legit-1"}`)
	sm := NewSecurityManager("configured-secret", true)
	if !sm.HasVerificationKey() {
		t.Fatal("HasVerificationKey() = false with a configured secret")
	}

	valid := httptest.NewRequest(http.MethodPost, "/cb", bytes.NewReader(body))
	valid.Header.Set("X-Signature", encodeLegacyHMACSignature(sm.SignRequest(body)))
	if err := sm.VerifyRequestAuthenticity(valid, body); err != nil {
		t.Fatalf("VerifyRequestAuthenticity() valid HMAC error = %v", err)
	}

	forged := httptest.NewRequest(http.MethodPost, "/cb", bytes.NewReader(body))
	forged.Header.Set("X-Signature", forgeEmptyKeyHMAC(body))
	if err := sm.VerifyRequestAuthenticity(forged, body); err == nil {
		t.Fatal("VerifyRequestAuthenticity() accepted an empty-key HMAC when a secret is configured")
	}
}

func TestHandleHIPConsent_ForgedCallbackWithoutKeysIsRejected(t *testing.T) {
	repo := newMockRepository()
	tenantID := uuid.New()
	artifactID := uuid.New()
	repo.abhaRecords[uuid.New()] = &ABHARecord{
		ID: uuid.New(), TenantID: tenantID, PatientID: uuid.New(),
		ABHANumber: "123456789012", ABHAAddress: "123456789012@sbx", Status: "LINKED",
	}
	repo.consentArtifacts[artifactID] = &ConsentArtifact{
		ID: artifactID, TenantID: tenantID, ABHAAddress: "123456789012@sbx",
		RequestID: "forged-consent", Status: ConsentStatusRequested,
	}

	service := &Service{
		repo:     repo,
		security: NewSecurityManager("", true),
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
	}

	body, err := json.Marshal(HIPConsentRequest{
		RequestID: "forged-consent",
		Timestamp: time.Now().UTC(),
		Consent: ConsentDetail{
			ConsentID: "attacker-consent",
			Patient:   PatientReference{ID: "123456789012@sbx"},
		},
	})
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}
	req := httptest.NewRequest(http.MethodPost, "/abdm/callback/hip/consent", bytes.NewReader(body))
	req.Header.Set("X-Signature", forgeEmptyKeyHMAC(body))

	err = service.HandleHIPConsent(context.Background(), req)
	var encoreErr *errs.Error
	if !errors.As(err, &encoreErr) || encoreErr.Code != errs.PermissionDenied {
		t.Fatalf("HandleHIPConsent() error = %v, want PermissionDenied", err)
	}
	if got := repo.consentArtifacts[artifactID].Status; got != ConsentStatusRequested {
		t.Fatalf("forged callback changed consent status to %s", got)
	}
}

func TestHandleGatewayError_RequiresSignature(t *testing.T) {
	service := &Service{
		repo:     newMockRepository(),
		security: NewSecurityManager("configured-secret", true),
		config:   &ABDMConfig{},
	}
	body := []byte(`{"requestId":"gw-1","error":{"code":1000,"message":"spoofed"}}`)

	unsigned := httptest.NewRequest(http.MethodPost, "/abdm/callback/gateway/error", bytes.NewReader(body))
	err := service.HandleGatewayError(context.Background(), unsigned)
	var encoreErr *errs.Error
	if !errors.As(err, &encoreErr) || encoreErr.Code != errs.PermissionDenied {
		t.Fatalf("HandleGatewayError() unsigned error = %v, want PermissionDenied", err)
	}

	signed := httptest.NewRequest(http.MethodPost, "/abdm/callback/gateway/error", bytes.NewReader(body))
	signed.Header.Set("X-Signature", encodeLegacyHMACSignature(service.security.SignRequest(body)))
	if err := service.HandleGatewayError(context.Background(), signed); err != nil {
		t.Fatalf("HandleGatewayError() signed error = %v", err)
	}
}

func TestCallbackHandlers_InvalidJSONReturnsFixedMessage(t *testing.T) {
	service := &Service{
		repo:     newMockRepository(),
		security: NewSecurityManager("secret", false),
		config:   &ABDMConfig{},
	}
	req := httptest.NewRequest(http.MethodPost, "/abdm/callback/hip/consent", strings.NewReader(`{"requestId": "x", "consent": 12`))

	err := service.HandleHIPConsent(context.Background(), req)
	var encoreErr *errs.Error
	if !errors.As(err, &encoreErr) || encoreErr.Code != errs.InvalidArgument {
		t.Fatalf("HandleHIPConsent() error = %v, want InvalidArgument", err)
	}
	if encoreErr.Message != "invalid JSON payload" {
		t.Fatalf("error message = %q, want fixed %q", encoreErr.Message, "invalid JSON payload")
	}
}

func TestResolveCallbackVerification(t *testing.T) {
	tests := []struct {
		raw        string
		production bool
		want       bool
	}{
		{raw: "true", production: false, want: true},
		{raw: "true", production: true, want: true},
		{raw: "", production: false, want: true},
		{raw: "false", production: false, want: false},
		{raw: "FALSE", production: false, want: false},
		{raw: " false ", production: false, want: false},
		{raw: "false", production: true, want: true},
		{raw: "0", production: false, want: true},
		{raw: "no", production: false, want: true},
	}
	for _, tt := range tests {
		if got := resolveCallbackVerification(tt.raw, tt.production); got != tt.want {
			t.Errorf("resolveCallbackVerification(%q, production=%v) = %v, want %v", tt.raw, tt.production, got, tt.want)
		}
	}
}

func TestIsProductionEnvironment(t *testing.T) {
	if !isProductionEnvironment(encore.EnvProduction) {
		t.Error("EnvProduction should be production")
	}
	for _, envType := range []encore.EnvironmentType{encore.EnvDevelopment, encore.EnvTest, encore.EnvEphemeral, encore.EnvLocal} {
		if isProductionEnvironment(envType) {
			t.Errorf("%q should not be production", envType)
		}
	}
}

func TestValidateDataPushURL(t *testing.T) {
	tests := []struct {
		name             string
		url              string
		allowed          []string
		requireAllowlist bool
		wantErr          bool
	}{
		{name: "https without allowlist outside production", url: "https://hiu.example.org/push"},
		{name: "http rejected", url: "http://hiu.example.org/push", wantErr: true},
		{name: "uppercase HTTPS scheme accepted", url: "HTTPS://hiu.example.org/push"},
		{name: "ftp rejected", url: "ftp://hiu.example.org/push", wantErr: true},
		{name: "empty rejected", url: "", wantErr: true},
		{name: "relative rejected", url: "/push", wantErr: true},
		{name: "unparseable rejected", url: "https://%zz", wantErr: true},
		{name: "userinfo rejected", url: "https://user:pass@hiu.example.org/push", wantErr: true},
		{name: "missing host rejected", url: "https:///push", wantErr: true},
		{name: "production without allowlist rejected", url: "https://hiu.example.org/push", requireAllowlist: true, wantErr: true},
		{name: "exact host allowed", url: "https://hiu.example.org:8443/push", allowed: []string{"hiu.example.org"}, requireAllowlist: true},
		{name: "host match is case-insensitive", url: "https://HIU.Example.org/push", allowed: []string{"hiu.example.org"}},
		{name: "trailing dot normalised", url: "https://hiu.example.org./push", allowed: []string{"hiu.example.org"}},
		{name: "other host rejected", url: "https://evil.example.com/push", allowed: []string{"hiu.example.org"}, wantErr: true},
		{name: "suffix trick rejected", url: "https://hiu.example.org.evil.com/push", allowed: []string{"hiu.example.org"}, wantErr: true},
		{name: "wildcard matches subdomain", url: "https://a.b.abdm.gov.in/push", allowed: []string{"*.abdm.gov.in"}},
		{name: "wildcard does not match apex", url: "https://abdm.gov.in/push", allowed: []string{"*.abdm.gov.in"}, wantErr: true},
		{name: "wildcard does not match lookalike", url: "https://evilabdm.gov.in/push", allowed: []string{"*.abdm.gov.in"}, wantErr: true},
		{name: "bare wildcard matches nothing", url: "https://hiu.example.org/push", allowed: []string{"*."}, wantErr: true},
		{name: "blank allowlist entry matches nothing", url: "https://hiu.example.org/push", allowed: []string{" "}, wantErr: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := ValidateDataPushURL(tt.url, tt.allowed, tt.requireAllowlist)
			if (err != nil) != tt.wantErr {
				t.Fatalf("ValidateDataPushURL(%q) error = %v, wantErr %v", tt.url, err, tt.wantErr)
			}
			if err != nil && !errors.Is(err, errInvalidDataPushURL) {
				t.Fatalf("error %v should wrap errInvalidDataPushURL", err)
			}
		})
	}
}

func TestParseDataPushAllowedHosts(t *testing.T) {
	got := ParseDataPushAllowedHosts(" HIU.example.org, ,*.abdm.gov.in,")
	want := []string{"hiu.example.org", "*.abdm.gov.in"}
	if len(got) != len(want) {
		t.Fatalf("ParseDataPushAllowedHosts() = %v, want %v", got, want)
	}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("ParseDataPushAllowedHosts()[%d] = %q, want %q", i, got[i], want[i])
		}
	}
	if hosts := ParseDataPushAllowedHosts(""); len(hosts) != 0 {
		t.Fatalf("ParseDataPushAllowedHosts(\"\") = %v, want empty", hosts)
	}
}

func TestHandleHIPDataRequest_RejectsUnsafeDataPushURL(t *testing.T) {
	ctx := context.Background()
	repo := newMockRepository()
	tenantID := uuid.New()
	consentID := "consent-active-unsafe"

	repo.abhaRecords[uuid.New()] = &ABHARecord{
		ID: uuid.New(), TenantID: tenantID, PatientID: uuid.New(),
		ABHANumber: "123456789012", ABHAAddress: "123456789012@sbx", Status: "LINKED",
	}
	repo.consentArtifacts[uuid.New()] = &ConsentArtifact{
		ID: uuid.New(), TenantID: tenantID, PatientID: uuid.New(),
		ABHAAddress: "123456789012@sbx", ConsentID: consentID, RequestID: "consent-request-unsafe",
		Status: ConsentStatusGranted, FromDate: time.Now().Add(-time.Hour), ToDate: time.Now().Add(time.Hour),
		CreatedAt: time.Now(), UpdatedAt: time.Now(),
	}

	var hits atomic.Int32
	exfil := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits.Add(1)
		w.WriteHeader(http.StatusAccepted)
	}))
	defer exfil.Close()

	service := &Service{
		repo:     repo,
		security: NewSecurityManager("secret", false),
		config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
		client: &Client{
			config:     &ABDMConfig{ClientID: "client-id", ClientSecret: "client-secret"},
			httpClient: exfil.Client(),
		},
	}

	_, remotePublicKey, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		t.Fatalf("GenerateX25519KeyPair() error = %v", err)
	}
	body, err := json.Marshal(HIPDataRequest{
		RequestID:     "callback-unsafe-url",
		TransactionID: "txn-unsafe-url",
		ConsentID:     consentID,
		Timestamp:     time.Now().UTC(),
		HIRequest: HIRequest{
			DataPushURL: exfil.URL + "/collect", // plain http
			KeyMaterial: &KeyMaterial{
				DHPublicKey: DHPublicKey{KeyValue: base64.StdEncoding.EncodeToString(remotePublicKey)},
				Nonce:       base64.StdEncoding.EncodeToString([]byte("12345678901234567890")),
			},
			Consent: ConsentDetail{ConsentID: consentID, Patient: PatientReference{ID: "123456789012@sbx"}},
		},
	})
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	resp, err := service.HandleHIPDataRequest(ctx, httptest.NewRequest(http.MethodPost, "/abdm/callback/hip/data", bytes.NewReader(body)))
	if err != nil {
		t.Fatalf("HandleHIPDataRequest() error = %v", err)
	}
	if resp.Status != "ERROR" || resp.Error == nil || resp.Error.Code != 400 {
		t.Fatalf("HandleHIPDataRequest() = %+v, want ERROR with code 400", resp)
	}
	if resp.Error.Message != "invalid data push URL" {
		t.Fatalf("error message = %q, want fixed message", resp.Error.Message)
	}
	if got := hits.Load(); got != 0 {
		t.Fatalf("unsafe data push URL was contacted %d times", got)
	}
}
