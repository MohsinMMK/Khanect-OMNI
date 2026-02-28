// Package auth provides JWT validation tests.
package auth

import (
	"context"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

func TestValidateToken_ValidToken(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		ExpectedAudience:  "authenticated",
		ExpectedIssuer:    "test-issuer",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create a valid token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":       "user-123",
		"email":     "test@example.com",
		"role":      "admin",
		"tenant_id": "tenant-456",
		"aud":       "authenticated",
		"iss":       "test-issuer",
		"exp":       time.Now().Add(1 * time.Hour).Unix(),
		"iat":       time.Now().Unix(),
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	claims, err := ValidateToken(context.Background(), tokenString, config)
	if err != nil {
		t.Errorf("Expected valid token, got error: %v", err)
	}

	if claims.Sub != "user-123" {
		t.Errorf("Expected sub=user-123, got %s", claims.Sub)
	}

	if claims.TenantID != "tenant-456" {
		t.Errorf("Expected tenant_id=tenant-456, got %s", claims.TenantID)
	}
}

func TestValidateToken_ExpiredToken(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create an expired token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"exp": time.Now().Add(-1 * time.Hour).Unix(),
		"iat": time.Now().Add(-2 * time.Hour).Unix(),
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	_, err = ValidateToken(context.Background(), tokenString, config)
	if err == nil {
		t.Error("Expected error for expired token, got nil")
	}
}

func TestValidateToken_InvalidSignature(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create a token with wrong secret
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
		"iat": time.Now().Unix(),
	})

	tokenString, err := token.SignedString([]byte("wrong-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	_, err = ValidateToken(context.Background(), tokenString, config)
	if err == nil {
		t.Error("Expected error for invalid signature, got nil")
	}
}

func TestValidateToken_WrongAudience(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		ExpectedAudience:  "authenticated",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create a token with wrong audience
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"aud": "wrong-audience",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
		"iat": time.Now().Unix(),
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	_, err = ValidateToken(context.Background(), tokenString, config)
	if err == nil {
		t.Error("Expected error for wrong audience, got nil")
	}
}

func TestValidateToken_WrongIssuer(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		ExpectedIssuer:    "test-issuer",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create a token with wrong issuer
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"iss": "wrong-issuer",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
		"iat": time.Now().Unix(),
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	_, err = ValidateToken(context.Background(), tokenString, config)
	if err == nil {
		t.Error("Expected error for wrong issuer, got nil")
	}
}

func TestValidateToken_MissingClaims(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create a token without required claims
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"exp": time.Now().Add(1 * time.Hour).Unix(),
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	claims, err := ValidateToken(context.Background(), tokenString, config)
	if err != nil {
		t.Errorf("Token without optional claims should still be valid: %v", err)
	}

	if claims.Sub != "" {
		t.Errorf("Expected empty sub, got %s", claims.Sub)
	}
}

func TestExtractBearerToken(t *testing.T) {
	tests := []struct {
		name        string
		authHeader  string
		wantToken   string
		wantErr     bool
		errContains string
	}{
		{
			name:       "Valid Bearer token",
			authHeader: "Bearer valid-token-123",
			wantToken:  "valid-token-123",
			wantErr:    false,
		},
		{
			name:        "Missing Authorization header",
			authHeader:  "",
			wantErr:     true,
			errContains: "missing authorization header",
		},
		{
			name:        "Invalid format - no Bearer prefix",
			authHeader:  "invalid-token",
			wantErr:     true,
			errContains: "invalid authorization header format",
		},
		{
			name:       "Case insensitive Bearer",
			authHeader: "bearer lower-case-token",
			wantToken:  "lower-case-token",
			wantErr:    false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := &http.Request{
				Header: http.Header{
					"Authorization": []string{tt.authHeader},
				},
			}

			token, err := ExtractBearerToken(req)

			if tt.wantErr {
				if err == nil {
					t.Errorf("Expected error, got nil")
				} else if tt.errContains != "" && !strings.Contains(err.Error(), tt.errContains) {
					t.Errorf("Expected error containing %q, got %q", tt.errContains, err.Error())
				}
				return
			}

			if err != nil {
				t.Errorf("Unexpected error: %v", err)
				return
			}

			if token != tt.wantToken {
				t.Errorf("Expected token %q, got %q", tt.wantToken, token)
			}
		})
	}
}

func TestUserContext_RequireTenant(t *testing.T) {
	uc := &UserContext{
		UserID:   "user-123",
		TenantID: "tenant-456",
	}

	// Valid tenant
	if err := uc.RequireTenant("tenant-456"); err != nil {
		t.Errorf("Expected no error for matching tenant, got %v", err)
	}

	// Invalid tenant
	if err := uc.RequireTenant("tenant-999"); err == nil {
		t.Error("Expected error for non-matching tenant, got nil")
	}
}

func TestUserContext_RequireRole(t *testing.T) {
	uc := &UserContext{
		UserID:   "user-123",
		TenantID: "tenant-456",
		Role:     "admin",
	}

	// Valid role
	if err := uc.RequireRole("admin", "superadmin"); err != nil {
		t.Errorf("Expected no error for valid role, got %v", err)
	}

	// Invalid role
	if err := uc.RequireRole("user", "guest"); err == nil {
		t.Error("Expected error for invalid role, got nil")
	}
}

func TestUserContextFrom(t *testing.T) {
	ctx := context.Background()

	// No context set
	_, ok := UserContextFrom(ctx)
	if ok {
		t.Error("Expected no user context in empty context")
	}

	// Set context
	uc := &UserContext{UserID: "user-123"}
	ctx = WithUserContext(ctx, uc)

	// Retrieve context
	retrieved, ok := UserContextFrom(ctx)
	if !ok {
		t.Error("Expected user context to be found")
	}

	if retrieved.UserID != "user-123" {
		t.Errorf("Expected user ID user-123, got %s", retrieved.UserID)
	}
}

func TestRequireUserContext(t *testing.T) {
	ctx := context.Background()

	// No context - should error
	_, err := RequireUserContext(ctx)
	if err == nil {
		t.Error("Expected error for missing context")
	}

	// With context - should succeed
	uc := &UserContext{UserID: "user-123"}
	ctx = WithUserContext(ctx, uc)

	retrieved, err := RequireUserContext(ctx)
	if err != nil {
		t.Errorf("Unexpected error: %v", err)
	}

	if retrieved.UserID != "user-123" {
		t.Errorf("Expected user ID user-123, got %s", retrieved.UserID)
	}
}

// Import http for test
import "net/http"

// Import strings for test
import "strings"
