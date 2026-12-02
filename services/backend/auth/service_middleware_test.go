package auth

import (
	"context"
	"net/http"
	"testing"

	"encore.dev"
	"encore.dev/beta/errs"
	"encore.dev/middleware"

	"backend/tenant"
)

const (
	guardTenantID      = "550e8400-e29b-41d4-a716-446655440000"
	guardOtherTenantID = "550e8400-e29b-41d4-a716-4466554400ff"
	guardUserID        = "550e8400-e29b-41d4-a716-446655440001"
)

// Endpoint kinds as the Encore runtime describes them.
var (
	authEndpoint    = &encore.APIDesc{Exposed: true, AuthRequired: true}
	publicEndpoint  = &encore.APIDesc{Exposed: true}
	privateEndpoint = &encore.APIDesc{}
)

func userCtx(tenantID, role string, emergency bool) context.Context {
	return WithUserContext(context.Background(), &UserContext{
		UserID:      guardUserID,
		TenantID:    tenantID,
		Role:        role,
		IsEmergency: emergency,
	})
}

// newTestRequest creates a middleware.Request for an endpoint of the given
// kind; a nil desc simulates a request without endpoint metadata.
func newTestRequest(ctx context.Context, desc ...*encore.APIDesc) middleware.Request {
	data := &encore.Request{Headers: make(http.Header)}
	if len(desc) > 0 {
		data.API = desc[0]
	}
	return middleware.NewRequest(ctx, data)
}

// recordingNext records the context the handler would run with.
type recordingNext struct {
	called bool
	ctx    context.Context
}

func (r *recordingNext) next(req middleware.Request) middleware.Response {
	r.called = true
	r.ctx = req.Context()
	return middleware.Response{}
}

func assertDenied(t *testing.T, res middleware.Response, rec *recordingNext, wantStatus int, wantCode errs.ErrCode) {
	t.Helper()
	if rec.called {
		t.Fatal("next must not be called")
	}
	if res.HTTPStatus != wantStatus {
		t.Errorf("HTTPStatus = %d, want %d", res.HTTPStatus, wantStatus)
	}
	if errs.Code(res.Err) != wantCode {
		t.Errorf("error code = %v (%v), want %v", errs.Code(res.Err), res.Err, wantCode)
	}
	if ct := res.Header().Get("Content-Type"); ct != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", ct)
	}
}

func assertAllowed(t *testing.T, res middleware.Response, rec *recordingNext) {
	t.Helper()
	if !rec.called {
		t.Fatalf("next not called; response = %d %v", res.HTTPStatus, res.Err)
	}
	if res.Err != nil {
		t.Fatalf("unexpected error %v", res.Err)
	}
}

func TestGuard_RolePolicies(t *testing.T) {
	type mw = func(middleware.Request, middleware.Next) middleware.Response
	cases := []struct {
		name    string
		mw      mw
		role    string
		allowed bool
	}{
		{"member admits patient", RequireTenantMemberMiddleware, "patient", true},
		{"member admits provider", RequireTenantMemberMiddleware, "provider", true},
		{"member rejects unknown role", RequireTenantMemberMiddleware, "god_mode", false},
		{"member rejects empty role", RequireTenantMemberMiddleware, "", false},
		{"staff admits admin", RequireAuthMiddleware, "admin", true},
		{"staff admits provider", RequireAuthMiddleware, "provider", true},
		{"staff admits fulfillment", RequireAuthMiddleware, "fulfillment", true},
		{"staff rejects patient", RequireAuthMiddleware, "patient", false},
		{"staff rejects Postgres role", RequireAuthMiddleware, "authenticated", false},
		{"clinical admits provider", RequireClinicalMiddleware, "provider", true},
		{"clinical admits admin", RequireClinicalMiddleware, "admin", true},
		{"clinical rejects fulfillment", RequireClinicalMiddleware, "fulfillment", false},
		{"clinical rejects patient", RequireClinicalMiddleware, "patient", false},
		{"admin admits admin", RequireAdminMiddleware, "admin", true},
		{"admin rejects provider", RequireAdminMiddleware, "provider", false},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			rec := &recordingNext{}
			res := tc.mw(newTestRequest(userCtx(guardTenantID, tc.role, false), authEndpoint), rec.next)
			if tc.allowed {
				assertAllowed(t, res, rec)
				return
			}
			assertDenied(t, res, rec, http.StatusForbidden, errs.PermissionDenied)
		})
	}
}

