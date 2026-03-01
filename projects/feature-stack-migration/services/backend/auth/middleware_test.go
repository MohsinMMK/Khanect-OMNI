/**
 * Auth Middleware Tests - Phase 11 Implementation
 * Comprehensive test coverage including negative cases
 */

package auth

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/middleware"
	"github.com/golang-jwt/jwt/v5"
)

// Test JWT secret - in production this comes from environment
const testJWTSecret = "super-secret-jwt-key-that-is-32-bytes-long-ok"

// Helper functions for tests

func generateValidToken(subject string, claims map[string]interface{}) string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": subject,
		"iss": "https://supabase.blr1.khanect.internal",
		"aud": "authenticated",
		"iat": time.Now().Unix(),
		"exp": time.Now().Add(time.Hour).Unix(),
	})

	// Add custom claims
	for k, v := range claims {
		token.Claims.(jwt.MapClaims)[k] = v
	}

	tokenString, _ := token.SignedString([]byte(testJWTSecret))
	return tokenString
}

func generateExpiredToken(subject string) string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": subject,
		"iss": "https://supabase.blr1.khanect.internal",
		"aud": "authenticated",
		"iat": time.Now().Add(-2 * time.Hour).Unix(),
		"exp": time.Now().Add(-1 * time.Hour).Unix(),
	})

	tokenString, _ := token.SignedString([]byte(testJWTSecret))
	return tokenString
}

func generateTokenWithInvalidSignature(subject string) string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": subject,
		"iss": "https://supabase.blr1.khanect.internal",
		"aud": "authenticated",
		"iat": time.Now().Unix(),
		"exp": time.Now().Add(time.Hour).Unix(),
	})

	// Sign with wrong secret
	tokenString, _ := token.SignedString([]byte("wrong-secret-key-that-is-32-bytes"))
	return tokenString
}

func generateTokenWithInvalidIssuer(subject string) string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": subject,
		"iss": "https://evil.hacker.com",
		"aud": "authenticated",
		"iat": time.Now().Unix(),
		"exp": time.Now().Add(time.Hour).Unix(),
	})

	tokenString, _ := token.SignedString([]byte(testJWTSecret))
	return tokenString
}

func generateTokenWithInvalidAudience(subject string) string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": subject,
		"iss": "https://supabase.blr1.khanect.internal",
		"aud": "wrong-audience",
		"iat": time.Now().Unix(),
		"exp": time.Now().Add(time.Hour).Unix(),
	})

	tokenString, _ := token.SignedString([]byte(testJWTSecret))
	return tokenString
}

func generateTokenWithoutSubject() string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"iss": "https://supabase.blr1.khanect.internal",
		"aud": "authenticated",
		"iat": time.Now().Unix(),
		"exp": time.Now().Add(time.Hour).Unix(),
	})

	tokenString, _ := token.SignedString([]byte(testJWTSecret))
	return tokenString
}

func setupTestConfig() {
	Config.JWTSecret = testJWTSecret
	Config.SupabaseURL = "https://supabase.blr1.khanect.internal"
	Config.Issuer = "https://supabase.blr1.khanect.internal"
	Config.Audience = []string{"authenticated", "khanect-api"}
	Config.ClockSkew = 5 * time.Minute
	Config.PublicRoutes = []string{
		"/health",
		"/api/v1/auth/login",
		"/api/v1/auth/register",
	}
}

// Test extractTokenFromHeader

func TestExtractTokenFromHeader(t *testing.T) {
	setupTestConfig()

	tests := []struct {
		name      string
		header    string
		wantToken bool
		wantErr   bool
	}{
		{
			name:      "valid bearer token",
			header:    "Bearer valid.token.here",
			wantToken: true,
			wantErr:   false,
		},
		{
			name:      "missing header",
			header:    "",
			wantToken: false,
			wantErr:   true,
		},
		{
			name:      "wrong scheme",
			header:    "Basic dXNlcjpwYXNz",
			wantToken: false,
			wantErr:   true,
		},
		{
			name:      "only one part",
			header:    "Bearer",
			wantToken: false,
			wantErr:   true,
		},
		{
			name:      "three parts - invalid format",
			header:    "Bearer token with spaces",
			wantToken: false,
			wantErr:   true,
		},
		{
			name:      "lowercase bearer",
			header:    "bearer valid.token.here",
			wantToken: true,
			wantErr:   false,
		},
		{
			name:      "token without three segments",
			header:    "Bearer invalid.token",
			wantToken: false,
			wantErr:   true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			token, err := extractTokenFromHeader(tt.header)
			if tt.wantErr && err == nil {
				t.Errorf("extractTokenFromHeader() error = nil, wantErr %v", tt.wantErr)
				return
			}
			if !tt.wantErr && err != nil {
				t.Errorf("extractTokenFromHeader() unexpected error = %v", err)
				return
			}
			if tt.wantToken && token == "" {
				t.Errorf("extractTokenFromHeader() token = empty, want non-empty")
			}
		})
	}
}

