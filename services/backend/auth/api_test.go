package auth

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"math/big"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

func generateTestJWT(privateKey *rsa.PrivateKey, claims jwt.MapClaims) (string, error) {
	token := jwt.NewWithClaims(jwt.SigningMethodRS256, claims)
	token.Header["kid"] = "test-key-1"
	return token.SignedString(privateKey)
}

func createTestVerifier(t *testing.T, privateKey *rsa.PrivateKey) *TokenVerifier {
	modulus := privateKey.PublicKey.N.Bytes()
	exponent := big.NewInt(int64(privateKey.PublicKey.E)).Bytes()

	jwks := &JWKS{
		Keys: []VerifierJWK{
			{
				KeyType:   "RSA",
				KeyID:     "test-key-1",
				Algorithm: "RS256",
				Usage:     "sig",
				Modulus:   base64.RawURLEncoding.EncodeToString(modulus),
				Exponent:  base64.RawURLEncoding.EncodeToString(exponent),
			},
		},
	}

	return NewTokenVerifierWithJWKS("https://test.supabase.co", "test-audience", jwks)
}

func setupTestServiceWithVerifier(t *testing.T, privateKey *rsa.PrivateKey) *Service {
	return &Service{
		verifier: createTestVerifier(t, privateKey),
		tokenService: NewTokenService(&Middleware{
			config: &AuthGatewayConfig{
				SupabaseURL:     "https://test.supabase.co",
				SupabaseAnonKey: "test-anon-key",
			},
		}),
	}
}

func TestService_VerifyToken_Success(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	now := time.Now()

	tokenString, err := generateTestJWT(privateKey, jwt.MapClaims{
		"sub":         "user-1",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(1 * time.Hour).Unix(),
		"iat":         now.Unix(),
		"jti":         "token-123",
		"x-user-id":   "user-1",
		"x-tenant-id": "tenant-1",
		"x-role":      "admin",
		"email":       "test@example.com",
	})
	if err != nil {
		t.Fatalf("Failed to generate token: %v", err)
	}

	resp, err := svc.VerifyToken(context.Background(), &VerifyRequest{Token: tokenString})
	if err != nil {
		t.Fatalf("VerifyToken() error = %v", err)
	}
	if !resp.Valid {
		t.Error("Valid = false, want true")
	}
	if resp.Claims == nil {
		t.Fatal("Claims is nil")
	}
	if resp.Claims.UserID != "user-1" {
		t.Errorf("UserID = %v, want %v", resp.Claims.UserID, "user-1")
	}
	if resp.Claims.TenantID != "tenant-1" {
		t.Errorf("TenantID = %v, want %v", resp.Claims.TenantID, "tenant-1")
	}
}

func TestService_VerifyToken_MissingToken(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)

	resp, err := svc.VerifyToken(context.Background(), &VerifyRequest{Token: ""})
	if err != nil {
		t.Fatalf("VerifyToken() error = %v", err)
	}
	if resp.Valid {
		t.Error("Valid = true, want false")
	}
	if !strings.Contains(resp.Error, "missing") {
		t.Errorf("Error = %q, want contains 'missing'", resp.Error)
	}
}

func TestService_VerifyToken_WithBearerPrefix(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	now := time.Now()

	tokenString, err := generateTestJWT(privateKey, jwt.MapClaims{
		"sub":         "user-1",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(1 * time.Hour).Unix(),
		"iat":         now.Unix(),
		"jti":         "token-123",
		"x-user-id":   "user-1",
		"x-tenant-id": "tenant-1",
		"x-role":      "admin",
	})
	if err != nil {
		t.Fatalf("Failed to generate token: %v", err)
	}

	resp, err := svc.VerifyToken(context.Background(), &VerifyRequest{Token: "Bearer " + tokenString})
	if err != nil {
		t.Fatalf("VerifyToken() error = %v", err)
	}
	if !resp.Valid {
		t.Error("Valid = false, want true")
	}
}

