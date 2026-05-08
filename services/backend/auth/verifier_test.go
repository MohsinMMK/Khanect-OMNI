package auth

import (
	"crypto/rsa"
	"encoding/base64"
	"errors"
	"math/big"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// signToken creates a JWT signed with the given RSA key and injects the kid header.
func signToken(privateKey *rsa.PrivateKey, kid string, claims jwt.MapClaims) (string, error) {
	token := jwt.NewWithClaims(jwt.SigningMethodRS256, claims)
	token.Header["kid"] = kid
	return token.SignedString(privateKey)
}

// rsaKeyToJWKS builds a JWKS containing a single VerifierJWK derived from the RSA private key.
func rsaKeyToJWKS(privateKey *rsa.PrivateKey, kid string) *JWKS {
	modulus := privateKey.PublicKey.N.Bytes()
	exponent := big.NewInt(int64(privateKey.PublicKey.E)).Bytes()
	return &JWKS{
		Keys: []VerifierJWK{
			{
				KeyType:   "RSA",
				KeyID:     kid,
				Algorithm: "RS256",
				Usage:     "sig",
				Modulus:   base64.RawURLEncoding.EncodeToString(modulus),
				Exponent:  base64.RawURLEncoding.EncodeToString(exponent),
			},
		},
	}
}

// newTestVerifier creates a TokenVerifier pre-seeded with a JWKS built from the provided key.
// The cleanupSeenTokens goroutine will leak across tests; this is acceptable for unit tests.
func newTestVerifier(t *testing.T, privateKey *rsa.PrivateKey) *TokenVerifier {
	t.Helper()
	jwks := rsaKeyToJWKS(privateKey, "test-key-1")
	return NewTokenVerifierWithJWKS("https://test.supabase.co", "test-audience", jwks)
}

// standardClaims returns a jwt.MapClaims map that will pass verification.
func standardClaims() jwt.MapClaims {
	now := time.Now()
	return jwt.MapClaims{
		"sub":         "user-123",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(1 * time.Hour).Unix(),
		"iat":         now.Unix(),
		"nbf":         now.Add(-1 * time.Minute).Unix(),
		"jti":         "token-123",
		"x-user-id":   "user-123",
		"x-tenant-id": "tenant-456",
		"x-role":      "admin",
		"email":       "test@example.com",
	}
}

func TestVerifyToken_Valid(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	claims := standardClaims()
	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	got, err := verifier.VerifyToken(tokenString)
	if err != nil {
		t.Fatalf("VerifyToken error: %v", err)
	}

	if got.Subject != "user-123" {
		t.Errorf("Subject = %q, want %q", got.Subject, "user-123")
	}
	if got.Issuer != "https://test.supabase.co" {
		t.Errorf("Issuer = %q, want %q", got.Issuer, "https://test.supabase.co")
	}
	if len(got.Audience) != 1 || got.Audience[0] != "test-audience" {
		t.Errorf("Audience = %v, want [test-audience]", got.Audience)
	}
	if got.TokenID != "token-123" {
		t.Errorf("TokenID = %q, want %q", got.TokenID, "token-123")
	}
	if got.UserID != "user-123" {
		t.Errorf("UserID = %q, want %q", got.UserID, "user-123")
	}
	if got.TenantID != "tenant-456" {
		t.Errorf("TenantID = %q, want %q", got.TenantID, "tenant-456")
	}
	if got.Role != "admin" {
		t.Errorf("Role = %q, want %q", got.Role, "admin")
	}
	if got.Email != "test@example.com" {
		t.Errorf("Email = %q, want %q", got.Email, "test@example.com")
	}
	if got.ExpiresAt.IsZero() {
		t.Error("ExpiresAt is zero")
	}
	if got.IssuedAt.IsZero() {
		t.Error("IssuedAt is zero")
	}
	if got.NotBefore.IsZero() {
		t.Error("NotBefore is zero")
	}
}

func TestVerifyToken_Expired(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	now := time.Now()
	claims := jwt.MapClaims{
		"sub":         "user-123",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(-1 * time.Hour).Unix(),
		"iat":         now.Add(-2 * time.Hour).Unix(),
		"nbf":         now.Add(-2 * time.Hour).Unix(),
		"jti":         "expired-token-id",
		"x-user-id":   "user-123",
		"x-tenant-id": "tenant-456",
	}

	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrExpiredToken) {
		t.Errorf("error = %v, want %v", err, ErrExpiredToken)
	}
}

