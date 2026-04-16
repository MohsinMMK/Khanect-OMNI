package abdm

import (
	"bytes"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"net/http/httptest"
	"testing"
)

func TestSecurityManager_VerifyRequestAuthenticity(t *testing.T) {
	privKey, pubKey, err := GenerateKeyPair()
	if err != nil {
		t.Fatalf("GenerateKeyPair() error = %v", err)
	}

	pemKey, err := ExportPublicKeyToPEM(pubKey)
	if err != nil {
		t.Fatalf("ExportPublicKeyToPEM() error = %v", err)
	}

	body := []byte(`{"requestId":"test-123"}`)

	securityHMAC := NewSecurityManager("test-abdm-client-secret-12345", true)
	validHMAC := encodeLegacyHMACSignature(securityHMAC.SignRequest(body))

	// Compute valid ECDSA signature
	hash := sha256.Sum256(body)
	rBytes, sBytes, err := ecdsa.Sign(rand.Reader, privKey, hash[:])
	if err != nil {
		t.Fatalf("ecdsa.Sign() error = %v", err)
	}
	curveOrderLen := (elliptic.P256().Params().BitSize + 7) / 8
	rPadded := make([]byte, curveOrderLen)
	sPadded := make([]byte, curveOrderLen)
	copy(rPadded[curveOrderLen-len(rBytes.Bytes()):], rBytes.Bytes())
	copy(sPadded[curveOrderLen-len(sBytes.Bytes()):], sBytes.Bytes())
	validECDSA := base64.StdEncoding.EncodeToString(append(rPadded, sPadded...))

	tests := []struct {
		name      string
		security  *SecurityManager
		headers   map[string]string
		setup     func(*SecurityManager)
		wantErr   bool
		wantCode  string
	}{
		{
			name:     "verification_disabled",
			security: NewSecurityManager("secret", false),
			wantErr:  false,
		},
		{
			name:     "valid_hmac",
			security: securityHMAC,
			headers:  map[string]string{"X-Signature": validHMAC},
			wantErr:  false,
		},
		{
			name:     "invalid_hmac",
			security: securityHMAC,
			headers:  map[string]string{"X-Signature": "bad-sig"},
			wantErr:  true,
			wantCode: "INVALID_SIGNATURE",
		},
		{
			name:     "valid_ecdsa",
			security: NewSecurityManager("secret", true),
			headers:  map[string]string{"X-Signature": validECDSA},
			setup: func(sm *SecurityManager) {
				if err := sm.SetCallbackPublicKey(pemKey); err != nil {
					t.Fatalf("SetCallbackPublicKey() error = %v", err)
				}
			},
			wantErr: false,
		},
		{
			name:     "invalid_ecdsa",
			security: NewSecurityManager("secret", true),
			headers:  map[string]string{"X-Signature": "bad-sig"},
			setup: func(sm *SecurityManager) {
				if err := sm.SetCallbackPublicKey(pemKey); err != nil {
					t.Fatalf("SetCallbackPublicKey() error = %v", err)
				}
			},
			wantErr:  true,
			wantCode: "INVALID_SIGNATURE",
		},
		{
			name:     "missing_signature",
			security: NewSecurityManager("secret", true),
			wantErr:  true,
			wantCode: "MISSING_SIGNATURE",
		},
		{
			name:     "malformed_signature_base64",
			security: NewSecurityManager("secret", true),
			headers:  map[string]string{"X-Signature": "!!!not-base64!!!"},
			wantErr:  true,
			wantCode: "INVALID_SIGNATURE",
		},
		{
			name:     "wrong_header_name",
			security: securityHMAC,
			headers:  map[string]string{"X-Other-Signature": validHMAC},
			wantErr:  true,
			wantCode: "MISSING_SIGNATURE",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("POST", "/callback", bytes.NewReader(body))
			for k, v := range tt.headers {
				req.Header.Set(k, v)
			}
			if tt.setup != nil {
				tt.setup(tt.security)
			}
			err := tt.security.VerifyRequestAuthenticity(req, body)
			if (err != nil) != tt.wantErr {
				t.Fatalf("VerifyRequestAuthenticity() error = %v, wantErr %v", err, tt.wantErr)
			}
			if tt.wantCode != "" {
				se, ok := IsSecurityError(err)
				if !ok {
					t.Fatalf("expected SecurityError, got %T", err)
				}
				if se.Code != tt.wantCode {
					t.Fatalf("SecurityError.Code = %q, want %q", se.Code, tt.wantCode)
				}
			}
		})
	}
}

func TestExtractSignature_HeaderPrecedence(t *testing.T) {
	req := httptest.NewRequest("POST", "/callback", bytes.NewReader([]byte("{}")))
	req.Header.Set("X-Signature", "x-sig-value")
	req.Header.Set("X-HIP-Signature", "hip-sig-value")

	got := ExtractSignature(req)
	if got != "x-sig-value" {
		t.Fatalf("ExtractSignature() = %q, want %q", got, "x-sig-value")
	}
}