func TestService_VerifyToken_InvalidSignature(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	// Generate a different key to sign with
	wrongKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate wrong key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	now := time.Now()

	tokenString, err := generateTestJWT(wrongKey, jwt.MapClaims{
		"sub":         "user-1",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(1 * time.Hour).Unix(),
		"iat":         now.Unix(),
		"jti":         "token-123",
		"x-user-id":   "user-1",
		"x-tenant-id": "tenant-1",
		"x-role":      "admin",
	})
	if err != nil {
		t.Fatalf("Failed to generate token: %v", err)
	}

	resp, err := svc.VerifyToken(context.Background(), &VerifyRequest{Token: tokenString})
	if err != nil {
		t.Fatalf("VerifyToken() error = %v", err)
	}
	if resp.Valid {
		t.Error("Valid = true, want false")
	}
	if resp.Error == "" {
		t.Error("Error is empty")
	}
}

func TestService_VerifyToken_Uninitialized(t *testing.T) {
	svc := &Service{verifier: nil, tokenService: nil}

	_, err := svc.VerifyToken(context.Background(), &VerifyRequest{Token: "valid-token"})
	if err == nil {
		t.Fatal("VerifyToken() error = nil, want error")
	}
}

func TestService_IntrospectToken_Active(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	now := time.Now()

	tokenString, err := generateTestJWT(privateKey, jwt.MapClaims{
		"sub":         "user-1",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(1 * time.Hour).Unix(),
		"iat":         now.Unix(),
		"nbf":         now.Add(-1 * time.Minute).Unix(),
		"jti":         "token-123",
		"x-user-id":   "user-1",
		"x-tenant-id": "tenant-1",
		"x-role":      "admin",
		"email":       "test@example.com",
	})
	if err != nil {
		t.Fatalf("Failed to generate token: %v", err)
	}

	resp, err := svc.IntrospectToken(context.Background(), &IntrospectRequest{Token: tokenString})
	if err != nil {
		t.Fatalf("IntrospectToken() error = %v", err)
	}
	if !resp.Active {
		t.Error("Active = false, want true")
	}
	if resp.TokenType != "Bearer" {
		t.Errorf("TokenType = %v, want Bearer", resp.TokenType)
	}
	if resp.Sub != "user-1" {
		t.Errorf("Sub = %v, want %v", resp.Sub, "user-1")
	}
	if resp.TenantID != "tenant-1" {
		t.Errorf("TenantID = %v, want %v", resp.TenantID, "tenant-1")
	}
}

func TestService_IntrospectToken_Expired(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	now := time.Now()

	tokenString, err := generateTestJWT(privateKey, jwt.MapClaims{
		"sub":         "user-1",
		"iss":         "https://test.supabase.co",
		"aud":         []string{"test-audience"},
		"exp":         now.Add(-1 * time.Hour).Unix(),
		"iat":         now.Add(-2 * time.Hour).Unix(),
		"nbf":         now.Add(-2 * time.Hour).Unix(),
		"jti":         "token-123",
		"x-user-id":   "user-1",
		"x-tenant-id": "tenant-1",
	})
	if err != nil {
		t.Fatalf("Failed to generate token: %v", err)
	}

	resp, err := svc.IntrospectToken(context.Background(), &IntrospectRequest{Token: tokenString})
	if err != nil {
		t.Fatalf("IntrospectToken() error = %v", err)
	}
	if resp.Active {
		t.Error("Active = true, want false")
	}
}

func TestService_IntrospectToken_Invalid(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)

	resp, err := svc.IntrospectToken(context.Background(), &IntrospectRequest{Token: "not-a-valid-jwt"})
	if err != nil {
		t.Fatalf("IntrospectToken() error = %v", err)
	}
	if resp.Active {
		t.Error("Active = true, want false")
	}
}

func TestService_IntrospectToken_Empty(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)

	resp, err := svc.IntrospectToken(context.Background(), &IntrospectRequest{Token: ""})
	if err != nil {
		t.Fatalf("IntrospectToken() error = %v", err)
	}
	if resp.Active {
		t.Error("Active = true, want false")
	}
}

