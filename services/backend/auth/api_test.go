package auth

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
	"time"
)

func TestService_GetCurrentUser_Authenticated(t *testing.T) {
	svc := &Service{}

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
	svc := &Service{}

	_, err := svc.GetCurrentUser(context.Background())
	if err == nil {
		t.Fatal("GetCurrentUser() error = nil, want error")
	}
}

func TestService_HealthCheck(t *testing.T) {
	svc := &Service{}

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

func TestService_HealthCheck_ReportsOnlyLiveComponents(t *testing.T) {
	svc := &Service{}

	req := httptest.NewRequest("GET", "/health", nil)
	rec := httptest.NewRecorder()

	svc.HealthCheck(context.Background(), rec, req)

	var body HealthResponse
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatalf("decode health response: %v", err)
	}
	if body.Status != "healthy" {
		t.Errorf("Status = %q, want healthy", body.Status)
	}
	for _, removed := range []string{"jwt_verifier", "token_service"} {
		if _, ok := body.Checks[removed]; ok {
			t.Errorf("health check still reports removed component %q", removed)
		}
	}
}

// The mock token endpoints were removed; make sure they do not come back.
func TestService_MockTokenEndpointsRemoved(t *testing.T) {
	svcType := reflect.TypeOf(&Service{})
	for _, name := range []string{"VerifyToken", "IntrospectToken", "RefreshAccessToken", "RevokeToken"} {
		if _, ok := svcType.MethodByName(name); ok {
			t.Errorf("Service must not expose %s", name)
		}
	}
}
