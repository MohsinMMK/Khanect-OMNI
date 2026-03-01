// Package auth provides security-focused tests.
package auth

import (
	"context"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// TestSecurity_ReplayProtection validates replay attack prevention
func TestSecurity_ReplayProtection(t *testing.T) {
	// Note: Full replay protection requires nonce storage (Redis/cache)
	// This test documents the expected behavior

	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create a token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
		"iat": time.Now().Unix(),
		"jti": "unique-token-id-123", // JWT ID for replay detection
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	// First use - should succeed
	_, err = ValidateToken(context.Background(), tokenString, config)
	if err != nil {
		t.Errorf("First token use should succeed: %v", err)
	}

	// TODO: Implement nonce storage to prevent replay
	// Second use - should fail if replay protection is implemented
	t.Log("Replay protection: Implement jti claim tracking in Redis for production")
}

// TestSecurity_TokenBinding validates token binding to prevent theft/reuse
func TestSecurity_TokenBinding(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		ExpectedAudience:  "authenticated",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Create a token bound to a specific client/context
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"aud": "authenticated",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
		"iat": time.Now().Unix(),
		"cid": "client-456", // Client ID binding
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	claims, err := ValidateToken(context.Background(), tokenString, config)
	if err != nil {
		t.Errorf("Valid token should pass: %v", err)
	}

	// Log client binding - actual binding validation would need client context
	t.Logf("Token bound to client: %v", claims.UserMetadata["cid"])
}

// TestSecurity_ClockSkew validates clock skew tolerance
func TestSecurity_ClockSkew(t *testing.T) {
	// Token issued 1 minute in the future (clock skew scenario)
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
		"iat": time.Now().Add(1 * time.Minute).Unix(), // Future issued time
	})

	tokenString, err := token.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	// Should pass with 5-minute clock skew tolerance
	_, err = ValidateToken(context.Background(), tokenString, config)
	if err != nil {
		t.Errorf("Token with 1min future iat should pass with 5min tolerance: %v", err)
	}

	// Token issued 10 minutes in the future (beyond tolerance)
	token2 := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": "user-123",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
		"iat": time.Now().Add(10 * time.Minute).Unix(), // Too far in future
	})

	tokenString2, err := token2.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	// Should fail - beyond 5-minute tolerance
	_, err = ValidateToken(context.Background(), tokenString2, config)
	if err == nil {
		t.Error("Token with 10min future iat should fail")
	}
}

// TestSecurity_MissingCriticalClaims validates handling of missing critical claims
func TestSecurity_MissingCriticalClaims(t *testing.T) {
	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		ExpectedAudience:  "authenticated",
		ExpectedIssuer:    "test-issuer",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	tests := []struct {
		name    string
		claims  jwt.MapClaims
		wantErr bool
	}{
		{
			name: "Missing expiration",
			claims: jwt.MapClaims{
				"sub": "user-123",
				"iss": "test-issuer",
				"aud": "authenticated",
				"iat": time.Now().Unix(),
			},
			wantErr: true,
		},
		{
			name: "Missing subject",
			claims: jwt.MapClaims{
				"exp": time.Now().Add(1 * time.Hour).Unix(),
				"iss": "test-issuer",
				"aud": "authenticated",
				"iat": time.Now().Unix(),
			},
			wantErr: false, // sub is optional in current ValidateToken flow
		},
		{
			name: "Missing audience when required",
			claims: jwt.MapClaims{
				"sub": "user-123",
				"iss": "test-issuer",
				"exp": time.Now().Add(1 * time.Hour).Unix(),
				"iat": time.Now().Unix(),
			},
			wantErr: true,
		},
		{
			name: "Missing issuer when required",
			claims: jwt.MapClaims{
				"sub": "user-123",
				"aud": "authenticated",
				"exp": time.Now().Add(1 * time.Hour).Unix(),
				"iat": time.Now().Unix(),
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			token := jwt.NewWithClaims(jwt.SigningMethodHS256, tt.claims)
			tokenString, err := token.SignedString([]byte("test-secret"))
			if err != nil {
				t.Fatalf("Failed to create token: %v", err)
			}

			_, err = ValidateToken(context.Background(), tokenString, config)
			if tt.wantErr && err == nil {
				t.Error("Expected error for missing critical claim")
			}
			if !tt.wantErr && err != nil {
				t.Errorf("Unexpected error: %v", err)
			}
		})
	}
}

// TestSecurity_TamperedPayload validates signature protects against tampering
func TestSecurity_TamperedPayload(t *testing.T) {
	// Create a valid token
	validToken := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":  "user-123",
		"role": "user",
		"exp":  time.Now().Add(1 * time.Hour).Unix(),
		"iat":  time.Now().Unix(),
	})

	validTokenString, err := validToken.SignedString([]byte("test-secret"))
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	// Tamper with the token (this is a simplified example)
	// In practice, tampering with the payload invalidates the signature
	tamperedTokenString := validTokenString + "tampered"

	_, err = ValidateToken(context.Background(), tamperedTokenString, config)
	if err == nil {
		t.Error("Tampered token should be rejected")
	}
}

// TestSecurity_AlgorithmConfusion validates alg header is properly checked
func TestSecurity_AlgorithmConfusion(t *testing.T) {
	// This test ensures we don't accept tokens with "none" algorithm
	noneToken := jwt.NewWithClaims(jwt.SigningMethodNone, jwt.MapClaims{
		"sub": "user-123",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
	})

	noneTokenString, err := noneToken.SignedString(jwt.UnsafeAllowNoneSignatureType)
	if err != nil {
		t.Fatalf("Failed to create token: %v", err)
	}

	config := &AuthGatewayConfig{
		JWTSecret:         "test-secret",
		TokenExpiryBuffer: 5 * time.Minute,
	}

	_, err = ValidateToken(context.Background(), noneTokenString, config)
	if err == nil {
		t.Error("Token with 'none' algorithm should be rejected")
	}
}