func TestService_RefreshAccessToken_Success(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	ctx := context.Background()

	refreshToken, err := svc.tokenService.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	resp, err := svc.RefreshAccessToken(ctx, &TokenRefreshRequest{RefreshToken: refreshToken})
	if err != nil {
		t.Fatalf("RefreshAccessToken() error = %v", err)
	}
	if resp.AccessToken == "" {
		t.Error("AccessToken is empty")
	}
	if resp.TokenType != "Bearer" {
		t.Errorf("TokenType = %v, want Bearer", resp.TokenType)
	}
}

func TestService_RefreshAccessToken_Empty(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	ctx := context.Background()

	_, err = svc.RefreshAccessToken(ctx, &TokenRefreshRequest{RefreshToken: ""})
	if err == nil {
		t.Fatal("RefreshAccessToken() error = nil, want error")
	}
}

func TestService_RefreshAccessToken_Invalid(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	ctx := context.Background()

	_, err = svc.RefreshAccessToken(ctx, &TokenRefreshRequest{RefreshToken: "invalid-token"})
	if err == nil {
		t.Fatal("RefreshAccessToken() error = nil, want error")
	}
}

func TestService_RevokeToken_Success(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	ctx := context.Background()

	refreshToken, err := svc.tokenService.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	resp, err := svc.RevokeToken(ctx, &RevokeRequest{Token: refreshToken})
	if err != nil {
		t.Fatalf("RevokeToken() error = %v", err)
	}
	if !resp.Revoked {
		t.Error("Revoked = false, want true")
	}
}

func TestService_RevokeToken_Empty(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	ctx := context.Background()

	_, err = svc.RevokeToken(ctx, &RevokeRequest{Token: ""})
	if err == nil {
		t.Fatal("RevokeToken() error = nil, want error")
	}
}

func TestService_RevokeToken_Unknown(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)
	ctx := context.Background()

	_, err = svc.RevokeToken(ctx, &RevokeRequest{Token: "unknown-token"})
	if err == nil {
		t.Fatal("RevokeToken() error = nil, want error")
	}
}

func TestService_GetCurrentUser_Authenticated(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)

	claims := &Claims{
		Subject:   "user-1",
		Issuer:    "https://test.supabase.co",
		Audience:  []string{"test-audience"},
		ExpiresAt: time.Now().Add(1 * time.Hour),
		IssuedAt:  time.Now(),
		TokenID:   "token-123",
		UserID:    "user-1",
		TenantID:  "tenant-1",
		Role:      "admin",
		Email:     "test@example.com",
	}

	ctx := ContextWithClaims(context.Background(), claims)
	ctx = ContextWithUser(ctx, &UserContext{UserID: "user-1", TenantID: "tenant-1", Role: "admin"})

	resp, err := svc.GetCurrentUser(ctx)
	if err != nil {
		t.Fatalf("GetCurrentUser() error = %v", err)
	}
	if resp.UserID != "user-1" {
		t.Errorf("UserID = %v, want %v", resp.UserID, "user-1")
	}
	if resp.TenantID != "tenant-1" {
		t.Errorf("TenantID = %v, want %v", resp.TenantID, "tenant-1")
	}
}

func TestService_GetCurrentUser_Unauthenticated(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)

	_, err = svc.GetCurrentUser(context.Background())
	if err == nil {
		t.Fatal("GetCurrentUser() error = nil, want error")
	}
}

func TestService_HealthCheck(t *testing.T) {
	privateKey, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("Failed to generate test key: %v", err)
	}

	svc := setupTestServiceWithVerifier(t, privateKey)

	req := httptest.NewRequest("GET", "/health", nil)
	rec := httptest.NewRecorder()

	svc.HealthCheck(context.Background(), rec, req)

	if rec.Code != http.StatusOK {
		t.Errorf("Status = %d, want %d", rec.Code, http.StatusOK)
	}

	contentType := rec.Header().Get("Content-Type")
	if contentType != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", contentType)
	}
}

func TestService_HealthCheck_Uninitialized(t *testing.T) {
	svc := &Service{verifier: nil, tokenService: nil}

	req := httptest.NewRequest("GET", "/health", nil)
	rec := httptest.NewRecorder()

	svc.HealthCheck(context.Background(), rec, req)

	if rec.Code != http.StatusOK {
		t.Errorf("Status = %d, want %d", rec.Code, http.StatusOK)
	}
}