// Test verifyJWT

func TestVerifyJWT(t *testing.T) {
	setupTestConfig()

	tests := []struct {
		name    string
		token   string
		wantErr bool
	}{
		{
			name:    "valid token",
			token:   generateValidToken("user-123", nil),
			wantErr: false,
		},
		{
			name:    "expired token",
			token:   generateExpiredToken("user-123"),
			wantErr: true,
		},
		{
			name:    "invalid signature",
			token:   generateTokenWithInvalidSignature("user-123"),
			wantErr: true,
		},
		{
			name:    "invalid issuer",
			token:   generateTokenWithInvalidIssuer("user-123"),
			wantErr: true,
		},
		{
			name:    "invalid audience",
			token:   generateTokenWithInvalidAudience("user-123"),
			wantErr: true,
		},
		{
			name:    "missing subject",
			token:   generateTokenWithoutSubject(),
			wantErr: true,
		},
		{
			name:    "malformed token",
			token:   "not.a.valid.jwt",
			wantErr: true,
		},
		{
			name:    "empty token",
			token:   "",
			wantErr: true,
		},
		{
			name:    "token with wrong segments",
			token:   "only.two",
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			claims, err := verifyJWT(tt.token)
			if tt.wantErr {
				if err == nil {
					t.Errorf("verifyJWT() error = nil, wantErr %v", tt.wantErr)
				}
				return
			}
			if err != nil {
				t.Errorf("verifyJWT() unexpected error = %v", err)
				return
			}
			if claims == nil {
				t.Errorf("verifyJWT() claims = nil, want non-nil")
			}
		})
	}
}

// Test buildRequestContext

func TestBuildRequestContext(t *testing.T) {
	claims := &AuthClaims{
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   "user-123",
			ID:        "token-abc",
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Hour)),
		},
		Email:      "user@example.com",
		Role:       "admin",
		TenantID:   "tenant-456",
		TenantSlug: "acme-corp",
		TenantName: "Acme Corporation",
		Name:       "John Doe",
		Avatar:     "https://example.com/avatar.png",
	}

	ctx := buildRequestContext(claims)

	if ctx.UserID != "user-123" {
		t.Errorf("UserID = %v, want %v", ctx.UserID, "user-123")
	}
	if ctx.Email != "user@example.com" {
		t.Errorf("Email = %v, want %v", ctx.Email, "user@example.com")
	}
	if ctx.Role != "admin" {
		t.Errorf("Role = %v, want %v", ctx.Role, "admin")
	}
	if ctx.TenantID != "tenant-456" {
		t.Errorf("TenantID = %v, want %v", ctx.TenantID, "tenant-456")
	}
	if ctx.TenantSlug != "acme-corp" {
		t.Errorf("TenantSlug = %v, want %v", ctx.TenantSlug, "acme-corp")
	}
	if ctx.Name != "John Doe" {
		t.Errorf("Name = %v, want %v", ctx.Name, "John Doe")
	}
	if ctx.Avatar != "https://example.com/avatar.png" {
		t.Errorf("Avatar = %v, want %v", ctx.Avatar, "https://example.com/avatar.png")
	}
	if ctx.TokenID != "token-abc" {
		t.Errorf("TokenID = %v, want %v", ctx.TokenID, "token-abc")
	}
}

// Test isPublicRoute

func TestIsPublicRoute(t *testing.T) {
	setupTestConfig()

	tests := []struct {
		path string
		want bool
	}{
		{"/health", true},
		{"/api/v1/auth/login", true},
		{"/api/v1/auth/register", true},
		{"/api/v1/protected", false},
		{"/api/v1/users", false},
	}

	for _, tt := range tests {
		t.Run(tt.path, func(t *testing.T) {
			req := httptest.NewRequest("GET", tt.path, nil)
			got := isPublicRoute(req)
			if got != tt.want {
				t.Errorf("isPublicRoute(%q) = %v, want %v", tt.path, got, tt.want)
			}
		})
	}
}

