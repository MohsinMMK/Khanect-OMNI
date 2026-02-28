// Package fixtures provides test fixtures for authentication testing.
package fixtures

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"math/big"
	"time"

	"khanect/services/backend/auth"
)

// TestKeys holds cryptographic keys for testing.
type TestKeys struct {
	RSAPrivateKey *rsa.PrivateKey
	RSAPublicKey  *rsa.PublicKey
	ECPrivateKey  *ecdsa.PrivateKey
	ECPublicKey   *ecdsa.PublicKey
}

// TestTokenBuilder builds JWT tokens for testing.
type TestTokenBuilder struct {
	keys       *TestKeys
	issuer     string
	audience   string
	alg        string
}

// NewTestKeys generates new test cryptographic keys.
func NewTestKeys() (*TestKeys, error) {
	// Generate RSA key pair
	rsaKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		return nil, fmt.Errorf("failed to generate RSA key: %w", err)
	}

	// Generate EC key pair
	ecKey, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		return nil, fmt.Errorf("failed to generate EC key: %w", err)
	}

	return &TestKeys{
		RSAPrivateKey: rsaKey,
		RSAPublicKey:  &rsaKey.PublicKey,
		ECPrivateKey:  ecKey,
		ECPublicKey:   &ecKey.PublicKey,
	}, nil
}

// NewTestTokenBuilder creates a new token builder for testing.
func NewTestTokenBuilder(keys *TestKeys) *TestTokenBuilder {
	return &TestTokenBuilder{
		keys:     keys,
		issuer:   "https://test-auth.khanect.local",
		audience: "khanect-test-api",
		alg:      "RS256",
	}
}

// WithIssuer sets the issuer.
func (b *TestTokenBuilder) WithIssuer(issuer string) *TestTokenBuilder {
	b.issuer = issuer
	return b
}

// WithAudience sets the audience.
func (b *TestTokenBuilder) WithAudience(audience string) *TestTokenBuilder {
	b.audience = audience
	return b
}

// WithAlgorithm sets the signing algorithm.
func (b *TestTokenBuilder) WithAlgorithm(alg string) *TestTokenBuilder {
	b.alg = alg
	return b
}

// BuildValidToken creates a valid JWT token with the specified claims.
func (b *TestTokenBuilder) BuildValidToken(userID, tenantID, role string) (string, *auth.Claims, error) {
	now := time.Now()
	claims := map[string]interface{}{
		"sub":         userID,
		"iss":         b.issuer,
		"aud":         []string{b.audience},
		"iat":         now.Unix(),
		"exp":         now.Add(15 * time.Minute).Unix(),
		"nbf":         now.Unix(),
		"jti":         generateJTI(),
		"x-user-id":   userID,
		"x-tenant-id": tenantID,
		"x-role":      role,
		"email":       fmt.Sprintf("%s@test.com", userID),
	}

	token, err := b.buildJWT(claims)
	if err != nil {
		return "", nil, err
	}

	authClaims := &auth.Claims{
		Subject:   userID,
		Issuer:    b.issuer,
		Audience:  []string{b.audience},
		ExpiresAt: now.Add(15 * time.Minute),
		IssuedAt:  now,
		NotBefore: now,
		TokenID:   claims["jti"].(string),
		UserID:    userID,
		TenantID:  tenantID,
		Role:      role,
		Email:     fmt.Sprintf("%s@test.com", userID),
	}

	return token, authClaims, nil
}

// BuildExpiredToken creates an expired JWT token.
func (b *TestTokenBuilder) BuildExpiredToken(userID, tenantID, role string) (string, error) {
	now := time.Now()
	claims := map[string]interface{}{
		"sub":         userID,
		"iss":         b.issuer,
		"aud":         []string{b.audience},
		"iat":         now.Add(-30 * time.Minute).Unix(),
		"exp":         now.Add(-15 * time.Minute).Unix(),
		"nbf":         now.Add(-30 * time.Minute).Unix(),
		"jti":         generateJTI(),
		"x-user-id":   userID,
		"x-tenant-id": tenantID,
		"x-role":      role,
		"email":       fmt.Sprintf("%s@test.com", userID),
	}

	return b.buildJWT(claims)
}