func TestVerifyToken_NotYetValid(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	now := time.Now()
	claims := jwt.MapClaims{
		"sub":         "user-123",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(2 * time.Hour).Unix(),
		"iat":         now.Add(1 * time.Hour).Unix(),
		"nbf":         now.Add(1 * time.Hour).Unix(),
		"jti":         "future-token-id",
		"x-user-id":   "user-123",
		"x-tenant-id": "tenant-456",
	}

	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrTokenNotYetValid) {
		t.Errorf("error = %v, want %v", err, ErrTokenNotYetValid)
	}
}

func TestVerifyToken_InvalidSignature(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	// Sign with a different key.
	wrongKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate wrong key: %v", err)
	}

	claims := standardClaims()
	tokenString, err := signToken(wrongKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrInvalidSignature) {
		t.Errorf("error = %v, want %v", err, ErrInvalidSignature)
	}
}

func TestVerifyToken_Malformed(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	_, err = verifier.VerifyToken("not.a.jwt")
	if !errors.Is(err, ErrMalformedToken) {
		t.Errorf("error = %v, want %v", err, ErrMalformedToken)
	}
}

func TestVerifyToken_MissingKeyID(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	// Sign without setting the kid header.
	token := jwt.NewWithClaims(jwt.SigningMethodRS256, standardClaims())
	tokenString, err := token.SignedString(privateKey)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrMalformedToken) {
		t.Errorf("error = %v, want %v", err, ErrMalformedToken)
	}
}

func TestVerifyToken_WrongIssuer(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	claims := standardClaims()
	claims["iss"] = "https://evil.com"

	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrInvalidIssuer) {
		t.Errorf("error = %v, want %v", err, ErrInvalidIssuer)
	}
}

func TestVerifyToken_WrongAudience(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	claims := standardClaims()
	claims["aud"] = []string{"wrong-audience"}

	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrInvalidAudience) {
		t.Errorf("error = %v, want %v", err, ErrInvalidAudience)
	}
}

func TestVerifyToken_MissingUserID(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	// Omit both sub and x-user-id.
	claims := jwt.MapClaims{
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         time.Now().Add(1 * time.Hour).Unix(),
		"iat":         time.Now().Unix(),
		"jti":         "missing-uid",
		"x-tenant-id": "tenant-456",
	}

	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrInvalidClaims) {
		t.Errorf("error = %v, want %v", err, ErrInvalidClaims)
	}
}

func TestVerifyToken_Replay(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	claims := standardClaims()
	claims["jti"] = "replay-token-id"

	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	// First verification should succeed.
	_, err = verifier.VerifyToken(tokenString)
	if err != nil {
		t.Fatalf("first VerifyToken error: %v", err)
	}

	// Second verification with same jti should fail.
	_, err = verifier.VerifyToken(tokenString)
	if !errors.Is(err, ErrReplayDetected) {
		t.Errorf("second VerifyToken error = %v, want %v", err, ErrReplayDetected)
	}
}

func TestGetPublicKey_CacheHit(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	// First call populates the internal cache reference.
	key1, err := verifier.getPublicKey("test-key-1")
	if err != nil {
		t.Fatalf("first getPublicKey error: %v", err)
	}
	if key1 == nil {
		t.Fatal("first getPublicKey returned nil key")
	}

	// Second call should hit the cached JWKS and return the same key.
	key2, err := verifier.getPublicKey("test-key-1")
	if err != nil {
		t.Fatalf("second getPublicKey error: %v", err)
	}
	if key2 == nil {
		t.Fatal("second getPublicKey returned nil key")
	}

	if key1.N.Cmp(key2.N) != 0 || key1.E != key2.E {
		t.Error("cached key mismatch")
	}
}