func TestGuard_UnauthenticatedAuthEndpointDenied(t *testing.T) {
	for name, desc := range map[string]*encore.APIDesc{"auth endpoint": authEndpoint, "no metadata": nil} {
		t.Run(name, func(t *testing.T) {
			rec := &recordingNext{}
			// A tenant context alone (e.g. forged upstream) is not authentication.
			ctx := tenant.WithTenantContext(context.Background(), &tenant.TenantContext{TenantID: guardTenantID})
			res := RequireAuthMiddleware(newTestRequest(ctx, desc), rec.next)
			assertDenied(t, res, rec, http.StatusUnauthorized, errs.Unauthenticated)
		})
	}
}

func TestGuard_UserWithoutTenantDenied(t *testing.T) {
	rec := &recordingNext{}
	res := RequireAuthMiddleware(newTestRequest(userCtx("", "admin", false), authEndpoint), rec.next)
	assertDenied(t, res, rec, http.StatusForbidden, errs.PermissionDenied)
}

func TestGuard_SetsTenantFromUserNotFromContext(t *testing.T) {
	// A pre-existing tenant context must not override the authenticated
	// user's tenant.
	ctx := tenant.WithTenantContext(userCtx(guardTenantID, "admin", false),
		&tenant.TenantContext{TenantID: guardOtherTenantID})

	rec := &recordingNext{}
	res := RequireAuthMiddleware(newTestRequest(ctx, authEndpoint), rec.next)
	assertAllowed(t, res, rec)

	if got := tenant.GetTenantID(rec.ctx); got != guardTenantID {
		t.Fatalf("tenant = %q, want %q", got, guardTenantID)
	}
	uc, ok := UserContextFrom(rec.ctx)
	if !ok || uc.UserID != guardUserID {
		t.Fatalf("user context = %+v, %v", uc, ok)
	}
}

func TestGuard_EmergencySkipsRoleButNeedsTenant(t *testing.T) {
	t.Run("with tenant", func(t *testing.T) {
		rec := &recordingNext{}
		res := RequireAdminMiddleware(newTestRequest(userCtx(guardTenantID, "patient", true), authEndpoint), rec.next)
		assertAllowed(t, res, rec)
	})
	t.Run("without tenant", func(t *testing.T) {
		rec := &recordingNext{}
		res := RequireAdminMiddleware(newTestRequest(userCtx("", "super_admin", true), authEndpoint), rec.next)
		assertDenied(t, res, rec, http.StatusForbidden, errs.PermissionDenied)
	})
}

func TestGuard_PublicEndpointPassesThrough(t *testing.T) {
	t.Run("anonymous", func(t *testing.T) {
		rec := &recordingNext{}
		res := RequireAdminMiddleware(newTestRequest(context.Background(), publicEndpoint), rec.next)
		assertAllowed(t, res, rec)
		if _, ok := UserContextFrom(rec.ctx); ok {
			t.Fatal("anonymous public call must not carry a user")
		}
	})
	t.Run("authenticated caller of any role is enriched, not rejected", func(t *testing.T) {
		rec := &recordingNext{}
		res := RequireAdminMiddleware(newTestRequest(userCtx(guardTenantID, "patient", false), publicEndpoint), rec.next)
		assertAllowed(t, res, rec)
		if got := tenant.GetTenantID(rec.ctx); got != guardTenantID {
			t.Fatalf("tenant = %q, want %q", got, guardTenantID)
		}
	})
}

func TestGuard_PrivateEndpoint(t *testing.T) {
	t.Run("system call without user passes through", func(t *testing.T) {
		rec := &recordingNext{}
		res := RequireAuthMiddleware(newTestRequest(context.Background(), privateEndpoint), rec.next)
		assertAllowed(t, res, rec)
		if tenant.GetTenantID(rec.ctx) != "" {
			t.Fatal("system call must not gain a tenant")
		}
	})
	t.Run("call on behalf of a user enforces the role", func(t *testing.T) {
		rec := &recordingNext{}
		res := RequireAuthMiddleware(newTestRequest(userCtx(guardTenantID, "patient", false), privateEndpoint), rec.next)
		assertDenied(t, res, rec, http.StatusForbidden, errs.PermissionDenied)
	})
	t.Run("call on behalf of staff sets tenant", func(t *testing.T) {
		rec := &recordingNext{}
		res := RequireAuthMiddleware(newTestRequest(userCtx(guardTenantID, "provider", false), privateEndpoint), rec.next)
		assertAllowed(t, res, rec)
		if got := tenant.GetTenantID(rec.ctx); got != guardTenantID {
			t.Fatalf("tenant = %q, want %q", got, guardTenantID)
		}
	})
}