// BuildFutureToken creates a token that is not yet valid.
func (b *TestTokenBuilder) BuildFutureToken(userID, tenantID, role string) (string, error) {
	now := time.Now()
	claims := map[string]interface{}{
		"sub":         userID,
		"iss":         b.issuer,
		"aud":         []string{b.audience},
		"iat":         now.Add(30 * time.Minute).Unix(),
		"exp":         now.Add(45 * time.Minute).Unix(),
		"nbf":         now.Add(30 * time.Minute).Unix(),
		"jti":         generateJTI(),
		"x-user-id":   userID,
		"x-tenant-id": tenantID,
		"x-role":      role,
		"email":       fmt.Sprintf("%s@test.com", userID),
	}

	return b.buildJWT(claims)
}

// BuildTokenWithWrongIssuer creates a token with an invalid issuer.
func (b *TestTokenBuilder) BuildTokenWithWrongIssuer(userID, tenantID, role string) (string, error) {
	now := time.Now()
	claims := map[string]interface{}{
		"sub":         userID,
		"iss":         "https://malicious-issuer.com",
		"aud":         []string{b.audience},
		"iat":         now.Unix(),
		"exp":         now.Add(15 * time.Minute).Unix(),
		"nbf":         now.Unix(),
		"jti":         generateJTI(),
		"x-user-id":   userID,
		"x-tenant-id": tenantID,
		"x-role":      role,
		"email":       fmt.Sprintf("%s@test.com", userID),
	}

	return b.buildJWT(claims)
}

// BuildTokenWithWrongAudience creates a token with an invalid audience.
func (b *TestTokenBuilder) BuildTokenWithWrongAudience(userID, tenantID, role string) (string, error) {
	now := time.Now()
	claims := map[string]interface{}{
		"sub":         userID,
		"iss":         b.issuer,
		"aud":         []string{"wrong-audience"},
		"iat":         now.Unix(),
		"exp":         now.Add(15 * time.Minute).Unix(),
		"nbf":         now.Unix(),
		"jti":         generateJTI(),
		"x-user-id":   userID,
		"x-tenant-id": tenantID,
		"x-role":      role,
		"email":       fmt.Sprintf("%s@test.com", userID),
	}

	return b.buildJWT(claims)
}

// BuildTokenWithMissingClaims creates a token with missing required claims.
func (b *TestTokenBuilder) BuildTokenWithMissingClaims() (string, error) {
	now := time.Now()
	claims := map[string]interface{}{
		"iss": b.issuer,
		"aud": []string{b.audience},
		"iat": now.Unix(),
		"exp": now.Add(15 * time.Minute).Unix(),
		"jti": generateJTI(),
		// Missing: sub, x-user-id, x-tenant-id
	}

	return b.buildJWT(claims)
}

// BuildTokenWithInvalidSignature creates a token with an invalid signature.
func (b *TestTokenBuilder) BuildTokenWithInvalidSignature(userID, tenantID, role string) (string, error) {
	now := time.Now()
	claims := map[string]interface{}{
		"sub":         userID,
		"iss":         b.issuer,
		"aud":         []string{b.audience},
		"iat":         now.Unix(),
		"exp":         now.Add(15 * time.Minute).Unix(),
		"nbf":         now.Unix(),
		"jti":         generateJTI(),
		"x-user-id":   userID,
		"x-tenant-id": tenantID,
		"x-role":      role,
	}

	// Build token with correct payload but wrong signature
	payload, err := b.buildJWT(claims)
	if err != nil {
		return "", err
	}

	// Replace signature with garbage
	parts := []string{
		payload[:findNth(payload, '.', 1)],
		payload[findNth(payload, '.', 1)+1 : findNth(payload, '.', 2)],
		"invalid-signature-data",
	}

	return parts[0] + "." + parts[1] + "." + parts[2], nil
}

// BuildMalformedToken creates a malformed token.
func (b *TestTokenBuilder) BuildMalformedToken() string {
	return "not.a.valid.jwt.token"
}

