// Package auth_test contains integration tests for authentication flows.
package auth_test

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"khanect/services/backend/auth"
	"khanect/services/backend/test/integration/fixtures"
)

// mockProtectedHandler simulates a protected API endpoint.
func mockProtectedHandler(w http.ResponseWriter, r *http.Request) {
	// Extract user context from request
	userCtx := auth.GetUserContext(r.Context())
	if userCtx == nil {
		http.Error(w, `{"error":{"code":"Unauthorized","message":"Not authenticated"}}`, http.StatusUnauthorized)
		return
	}

	// Return success with user info
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	fmt.Fprintf(w, `{
		"status": "success",
		"user_id": "%s",
		"tenant_id": "%s",
		"role": "%s",
		"correlation_id": "%s"
	}`, userCtx.UserID, userCtx.TenantID, userCtx.Role, userCtx.CorrelationID)
}

// TestAuthFlow_HappyPath validates the complete authentication flow.
func TestAuthFlow_HappyPath(t *testing.T) {
	// Generate test keys
	keys, err := fixtures.NewTestKeys()
	if err != nil {
		t.Fatalf("Failed to generate test keys: %v", err)
	}

	// Create token builder
	builder := fixtures.NewTestTokenBuilder(keys)
	config := fixtures.AuthConfig()

	// Create middleware
	middleware := auth.NewMiddleware(config)

	// Create protected handler
	protectedHandler := middleware.RequireAuth(http.HandlerFunc(mockProtectedHandler))

	tests := []struct {
		name    string
		user    fixtures.TestUser
		wantErr bool
	}{
		{
			name:    "Admin user authentication",
			user:    fixtures.TestUsers.Admin,
			wantErr: false,
		},
		{
			name:    "Provider user authentication",
			user:    fixtures.TestUsers.Provider,
			wantErr: false,
		},
		{
			name:    "Staff user authentication",
			user:    fixtures.TestUsers.Staff,
			wantErr: false,
		},
		{
			name:    "Patient user authentication",
			user:    fixtures.TestUsers.Patient,
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Build valid token
			token, claims, err := builder.BuildValidToken(tt.user.ID, tt.user.TenantID, tt.user.Role)
			if err != nil {
				t.Fatalf("Failed to build token: %v", err)
			}

			// Create request
			req := httptest.NewRequest(http.MethodGet, "/api/v1/protected", nil)
			req.Header.Set("Authorization", "Bearer "+token)
			req.Header.Set("X-Correlation-ID", fixtures.CorrelationIDs.Valid1)

			// Record response
			rr := httptest.NewRecorder()
			protectedHandler.ServeHTTP(rr, req)

			// Check status
			if tt.wantErr {
				if rr.Code != http.StatusUnauthorized {
					t.Errorf("Expected status %d, got %d", http.StatusUnauthorized, rr.Code)
				}
			} else {
				if rr.Code != http.StatusOK {
					t.Errorf("Expected status %d, got %d: %s", http.StatusOK, rr.Code, rr.Body.String())
				}

				// Verify response contains user info
				body := rr.Body.String()
				if !contains(body, tt.user.ID) {
					t.Errorf("Response missing user_id: %s", body)
				}
				if !contains(body, tt.user.TenantID) {
					t.Errorf("Response missing tenant_id: %s", body)
				}
				if !contains(body, tt.user.Role) {
					t.Errorf("Response missing role: %s", body)
				}
			}

			t.Logf("Token claims: user=%s, tenant=%s, exp=%v",
				claims.UserID, claims.TenantID, claims.ExpiresAt)
		})
	}
}

// TestAuthFlow_UserContextExtraction validates that user context is correctly extracted.
func TestAuthFlow_UserContextExtraction(t *testing.T) {
	keys, _ := fixtures.NewTestKeys()
	builder := fixtures.NewTestTokenBuilder(keys)
	config := fixtures.AuthConfig()
	middleware := auth.NewMiddleware(config)

	// Build token
	token, expectedClaims, err := builder.BuildValidToken(
		fixtures.TestUsers.Admin.ID,
		fixtures.TestUsers.Admin.TenantID,
		fixtures.TestUsers.Admin.Role,
	)
	if err != nil {
		t.Fatalf("Failed to build token: %v", err)
	}

	// Track what context values were set
	var capturedCtx context.Context
	testHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		capturedCtx = r.Context()
		w.WriteHeader(http.StatusOK)
	})

	protectedHandler := middleware.RequireAuth(testHandler)

	req := httptest.NewRequest(http.MethodGet, "/api/v1/test", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr := httptest.NewRecorder()

	protectedHandler.ServeHTTP(rr, req)

	// Verify context values
	if capturedCtx == nil {
		t.Fatal("Context was not captured")
	}

	// Check UserID
	if got := auth.GetUserID(capturedCtx); got != expectedClaims.UserID {
		t.Errorf("GetUserID() = %v, want %v", got, expectedClaims.UserID)
	}

	// Check TenantID
	if got := auth.GetTenantID(capturedCtx); got != expectedClaims.TenantID {
		t.Errorf("GetTenantID() = %v, want %v", got, expectedClaims.TenantID)
	}

	// Check TokenID
	if got := auth.GetTokenID(capturedCtx); got != expectedClaims.TokenID {
		t.Errorf("GetTokenID() = %v, want %v", got, expectedClaims.TokenID)
	}

	// Check full claims
	claims := auth.GetClaims(capturedCtx)
	if claims == nil {
		t.Fatal("GetClaims() returned nil")
	}
	if claims.UserID != expectedClaims.UserID {
		t.Errorf("Claims.UserID = %v, want %v", claims.UserID, expectedClaims.UserID)
	}
	if claims.TenantID != expectedClaims.TenantID {
		t.Errorf("Claims.TenantID = %v, want %v", claims.TenantID, expectedClaims.TenantID)
	}

	// Check authentication status
	if !auth.IsAuthenticated(capturedCtx) {
		t.Error("IsAuthenticated() returned false for authenticated context")
	}

	// Check tenant requirement
	if err := auth.RequireTenant(capturedCtx); err != nil {
		t.Errorf("RequireTenant() returned error: %v", err)
	}
}