// Test AuthContext helpers

func TestAuthContext(t *testing.T) {
	ctx := context.Background()
	authCtx := &RequestContext{
		UserID: "user-123",
		Email:  "test@example.com",
		Role:   "admin",
	}

	// Test WithAuthContext and GetAuthContext
	newCtx := WithAuthContext(ctx, authCtx)
	retrieved, ok := GetAuthContext(newCtx)

	if !ok {
		t.Error("GetAuthContext() = false, want true")
	}
	if retrieved.UserID != "user-123" {
		t.Errorf("UserID = %v, want %v", retrieved.UserID, "user-123")
	}

	// Test with missing context
	_, ok = GetAuthContext(ctx)
	if ok {
		t.Error("GetAuthContext() on empty context = true, want false")
	}
}

// Test handleAuthError

func TestHandleAuthError(t *testing.T) {
	tests := []struct {
		name         string
		err          error
		wantCode     errs.ErrCode
		wantCodeName string
	}{
		{
			name:         "expired token",
			err:          fmt.Errorf("token is expired"),
			wantCode:     errs.Unauthenticated,
			wantCodeName: "token_expired",
		},
		{
			name:         "malformed token",
			err:          fmt.Errorf("token is malformed"),
			wantCode:     errs.Unauthenticated,
			wantCodeName: "token_malformed",
		},
		{
			name:         "invalid signature",
			err:          fmt.Errorf("signature is invalid"),
			wantCode:     errs.Unauthenticated,
			wantCodeName: "token_invalid_signature",
		},
		{
			name:         "generic error",
			err:          fmt.Errorf("some other error"),
			wantCode:     errs.Unauthenticated,
			wantCodeName: "token_invalid",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			resp := handleAuthError(tt.err)
			if resp.Err == nil {
				t.Fatal("handleAuthError() returned nil error")
			}

			apiErr, ok := resp.Err.(*errs.Error)
			if !ok {
				t.Fatal("handleAuthError() did not return *errs.Error")
			}

			if apiErr.Code != tt.wantCode {
				t.Errorf("Code = %v, want %v", apiErr.Code, tt.wantCode)
			}

			details, ok := apiErr.Details["code"]
			if !ok {
				t.Error("Details missing 'code' key")
			} else if details != tt.wantCodeName {
				t.Errorf("Details[code] = %v, want %v", details, tt.wantCodeName)
			}
		})
	}
}

// Test RequireRole

func TestRequireRole(t *testing.T) {
	tests := []struct {
		name         string
		userRole     string
		allowedRoles []string
		wantErr      bool
		wantErrCode  errs.ErrCode
	}{
		{
			name:         "user has allowed role",
			userRole:     "admin",
			allowedRoles: []string{"admin", "provider"},
			wantErr:      false,
		},
		{
			name:         "user lacks required role",
			userRole:     "patient",
			allowedRoles: []string{"admin", "provider"},
			wantErr:      true,
			wantErrCode:  errs.PermissionDenied,
		},
		{
			name:         "exact match",
			userRole:     "staff",
			allowedRoles: []string{"staff"},
			wantErr:      false,
		},
		{
			name:         "no roles match",
			userRole:     "super_admin",
			allowedRoles: []string{"patient"},
			wantErr:      true,
			wantErrCode:  errs.PermissionDenied,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Create context with auth
			ctx := context.Background()
			authCtx := &RequestContext{Role: tt.userRole}
			ctx = WithAuthContext(ctx, authCtx)

			// Create request
			req := httptest.NewRequest("GET", "/test", nil)
			req = req.WithContext(ctx)

			// Wrap in middleware request
			mwReq := middleware.Request{HTTP: req}

			// Create middleware
			mw := RequireRole(tt.allowedRoles...)

			// Execute
			resp := mw.Handle(mwReq, func(r middleware.Request) middleware.Response {
				return middleware.Response{}
			})

			if tt.wantErr {
				if resp.Err == nil {
					t.Error("RequireRole() error = nil, want error")
					return
				}
				apiErr, ok := resp.Err.(*errs.Error)
				if !ok {
					t.Error("RequireRole() error is not *errs.Error")
					return
				}
				if apiErr.Code != tt.wantErrCode {
					t.Errorf("RequireRole() Code = %v, want %v", apiErr.Code, tt.wantErrCode)
				}
			} else {
				if resp.Err != nil {
					t.Errorf("RequireRole() unexpected error = %v", resp.Err)
				}
			}
		})
	}
}

// Test RequireRole without auth context

