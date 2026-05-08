package tenant

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"encore.dev"
	"encore.dev/middleware"
)

// newTestRequest creates a middleware.Request with the given context.
func newTestRequest(ctx context.Context) middleware.Request {
	return middleware.NewRequest(ctx, &encore.Request{
		Headers: make(http.Header),
	})
}

// mockNext returns a next function that records whether it was called.
func mockNext() (middleware.Next, *bool) {
	called := false
	return func(r middleware.Request) middleware.Response {
		called = true
		return middleware.Response{}
	}, &called
}

func TestTenantMiddleware_ValidTenant(t *testing.T) {
	ctx := WithTenantContext(context.Background(), &TenantContext{TenantID: "tenant-123"})
	req := newTestRequest(ctx)
	next, called := mockNext()

	mw := TenantMiddleware()
	res := mw(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called")
	}
}

func TestTenantMiddleware_MissingAuth(t *testing.T) {
	ctx := context.Background()
	req := newTestRequest(ctx)
	next, called := mockNext()

	mw := TenantMiddleware()
	res := mw(req, next)

	if res.HTTPStatus != http.StatusForbidden {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, http.StatusForbidden)
	}
	if *called {
		t.Error("next should not be called")
	}
	if ct := res.Header().Get("Content-Type"); ct != "application/json" {
		t.Errorf("Content-Type = %q, want %q", ct, "application/json")
	}
}

func TestRequireTenant_ValidTenant(t *testing.T) {
	ctx := WithTenantContext(context.Background(), &TenantContext{TenantID: "tenant-456"})
	req := newTestRequest(ctx)
	next, called := mockNext()

	mw := RequireTenant()
	res := mw(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called")
	}
}

func TestRequireTenant_MissingTenant(t *testing.T) {
	ctx := context.Background()
	req := newTestRequest(ctx)
	next, called := mockNext()

	mw := RequireTenant()
	res := mw(req, next)

	if res.HTTPStatus != http.StatusForbidden {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, http.StatusForbidden)
	}
	if *called {
		t.Error("next should not be called")
	}
	if ct := res.Header().Get("Content-Type"); ct != "application/json" {
		t.Errorf("Content-Type = %q, want %q", ct, "application/json")
	}
}

func TestRequireTenant_InvalidTenant(t *testing.T) {
	ctx := WithTenantContext(context.Background(), &TenantContext{TenantID: ""})
	req := newTestRequest(ctx)
	next, called := mockNext()

	mw := RequireTenant()
	res := mw(req, next)

	if res.HTTPStatus != http.StatusForbidden {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, http.StatusForbidden)
	}
	if *called {
		t.Error("next should not be called for invalid tenant")
	}
}

func TestTenantInjector_HeaderPresent(t *testing.T) {
	ctx := context.Background()
	hdrs := make(http.Header)
	hdrs.Set(TenantHeaderKey, "tenant-789")
	req := middleware.NewRequest(ctx, &encore.Request{Headers: hdrs})

	var capturedCtx context.Context
	next := func(r middleware.Request) middleware.Response {
		capturedCtx = r.Context()
		return middleware.Response{}
	}

	mw := TenantInjector()
	mw(req, next)

	if capturedCtx == nil {
		t.Fatal("next was not called")
	}
	tc, ok := TenantContextFrom(capturedCtx)
	if !ok {
		t.Fatal("tenant context not found after injection")
	}
	if tc.TenantID != "tenant-789" {
		t.Errorf("TenantID = %q, want %q", tc.TenantID, "tenant-789")
	}
}

func TestTenantInjector_HeaderAbsent(t *testing.T) {
	ctx := context.Background()
	req := newTestRequest(ctx)
	next, called := mockNext()

	mw := TenantInjector()
	res := mw(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called")
	}
}

func TestTenantResponse_WithTenant(t *testing.T) {
	ctx := context.Background()
	req := newTestRequest(ctx)
	tc := &TenantContext{TenantID: "tenant-abc"}

	next, called := mockNext()

	mw := TenantResponse(tc)
	res := mw(req, next)

	if !*called {
		t.Error("next should be called")
	}
	if got := res.Header().Get("X-Tenant-ID"); got != "tenant-abc" {
		t.Errorf("X-Tenant-ID = %q, want %q", got, "tenant-abc")
	}
}

func TestTenantResponse_NilTenant(t *testing.T) {
	ctx := context.Background()
	req := newTestRequest(ctx)

	next, called := mockNext()

	mw := TenantResponse(nil)
	res := mw(req, next)

	if !*called {
		t.Error("next should be called")
	}
	if got := res.Header().Get("X-Tenant-ID"); got != "" {
		t.Errorf("X-Tenant-ID = %q, want empty", got)
	}
}

func TestTenantResponse_EmptyTenantID(t *testing.T) {
	ctx := context.Background()
	req := newTestRequest(ctx)
	tc := &TenantContext{TenantID: ""}

	next, called := mockNext()

	mw := TenantResponse(tc)
	res := mw(req, next)

	if !*called {
		t.Error("next should be called")
	}
	if got := res.Header().Get("X-Tenant-ID"); got != "" {
		t.Errorf("X-Tenant-ID = %q, want empty", got)
	}
}

func TestErrorResponse(t *testing.T) {
	cases := []struct {
		status  int
		message string
	}{
		{http.StatusForbidden, "access denied"},
		{http.StatusBadRequest, "invalid request"},
		{http.StatusInternalServerError, "something went wrong"},
	}

	for _, tc := range cases {
		t.Run(tc.message, func(t *testing.T) {
			rec := httptest.NewRecorder()
			ErrorResponse(rec, tc.status, tc.message)

			if rec.Code != tc.status {
				t.Errorf("status = %d, want %d", rec.Code, tc.status)
			}
			if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
				t.Errorf("Content-Type = %q, want %q", ct, "application/json")
			}

			var body map[string]string
			if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
				t.Fatalf("failed to decode body: %v", err)
			}
			if body["error"] != http.StatusText(tc.status) {
				t.Errorf("error = %q, want %q", body["error"], http.StatusText(tc.status))
			}
			if body["message"] != tc.message {
				t.Errorf("message = %q, want %q", body["message"], tc.message)
			}
		})
	}
}

func TestGetTenantID_Middleware(t *testing.T) {
	t.Run("missing context", func(t *testing.T) {
		ctx := context.Background()
		if id := GetTenantID(ctx); id != "" {
			t.Errorf("expected empty tenant ID, got %q", id)
		}
	})

	t.Run("valid context", func(t *testing.T) {
		ctx := WithTenantContext(context.Background(), &TenantContext{TenantID: "tenant-xyz"})
		if id := GetTenantID(ctx); id != "tenant-xyz" {
			t.Errorf("expected tenant ID tenant-xyz, got %q", id)
		}
	})
}
