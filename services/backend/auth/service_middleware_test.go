package auth

import (
	"context"
	"net/http"
	"testing"

	"encore.dev"
	"encore.dev/middleware"

	"backend/rbac"
	"backend/tenant"
)

// testMiddlewareContext creates a context with tenant and user context for middleware tests.
func testMiddlewareContext(tenantID, userID, role string, emergency bool) context.Context {
	ctx := context.Background()
	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{TenantID: tenantID})
	ctx = WithUserContext(ctx, &UserContext{
		UserID:      userID,
		TenantID:    tenantID,
		Role:        role,
		IsEmergency: emergency,
	})
	return ctx
}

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

func TestRequireAuthMiddleware_NoTenant(t *testing.T) {
	ctx := context.Background()
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAuthMiddleware(req, next)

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

func TestRequireAuthMiddleware_NoUserContext(t *testing.T) {
	ctx := tenant.WithTenantContext(context.Background(), &tenant.TenantContext{TenantID: "tenant-123"})
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAuthMiddleware(req, next)

	if res.HTTPStatus != http.StatusUnauthorized {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, http.StatusUnauthorized)
	}
	if res.Err != ErrMissingToken {
		t.Errorf("Err = %v, want %v", res.Err, ErrMissingToken)
	}
	if *called {
		t.Error("next should not be called")
	}
}

func TestRequireAuthMiddleware_EmergencyBypass(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "patient", true)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAuthMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for emergency bypass")
	}
}

func TestRequireAuthMiddleware_PatientRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "patient", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAuthMiddleware(req, next)

	if res.HTTPStatus != http.StatusForbidden {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, http.StatusForbidden)
	}
	if res.Err != rbac.ErrInsufficientPrivileges {
		t.Errorf("Err = %v, want %v", res.Err, rbac.ErrInsufficientPrivileges)
	}
	if *called {
		t.Error("next should not be called for patient role")
	}
}

func TestRequireAuthMiddleware_ProviderRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "provider", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAuthMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for provider role")
	}
}

func TestRequireAuthMiddleware_AdminRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "admin", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAuthMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for admin role")
	}
}

func TestRequireAuthMiddleware_FulfillmentRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "fulfillment", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAuthMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for fulfillment role")
	}
}

func TestRequireClinicalMiddleware_FulfillmentRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "fulfillment", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireClinicalMiddleware(req, next)

	if res.HTTPStatus != http.StatusForbidden {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, http.StatusForbidden)
	}
	if res.Err != rbac.ErrInsufficientPrivileges {
		t.Errorf("Err = %v, want %v", res.Err, rbac.ErrInsufficientPrivileges)
	}
	if *called {
		t.Error("next should not be called for fulfillment role")
	}
}

func TestRequireClinicalMiddleware_ProviderRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "provider", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireClinicalMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for provider role")
	}
}

func TestRequireClinicalMiddleware_AdminRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "admin", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireClinicalMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for admin role")
	}
}

func TestRequireAdminMiddleware_ProviderRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "provider", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAdminMiddleware(req, next)

	if res.HTTPStatus != http.StatusForbidden {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, http.StatusForbidden)
	}
	if res.Err != rbac.ErrInsufficientPrivileges {
		t.Errorf("Err = %v, want %v", res.Err, rbac.ErrInsufficientPrivileges)
	}
	if *called {
		t.Error("next should not be called for provider role")
	}
}

func TestRequireAdminMiddleware_AdminRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "admin", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAdminMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for admin role")
	}
}

func TestRequireAdminMiddleware_SuperAdminRole(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "super_admin", false)
	req := newTestRequest(ctx)
	next, called := mockNext()

	res := RequireAdminMiddleware(req, next)

	if res.HTTPStatus != 0 && res.Err != nil {
		t.Errorf("expected success, got HTTPStatus=%d, Err=%v", res.HTTPStatus, res.Err)
	}
	if !*called {
		t.Error("next should be called for super_admin role")
	}
}

func TestRequireAuthMiddleware_InjectTenantContext(t *testing.T) {
	ctx := testMiddlewareContext("tenant-123", "user-456", "provider", false)
	req := newTestRequest(ctx)

	var capturedCtx context.Context
	next := func(r middleware.Request) middleware.Response {
		capturedCtx = r.Context()
		return middleware.Response{}
	}

	RequireAuthMiddleware(req, next)

	if capturedCtx == nil {
		t.Fatal("next was not called")
	}
	tc, ok := tenant.TenantContextFrom(capturedCtx)
	if !ok {
		t.Fatal("tenant context not found in request context after middleware")
	}
	if tc.TenantID != "tenant-123" {
		t.Errorf("TenantID = %q, want %q", tc.TenantID, "tenant-123")
	}
}

func TestAllMiddlewares_JSONHeaderOnError(t *testing.T) {
	cases := []struct {
		name       string
		middleware func(middleware.Request, middleware.Next) middleware.Response
		ctx        context.Context
		wantStatus int
	}{
		{
			name:       "RequireAuth no tenant",
			middleware: RequireAuthMiddleware,
			ctx:        context.Background(),
			wantStatus: http.StatusForbidden,
		},
		{
			name:       "RequireAuth no user context",
			middleware: RequireAuthMiddleware,
			ctx:        tenant.WithTenantContext(context.Background(), &tenant.TenantContext{TenantID: "tenant-123"}),
			wantStatus: http.StatusUnauthorized,
		},
		{
			name:       "RequireAuth patient role",
			middleware: RequireAuthMiddleware,
			ctx:        testMiddlewareContext("tenant-123", "user-456", "patient", false),
			wantStatus: http.StatusForbidden,
		},
		{
			name:       "RequireClinical fulfillment role",
			middleware: RequireClinicalMiddleware,
			ctx:        testMiddlewareContext("tenant-123", "user-456", "fulfillment", false),
			wantStatus: http.StatusForbidden,
		},
		{
			name:       "RequireAdmin provider role",
			middleware: RequireAdminMiddleware,
			ctx:        testMiddlewareContext("tenant-123", "user-456", "provider", false),
			wantStatus: http.StatusForbidden,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			req := newTestRequest(tc.ctx)
			res := tc.middleware(req, func(r middleware.Request) middleware.Response {
				return middleware.Response{}
			})
			if res.HTTPStatus != tc.wantStatus {
				t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, tc.wantStatus)
			}
			if ct := res.Header().Get("Content-Type"); ct != "application/json" {
				t.Errorf("Content-Type = %q, want %q", ct, "application/json")
			}
		})
	}
}