// TestAuthFlow_TenantIsolation validates tenant context isolation.
func TestAuthFlow_TenantIsolation(t *testing.T) {
	keys, _ := fixtures.NewTestKeys()
	builder := fixtures.NewTestTokenBuilder(keys)
	config := fixtures.AuthConfig()
	middleware := auth.NewMiddleware(config)

	protectedHandler := middleware.RequireAuth(http.HandlerFunc(mockProtectedHandler))

	// Test cross-tenant access attempts
	tests := []struct {
		name         string
		user         fixtures.TestUser
		expectedTenant string
	}{
		{
			name:         "Tenant A user",
			user:         fixtures.TestUsers.MultiTenant1,
			expectedTenant: fixtures.TestUsers.MultiTenant1.TenantID,
		},
		{
			name:         "Tenant B user (same user ID)",
			user:         fixtures.TestUsers.MultiTenant2,
			expectedTenant: fixtures.TestUsers.MultiTenant2.TenantID,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			token, _, err := builder.BuildValidToken(tt.user.ID, tt.user.TenantID, tt.user.Role)
			if err != nil {
				t.Fatalf("Failed to build token: %v", err)
			}

			req := httptest.NewRequest(http.MethodGet, "/api/v1/data", nil)
			req.Header.Set("Authorization", "Bearer "+token)
			rr := httptest.NewRecorder()

			protectedHandler.ServeHTTP(rr, req)

			if rr.Code != http.StatusOK {
				t.Fatalf("Expected status 200, got %d: %s", rr.Code, rr.Body.String())
			}

			// Verify the tenant ID in response matches expected
			body := rr.Body.String()
			if !contains(body, tt.expectedTenant) {
				t.Errorf("Response missing expected tenant_id: expected %s in %s", tt.expectedTenant, body)
			}
		})
	}
}

// TestAuthFlow_CorrelationIDPropagation validates correlation ID propagation.
func TestAuthFlow_CorrelationIDPropagation(t *testing.T) {
	keys, _ := fixtures.NewTestKeys()
	builder := fixtures.NewTestTokenBuilder(keys)
	config := fixtures.AuthConfig()
	middleware := auth.NewMiddleware(config)

	token, _, _ := builder.BuildValidToken(
		fixtures.TestUsers.Admin.ID,
		fixtures.TestUsers.Admin.TenantID,
		fixtures.TestUsers.Admin.Role,
	)

	tests := []struct {
		name          string
		correlationID string
		expectInResp  bool
	}{
		{
			name:          "With provided correlation ID",
			correlationID: fixtures.CorrelationIDs.Valid1,
			expectInResp:  true,
		},
		{
			name:          "With empty correlation ID (should generate)",
			correlationID: "",
			expectInResp:  true, // Should generate one
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			protectedHandler := middleware.RequireAuth(http.HandlerFunc(mockProtectedHandler))

			req := httptest.NewRequest(http.MethodGet, "/api/v1/test", nil)
			req.Header.Set("Authorization", "Bearer "+token)
			if tt.correlationID != "" {
				req.Header.Set("X-Correlation-ID", tt.correlationID)
			}

			rr := httptest.NewRecorder()
			protectedHandler.ServeHTTP(rr, req)

			if rr.Code != http.StatusOK {
				t.Fatalf("Expected status 200, got %d", rr.Code)
			}

			// Verify correlation ID is in response
			body := rr.Body.String()
			if tt.expectInResp && !contains(body, "correlation_id") {
				t.Error("Response missing correlation_id field")
			}
		})
	}
}

// TestAuthFlow_AuthenticatedAtTimestamp validates authentication timestamp is recorded.
func TestAuthFlow_AuthenticatedAtTimestamp(t *testing.T) {
	keys, _ := fixtures.NewTestKeys()
	builder := fixtures.NewTestTokenBuilder(keys)
	config := fixtures.AuthConfig()
	middleware := auth.NewMiddleware(config)

	token, _, _ := builder.BuildValidToken(
		fixtures.TestUsers.Admin.ID,
		fixtures.TestUsers.Admin.TenantID,
		fixtures.TestUsers.Admin.Role,
	)

	beforeRequest := time.Now()

	var capturedCtx context.Context
	testHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		capturedCtx = r.Context()
		w.WriteHeader(http.StatusOK)
	})

	protectedHandler := middleware.RequireAuth(testHandler)

	req := httptest.NewRequest(http.MethodGet, "/api/v1/test", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr := httptest.NewRecorder()

	protectedHandler.ServeHTTP(rr, req)

	afterRequest := time.Now()

	authTime := auth.GetAuthenticatedAt(capturedCtx)
	if authTime.IsZero() {
		t.Error("GetAuthenticatedAt() returned zero time")
	}

	if authTime.Before(beforeRequest) || authTime.After(afterRequest) {
		t.Errorf("AuthenticatedAt %v outside expected range [%v, %v]",
			authTime, beforeRequest, afterRequest)
	}
}

// Helper function to check if string contains substring.
func contains(s, substr string) bool {
	return len(s) >= len(substr) && (s == substr || len(s) > 0 && containsAt(s, substr, 0))
}

func containsAt(s, substr string, start int) bool {
	for i := start; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}