// BuildIncompleteToken creates a token missing parts.
func (b *TestTokenBuilder) BuildIncompleteToken() string {
	return "header.payload"
}

// buildJWT creates a JWT token from claims.
func (b *TestTokenBuilder) buildJWT(claims map[string]interface{}) (string, error) {
	header := map[string]string{
		"alg": b.alg,
		"typ": "JWT",
		"kid": "test-key-1",
	}

	headerJSON, err := json.Marshal(header)
	if err != nil {
		return "", err
	}

	claimsJSON, err := json.Marshal(claims)
	if err != nil {
		return "", err
	}

	headerB64 := base64.RawURLEncoding.EncodeToString(headerJSON)
	claimsB64 := base64.RawURLEncoding.EncodeToString(claimsJSON)

	// Create signature (simplified for testing)
	signingInput := headerB64 + "." + claimsB64
	signature := b.sign(signingInput)

	return signingInput + "." + signature, nil
}

// sign creates a signature for the input.
func (b *TestTokenBuilder) sign(input string) string {
	// In a real implementation, this would properly sign with the private key
	// For testing, we create a deterministic "signature"
	hash := make([]byte, 32)
	for i := 0; i < len(input) && i < 32; i++ {
		hash[i] = input[i]
	}
	return base64.RawURLEncoding.EncodeToString(hash)
}

// generateJTI generates a unique JWT ID.
func generateJTI() string {
	b := make([]byte, 16)
	//nolint:errcheck // crypto/rand.Read never fails on modern systems
	rand.Read(b)
	return base64.RawURLEncoding.EncodeToString(b)[:22]
}

// findNth finds the nth occurrence of a character in a string.
func findNth(s string, c byte, n int) int {
	count := 0
	for i := 0; i < len(s); i++ {
		if s[i] == c {
			count++
			if count == n {
				return i
			}
		}
	}
	return -1
}

// TestUser represents a test user.
type TestUser struct {
	ID       string
	TenantID string
	Role     string
	Email    string
}

// TestUsers provides pre-defined test users.
var TestUsers = struct {
	Admin        TestUser
	Provider     TestUser
	Patient      TestUser
	Staff        TestUser
	MultiTenant1 TestUser
	MultiTenant2 TestUser
}{
	Admin: TestUser{
		ID:       "user-admin-001",
		TenantID: "tenant-main-001",
		Role:     "admin",
		Email:    "admin@test-hospital.com",
	},
	Provider: TestUser{
		ID:       "user-provider-001",
		TenantID: "tenant-main-001",
		Role:     "provider",
		Email:    "provider@test-hospital.com",
	},
	Patient: TestUser{
		ID:       "user-patient-001",
		TenantID: "tenant-main-001",
		Role:     "patient",
		Email:    "patient@example.com",
	},
	Staff: TestUser{
		ID:       "user-staff-001",
		TenantID: "tenant-main-001",
		Role:     "staff",
		Email:    "staff@test-hospital.com",
	},
	MultiTenant1: TestUser{
		ID:       "user-multi-001",
		TenantID: "tenant-main-001",
		Role:     "provider",
		Email:    "multi@test.com",
	},
	MultiTenant2: TestUser{
		ID:       "user-multi-001",
		TenantID: "tenant-second-002",
		Role:     "provider",
		Email:    "multi@test.com",
	},
}

// AuthConfig returns a standard test auth configuration.
func AuthConfig() auth.Config {
	return auth.Config{
		Issuer:          "https://test-auth.khanect.local",
		Audience:        "khanect-test-api",
		JWKSURL:         "https://test-auth.khanect.local/.well-known/jwks.json",
		ClockSkewLeeway: 30 * time.Second,
	}
}

// CorrelationIDs provides test correlation IDs.
var CorrelationIDs = struct {
	Valid1 string
	Valid2 string
	Valid3 string
}{
	Valid1: "corr-test-001-abc123",
	Valid2: "corr-test-002-def456",
	Valid3: "corr-test-003-ghi789",
}