func TestRequireRole_NoAuthContext(t *testing.T) {
	req := httptest.NewRequest("GET", "/test", nil)
	mwReq := middleware.Request{HTTP: req}
	mw := RequireRole("admin")

	resp := mw.Handle(mwReq, func(r middleware.Request) middleware.Response {
		return middleware.Response{}
	})

	if resp.Err == nil {
		t.Error("RequireRole() without auth context should return error")
	}

	apiErr, ok := resp.Err.(*errs.Error)
	if !ok || apiErr.Code != errs.Unauthenticated {
		t.Error("RequireRole() without auth context should return Unauthenticated")
	}
}

// Integration tests for complete middleware flow

func TestAuthMiddleware_Integration(t *testing.T) {
	setupTestConfig()

	tests := []struct {
		name       string
		path       string
		authHeader string
		wantErr    bool
		errCode    errs.ErrCode
		errMsg     string
	}{
		{
			name:       "valid token - protected route",
			path:       "/api/v1/protected",
			authHeader: "Bearer " + generateValidToken("user-123", map[string]interface{}{"role": "admin"}),
			wantErr:    false,
		},
		{
			name:       "missing token - protected route",
			path:       "/api/v1/protected",
			authHeader: "",
			wantErr:    true,
			errCode:    errs.Unauthenticated,
			errMsg:     "Authentication required",
		},
		{
			name:       "expired token",
			path:       "/api/v1/protected",
			authHeader: "Bearer " + generateExpiredToken("user-123"),
			wantErr:    true,
			errCode:    errs.Unauthenticated,
			errMsg:     "Token has expired",
		},
		{
			name:       "invalid signature",
			path:       "/api/v1/protected",
			authHeader: "Bearer " + generateTokenWithInvalidSignature("user-123"),
			wantErr:    true,
			errCode:    errs.Unauthenticated,
			errMsg:     "Invalid token signature",
		},
		{
			name:       "public route without auth",
			path:       "/health",
			authHeader: "",
			wantErr:    false,
		},
		{
			name:       "malformed authorization header",
			path:       "/api/v1/protected",
			authHeader: "InvalidFormat",
			wantErr:    true,
			errCode:    errs.Unauthenticated,
		},
		{
			name:       "invalid issuer",
			path:       "/api/v1/protected",
			authHeader: "Bearer " + generateTokenWithInvalidIssuer("user-123"),
			wantErr:    true,
			errCode:    errs.Unauthenticated,
		},
		{
			name:       "invalid audience",
			path:       "/api/v1/protected",
			authHeader: "Bearer " + generateTokenWithInvalidAudience("user-123"),
			wantErr:    true,
			errCode:    errs.Unauthenticated,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("GET", tt.path, nil)
			if tt.authHeader != "" {
				req.Header.Set("Authorization", tt.authHeader)
			}

			mwReq := middleware.Request{HTTP: req}

			resp := AuthMiddleware.Handle(mwReq, func(r middleware.Request) middleware.Response {
				// Check if auth context was injected
				authCtx, ok := GetAuthContext(r.Request().Context())
				if !tt.wantErr && !ok {
					t.Error("Auth context not injected into request")
				}
				if !tt.wantErr && authCtx == nil {
					t.Error("Auth context is nil")
				}
				return middleware.Response{}
			})

			if tt.wantErr {
				if resp.Err == nil {
					t.Errorf("AuthMiddleware() error = nil, want error")
					return
				}
				apiErr, ok := resp.Err.(*errs.Error)
				if !ok {
					t.Errorf("AuthMiddleware() error is not *errs.Error")
					return
				}
				if apiErr.Code != tt.errCode {
					t.Errorf("AuthMiddleware() Code = %v, want %v", apiErr.Code, tt.errCode)
				}
				if tt.errMsg != "" && apiErr.Message != tt.errMsg {
					t.Errorf("AuthMiddleware() Message = %v, want %v", apiErr.Message, tt.errMsg)
				}
			} else {
				if resp.Err != nil {
					t.Errorf("AuthMiddleware() unexpected error = %v", resp.Err)
				}
			}
		})
	}
}

// Test claims extraction with full JWT claims

