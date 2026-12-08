package auth

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
)

func TestService_GetCurrentUser_Authenticated(t *testing.T) {
	svc := &Service{}

	ctx := ContextWithUser(context.Background(), &UserContext{
		UserID: "user-1", TenantID: "tenant-1", Role: "admin", Email: "test@example.com",
		StaffID: "user-1", Status: "active",
	})

	resp, err := svc.GetCurrentUser(ctx)
	if err != nil {
		t.Fatalf("GetCurrentUser() error = %v", err)
	}
	want := &CurrentUserResponse{
		UserID: "user-1", TenantID: "tenant-1", Role: "admin", Email: "test@example.com",
		StaffID: "user-1", Status: "active",
	}
	if !reflect.DeepEqual(resp, want) {
		t.Errorf("GetCurrentUser() = %+v, want %+v", resp, want)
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