func TestExtractClaims(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	now := time.Now()
	claims := jwt.MapClaims{
		"sub":         "sub-001",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience", "extra-aud"},
		"exp":         now.Add(1 * time.Hour).Unix(),
		"iat":         now.Unix(),
		"nbf":         now.Add(-1 * time.Minute).Unix(),
		"jti":         "jti-001",
		"x-user-id":   "user-001",
		"x-tenant-id": "tenant-001",
		"x-role":      "provider",
		"email":       "a@b.com",
	}

	tokenString, err := signToken(privateKey, "test-key-1", claims)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	parsedToken, err := jwt.Parse(tokenString, func(token *jwt.Token) (any, error) {
		return &privateKey.PublicKey, nil
	}, jwt.WithValidMethods([]string{"RS256"}))
	if err != nil {
		t.Fatalf("parse token: %v", err)
	}

	got, err := verifier.extractClaims(parsedToken)
	if err != nil {
		t.Fatalf("extractClaims error: %v", err)
	}

	if got.Subject != "sub-001" {
		t.Errorf("Subject = %q, want %q", got.Subject, "sub-001")
	}
	if got.Issuer != "https://test.supabase.co" {
		t.Errorf("Issuer = %q, want %q", got.Issuer, "https://test.supabase.co")
	}
	if len(got.Audience) != 2 || got.Audience[0] != "test-audience" || got.Audience[1] != "extra-aud" {
		t.Errorf("Audience = %v, want [test-audience extra-aud]", got.Audience)
	}
	if got.TokenID != "jti-001" {
		t.Errorf("TokenID = %q, want %q", got.TokenID, "jti-001")
	}
	if got.UserID != "user-001" {
		t.Errorf("UserID = %q, want %q", got.UserID, "user-001")
	}
	if got.TenantID != "tenant-001" {
		t.Errorf("TenantID = %q, want %q", got.TenantID, "tenant-001")
	}
	if got.Role != "provider" {
		t.Errorf("Role = %q, want %q", got.Role, "provider")
	}
	if got.Email != "a@b.com" {
		t.Errorf("Email = %q, want %q", got.Email, "a@b.com")
	}

	// Fallback: when x-user-id is absent, sub should map to UserID.
	claimsNoUserID := jwt.MapClaims{
		"sub":         "sub-002",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(1 * time.Hour).Unix(),
		"iat":         now.Unix(),
		"jti":         "jti-002",
		"x-tenant-id": "tenant-002",
	}

	tokenString2, err := signToken(privateKey, "test-key-1", claimsNoUserID)
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}

	parsedToken2, err := jwt.Parse(tokenString2, func(token *jwt.Token) (any, error) {
		return &privateKey.PublicKey, nil
	}, jwt.WithValidMethods([]string{"RS256"}))
	if err != nil {
		t.Fatalf("parse token: %v", err)
	}

	got2, err := verifier.extractClaims(parsedToken2)
	if err != nil {
		t.Fatalf("extractClaims fallback error: %v", err)
	}
	if got2.UserID != "sub-002" {
		t.Errorf("UserID fallback = %q, want %q", got2.UserID, "sub-002")
	}
}

func TestValidateAudience(t *testing.T) {
	privateKey, err := generateTestRSAKey()
	if err != nil {
		t.Fatalf("generate test key: %v", err)
	}
	verifier := newTestVerifier(t, privateKey)

	tests := []struct {
		name      string
		audiences []string
		want      bool
	}{
		{
			name:      "single match",
			audiences: []string{"test-audience"},
			want:      true,
		},
		{
			name:      "match among many",
			audiences: []string{"other", "test-audience", "another"},
			want:      true,
		},
		{
			name:      "no match",
			audiences: []string{"wrong-audience", "another-wrong"},
			want:      false,
		},
		{
			name:      "empty list",
			audiences: []string{},
			want:      false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := verifier.validateAudience(tt.audiences)
			if got != tt.want {
				t.Errorf("validateAudience(%v) = %v, want %v", tt.audiences, got, tt.want)
			}
		})
	}
}