func TestAuthMiddleware_ClaimsExtraction(t *testing.T) {
	setupTestConfig()

	claims := map[string]interface{}{
		"email":       "john.doe@khanect.com",
		"role":        "provider",
		"tenant_id":   "tenant-789",
		"tenant_slug": "city-hospital",
		"tenant_name": "City Hospital",
		"name":        "Dr. John Doe",
		"avatar":      "https://cdn.khanect.com/avatars/john.png",
	}

	token := generateValidToken("auth-user-uuid", claims)
	req := httptest.NewRequest("GET", "/api/v1/protected", nil)
	req.Header.Set("Authorization", "Bearer "+token)

	mwReq := middleware.Request{HTTP: req}

	var capturedCtx *RequestContext
	resp := AuthMiddleware.Handle(mwReq, func(r middleware.Request) middleware.Response {
		capturedCtx, _ = GetAuthContext(r.Request().Context())
		return middleware.Response{}
	})

	if resp.Err != nil {
		t.Fatalf("AuthMiddleware() unexpected error = %v", resp.Err)
	}

	if capturedCtx == nil {
		t.Fatal("Auth context not captured")
	}

	// Verify all claims were extracted
	if capturedCtx.UserID != "auth-user-uuid" {
		t.Errorf("UserID = %v, want %v", capturedCtx.UserID, "auth-user-uuid")
	}
	if capturedCtx.Email != "john.doe@khanect.com" {
		t.Errorf("Email = %v, want %v", capturedCtx.Email, "john.doe@khanect.com")
	}
	if capturedCtx.Role != "provider" {
		t.Errorf("Role = %v, want %v", capturedCtx.Role, "provider")
	}
	if capturedCtx.TenantID != "tenant-789" {
		t.Errorf("TenantID = %v, want %v", capturedCtx.TenantID, "tenant-789")
	}
	if capturedCtx.TenantSlug != "city-hospital" {
		t.Errorf("TenantSlug = %v, want %v", capturedCtx.TenantSlug, "city-hospital")
	}
	if capturedCtx.TenantName != "City Hospital" {
		t.Errorf("TenantName = %v, want %v", capturedCtx.TenantName, "City Hospital")
	}
	if capturedCtx.Name != "Dr. John Doe" {
		t.Errorf("Name = %v, want %v", capturedCtx.Name, "Dr. John Doe")
	}
	if capturedCtx.Avatar != "https://cdn.khanect.com/avatars/john.png" {
		t.Errorf("Avatar = %v, want %v", capturedCtx.Avatar, "https://cdn.khanect.com/avatars/john.png")
	}
}

// Test error message masking for security

func TestAuthMiddleware_SecurityErrorMasking(t *testing.T) {
	setupTestConfig()

	// Test that internal details are masked
	tests := []struct {
		name           string
		authHeader     string
		shouldNotContain []string
	}{
		{
			name:           "invalid issuer error masking",
			authHeader:     "Bearer " + generateTokenWithInvalidIssuer("user-123"),
			shouldNotContain: []string{"evil.hacker.com", "issuer"},
		},
		{
			name:           "invalid audience error masking",
			authHeader:     "Bearer " + generateTokenWithInvalidAudience("user-123"),
			shouldNotContain: []string{"wrong-audience", "audience"},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("GET", "/api/v1/protected", nil)
			req.Header.Set("Authorization", tt.authHeader)

			mwReq := middleware.Request{HTTP: req}
			resp := AuthMiddleware.Handle(mwReq, func(r middleware.Request) middleware.Response {
				return middleware.Response{}
			})

			if resp.Err == nil {
				t.Fatal("Expected error but got none")
			}

			apiErr, ok := resp.Err.(*errs.Error)
			if !ok {
				t.Fatal("Error is not *errs.Error")
			}

			// Check that internal details are not exposed
			for _, s := range tt.shouldNotContain {
				if strings.Contains(apiErr.Message, s) {
					t.Errorf("Error message should not contain %q but does: %s", s, apiErr.Message)
				}
			}

			// Should return generic "Authentication required" for security
			if apiErr.Message != "Authentication required" {
				t.Logf("Note: Error message is %q", apiErr.Message)
			}
		})
	}
}

// Benchmark tests

func BenchmarkExtractTokenFromHeader(b *testing.B) {
	header := "Bearer valid.token.here"
	for i := 0; i < b.N; i++ {
		extractTokenFromHeader(header)
	}
}

func BenchmarkVerifyJWT_Valid(b *testing.B) {
	setupTestConfig()
	token := generateValidToken("user-123", nil)
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		verifyJWT(token)
	}
}

func BenchmarkVerifyJWT_InvalidSignature(b *testing.B) {
	setupTestConfig()
	token := generateTokenWithInvalidSignature("user-123")
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		verifyJWT(token)
	}
}
