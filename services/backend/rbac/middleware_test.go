package rbac

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"encore.dev"
	"encore.dev/middleware"
)

// ---------------------------------------------------------------------------
// Fakes / helpers (adapted from auth/service_middleware_test.go)
// ---------------------------------------------------------------------------

func newTestRequest(ctx context.Context) middleware.Request {
	return middleware.NewRequest(ctx, &encore.Request{
		Headers: make(http.Header),
	})
}

func newTestRequestWithPath(ctx context.Context, path string) middleware.Request {
	return middleware.NewRequest(ctx, &encore.Request{
		Headers: make(http.Header),
		Path:    path,
	})
}

func mockNext() (middleware.Next, *bool) {
	called := false
	return func(req middleware.Request) middleware.Response {
		called = true
		return middleware.Response{}
	}, &called
}

func contextWithClaims(ctx context.Context, role string) context.Context {
	return context.WithValue(ctx, contextKeyClaims, map[string]any{
		"x-user-id":   "user-1",
		"x-tenant-id": "tenant-1",
		"x-role":      role,
		"jti":         "token-1",
	})
}

func contextWithUserContext(ctx context.Context, role string) context.Context {
	ctx = context.WithValue(ctx, contextKeyUserID, "user-1")
	ctx = context.WithValue(ctx, contextKeyTenantID, "tenant-1")
	ctx = context.WithValue(ctx, contextKeyTokenID, "token-1")
	ctx = context.WithValue(ctx, contextKeyUserRole, role)
	return ctx
}

func contextWithCorrelationID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, contextKeyCorrelationID, id)
}

// ---------------------------------------------------------------------------
// 1. TestNewMiddleware
// ---------------------------------------------------------------------------

func TestNewMiddleware(t *testing.T) {
	t.Run("nil config uses default", func(t *testing.T) {
		m := NewMiddleware(nil)
		if m == nil {
			t.Fatal("expected non-nil Middleware")
		}
		if !m.config.StrictMode {
			t.Error("expected StrictMode true")
		}
		if m.config.DefaultRole != RoleUnknown {
			t.Errorf("expected DefaultRole RoleUnknown, got %v", m.config.DefaultRole)
		}
	})

	t.Run("strict mode sets strict checker", func(t *testing.T) {
		m := NewMiddleware(&MiddlewareConfig{StrictMode: true})
		if m == nil {
			t.Fatal("expected non-nil Middleware")
		}
		if !m.config.StrictMode {
			t.Error("expected StrictMode true")
		}
		if m.checker == nil {
			t.Fatal("expected non-nil checker")
		}
		// Strict checker should reject unknown roles
		res := m.checker.Check(RoleUnknown, PermPatientView)
		if res.Allowed {
			t.Error("strict checker should reject unknown role")
		}
	})

	t.Run("default role is stored", func(t *testing.T) {
		m := NewMiddleware(&MiddlewareConfig{DefaultRole: RoleAdmin})
		if m.config.DefaultRole != RoleAdmin {
			t.Errorf("expected DefaultRole Admin, got %v", m.config.DefaultRole)
		}
	})
}

// ---------------------------------------------------------------------------
// 2. TestRBACMiddleware
// ---------------------------------------------------------------------------

func TestRBACMiddleware(t *testing.T) {
	t.Run("role from claims context", func(t *testing.T) {
		ctx := contextWithClaims(context.Background(), "admin")
		req := newTestRequest(ctx)
		next, called := mockNext()

		m := NewMiddleware(nil)
		res := m.RBACMiddleware(req, next)

		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("role from user context fallback", func(t *testing.T) {
		ctx := contextWithUserContext(context.Background(), "provider")
		req := newTestRequest(ctx)
		next, called := mockNext()

		m := NewMiddleware(nil)
		res := m.RBACMiddleware(req, next)

		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("default role fallback when no role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		m := NewMiddleware(&MiddlewareConfig{DefaultRole: RoleFacilities})
		res := m.RBACMiddleware(req, next)

		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("strict mode rejects missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		m := NewMiddleware(&MiddlewareConfig{StrictMode: true})
		res := m.RBACMiddleware(req, next)

		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("permission set injected into context", func(t *testing.T) {
		ctx := contextWithClaims(context.Background(), "provider")
		req := newTestRequest(ctx)

		var capturedCtx context.Context
		next := func(r middleware.Request) middleware.Response {
			capturedCtx = r.Context()
			return middleware.Response{}
		}

		m := NewMiddleware(nil)
		m.RBACMiddleware(req, next)

		if capturedCtx == nil {
			t.Fatal("next was not called")
		}
		role := GetRoleFromContext(capturedCtx)
		if role != RoleProvider {
			t.Errorf("expected role provider, got %v", role)
		}
		ps := GetPermissionSetFromContext(capturedCtx)
		if ps == nil {
			t.Fatal("expected permission set in context")
		}
		if !ps.Has(PermRecordCreate) {
			t.Error("provider permission set should have record:create")
		}
		checker := GetCheckerFromContext(capturedCtx)
		if checker == nil {
			t.Fatal("expected checker in context")
		}
	})
}

// ---------------------------------------------------------------------------
// 3. TestRequirePermission / TestRequireAnyPermission / TestRequireAllPermissions
// ---------------------------------------------------------------------------

func TestRequirePermission(t *testing.T) {
	t.Run("allowed", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleAdmin)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequirePermission(PermPatientCreate)(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("denied", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RolePatient)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequirePermission(PermPatientDelete)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequirePermission(PermPatientView)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

func TestRequireAnyPermission(t *testing.T) {
	t.Run("allowed", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleProvider)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAnyPermission(PermRecordCreate, PermBillingProcess)(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("denied", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RolePatient)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAnyPermission(PermPatientDelete, PermSystemAdmin)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAnyPermission(PermPatientView)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

func TestRequireAllPermissions(t *testing.T) {
	t.Run("allowed", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleAdmin)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAllPermissions(PermPatientView, PermPatientCreate)(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("denied", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleProvider)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAllPermissions(PermPatientView, PermPatientDelete)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAllPermissions(PermPatientView)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

// ---------------------------------------------------------------------------
// 4. TestRequireRole / TestRequireStaff / TestRequireClinical / TestRequireAdmin
// ---------------------------------------------------------------------------

func TestRequireRole(t *testing.T) {
	t.Run("sufficient role", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleAdmin)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireRole(RoleProvider)(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("insufficient role", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RolePatient)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireRole(RoleProvider)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireRole(RoleAdmin)(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

func TestRequireStaff(t *testing.T) {
	t.Run("sufficient role", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleProvider)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireStaff()(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("insufficient role", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RolePatient)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireStaff()(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireStaff()(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

func TestRequireClinical(t *testing.T) {
	t.Run("sufficient role", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleProvider)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireClinical()(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("insufficient role", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleFacilities)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireClinical()(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireClinical()(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

func TestRequireAdmin(t *testing.T) {
	t.Run("sufficient role admin", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleAdmin)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAdmin()(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("sufficient role superadmin", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleSuperAdmin)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAdmin()(req, next)
		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("insufficient role", func(t *testing.T) {
		ctx := ContextWithRole(context.Background(), RoleProvider)
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAdmin()(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})

	t.Run("missing role", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequest(ctx)
		next, called := mockNext()

		res := RequireAdmin()(req, next)
		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

// ---------------------------------------------------------------------------
// 5. TestChain
// ---------------------------------------------------------------------------

func TestChain(t *testing.T) {
	t.Run("reverse order execution", func(t *testing.T) {
		var order []string
		mw1 := func(req middleware.Request, next middleware.Next) middleware.Response {
			order = append(order, "mw1-before")
			res := next(req)
			order = append(order, "mw1-after")
			return res
		}
		mw2 := func(req middleware.Request, next middleware.Next) middleware.Response {
			order = append(order, "mw2-before")
			res := next(req)
			order = append(order, "mw2-after")
			return res
		}

		chained := Chain(mw1, mw2)
		req := newTestRequest(context.Background())
		chained(req, func(r middleware.Request) middleware.Response {
			order = append(order, "next")
			return middleware.Response{}
		})

		want := []string{"mw1-before", "mw2-before", "next", "mw2-after", "mw1-after"}
		if len(order) != len(want) {
			t.Fatalf("expected order %v, got %v", want, order)
		}
		for i, v := range want {
			if order[i] != v {
				t.Errorf("order[%d] = %q, want %q", i, order[i], v)
			}
		}
	})

	t.Run("short-circuit on denial", func(t *testing.T) {
		deny := func(req middleware.Request, next middleware.Next) middleware.Response {
			return forbiddenResponse(req.Context(), "denied")
		}
		var nextCalled bool
		allow := func(req middleware.Request, next middleware.Next) middleware.Response {
			return next(req)
		}

		chained := Chain(deny, allow)
		req := newTestRequest(context.Background())
		res := chained(req, func(r middleware.Request) middleware.Response {
			nextCalled = true
			return middleware.Response{}
		})

		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if nextCalled {
			t.Error("next should not be called when denied")
		}
	})
}

// ---------------------------------------------------------------------------
// 6. TestSkipPathMiddleware
// ---------------------------------------------------------------------------

func TestSkipPathMiddleware(t *testing.T) {
	rbacMW := func(req middleware.Request, next middleware.Next) middleware.Response {
		return forbiddenResponse(req.Context(), "rbac")
	}

	t.Run("exact match skips rbac", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequestWithPath(ctx, "/health")
		next, called := mockNext()

		skip := SkipPathMiddleware([]string{"/health"}, rbacMW)
		res := skip(req, next)

		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("prefix match skips rbac", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequestWithPath(ctx, "/public/assets/logo.png")
		next, called := mockNext()

		skip := SkipPathMiddleware([]string{"/public"}, rbacMW)
		res := skip(req, next)

		if res.HTTPStatus != 0 || res.Err != nil {
			t.Errorf("expected success, got status=%d err=%v", res.HTTPStatus, res.Err)
		}
		if !*called {
			t.Error("next should be called")
		}
	})

	t.Run("non-match applies rbac", func(t *testing.T) {
		ctx := context.Background()
		req := newTestRequestWithPath(ctx, "/api/patients")
		next, called := mockNext()

		skip := SkipPathMiddleware([]string{"/health", "/public"}, rbacMW)
		res := skip(req, next)

		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if *called {
			t.Error("next should not be called")
		}
	})
}

// ---------------------------------------------------------------------------
// 7. TestNewHTTPMiddleware
// ---------------------------------------------------------------------------

func TestNewHTTPMiddleware(t *testing.T) {
	t.Run("trusted context role extraction", func(t *testing.T) {
		handler := NewHTTPMiddleware(nil)
		h := handler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			role := GetRoleFromContext(r.Context())
			if role != RoleAdmin {
				t.Errorf("expected role admin, got %v", role)
			}
			w.WriteHeader(http.StatusOK)
		}))

		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req = req.WithContext(ContextWithRole(req.Context(), RoleAdmin))
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Errorf("expected status %d, got %d", http.StatusOK, rr.Code)
		}
	})

	t.Run("public role header rejected", func(t *testing.T) {
		handler := NewHTTPMiddleware(nil)
		h := handler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			t.Error("handler should not be called")
		}))

		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req.Header.Set("X-User-Role", "admin")
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
	})

	t.Run("spoofed internal role headers rejected", func(t *testing.T) {
		handler := NewHTTPMiddleware(nil)
		h := handler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			t.Error("handler should not be called")
		}))

		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req.Header.Set("X-Internal-Service", "true")
		req.Header.Set("X-User-Role", "admin")
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
	})

	t.Run("default role fallback", func(t *testing.T) {
		handler := NewHTTPMiddleware(&MiddlewareConfig{DefaultRole: RoleFacilities})
		h := handler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			role := GetRoleFromContext(r.Context())
			if role != RoleFacilities {
				t.Errorf("expected role facilities, got %v", role)
			}
			w.WriteHeader(http.StatusOK)
		}))

		req := httptest.NewRequest(http.MethodGet, "/", nil)
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Errorf("expected status %d, got %d", http.StatusOK, rr.Code)
		}
	})

	t.Run("strict mode rejects missing role", func(t *testing.T) {
		handler := NewHTTPMiddleware(&MiddlewareConfig{StrictMode: true})
		h := handler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			t.Error("handler should not be called")
		}))

		req := httptest.NewRequest(http.MethodGet, "/", nil)
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
		ct := rr.Header().Get("Content-Type")
		if ct != "text/plain; charset=utf-8" {
			t.Errorf("expected Content-Type text/plain; charset=utf-8, got %q", ct)
		}
	})
}

// ---------------------------------------------------------------------------
// 8. TestPermissionMiddlewareHTTP / TestRoleMiddlewareHTTP
// ---------------------------------------------------------------------------

func TestPermissionMiddlewareHTTP(t *testing.T) {
	t.Run("allow", func(t *testing.T) {
		next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.WriteHeader(http.StatusOK)
		})
		mw := PermissionMiddlewareHTTP(PermPatientView)
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req = req.WithContext(ContextWithRole(req.Context(), RolePatient))
		rr := httptest.NewRecorder()
		mw(next).ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Errorf("expected status %d, got %d", http.StatusOK, rr.Code)
		}
	})

	t.Run("deny", func(t *testing.T) {
		next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			t.Error("handler should not be called")
		})
		mw := PermissionMiddlewareHTTP(PermPatientDelete)
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req = req.WithContext(ContextWithRole(req.Context(), RolePatient))
		rr := httptest.NewRecorder()
		mw(next).ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
	})

	t.Run("missing role", func(t *testing.T) {
		next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			t.Error("handler should not be called")
		})
		mw := PermissionMiddlewareHTTP(PermPatientView)
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		rr := httptest.NewRecorder()
		mw(next).ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
	})
}

func TestRoleMiddlewareHTTP(t *testing.T) {
	t.Run("allow", func(t *testing.T) {
		next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.WriteHeader(http.StatusOK)
		})
		mw := RoleMiddlewareHTTP(RoleProvider)
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req = req.WithContext(ContextWithRole(req.Context(), RoleAdmin))
		rr := httptest.NewRecorder()
		mw(next).ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Errorf("expected status %d, got %d", http.StatusOK, rr.Code)
		}
	})

	t.Run("deny", func(t *testing.T) {
		next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			t.Error("handler should not be called")
		})
		mw := RoleMiddlewareHTTP(RoleProvider)
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req = req.WithContext(ContextWithRole(req.Context(), RolePatient))
		rr := httptest.NewRecorder()
		mw(next).ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
	})

	t.Run("missing role", func(t *testing.T) {
		next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			t.Error("handler should not be called")
		})
		mw := RoleMiddlewareHTTP(RoleAdmin)
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		rr := httptest.NewRecorder()
		mw(next).ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
	})
}

// ---------------------------------------------------------------------------
// 9. TestForbiddenResponse / TestWriteForbidden
// ---------------------------------------------------------------------------

func TestForbiddenResponse(t *testing.T) {
	t.Run("correlation ID propagation", func(t *testing.T) {
		ctx := contextWithCorrelationID(context.Background(), "corr-abc-123")
		res := forbiddenResponse(ctx, "no access")

		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if res.Err == nil || res.Err.Error() != "no access" {
			t.Errorf("expected error 'no access', got %v", res.Err)
		}
		cid := res.Header().Get("X-Correlation-ID")
		if cid != "corr-abc-123" {
			t.Errorf("expected correlation ID corr-abc-123, got %q", cid)
		}
		ct := res.Header().Get("Content-Type")
		if ct != "application/json" {
			t.Errorf("expected Content-Type application/json, got %q", ct)
		}
	})

	t.Run("JSON structure", func(t *testing.T) {
		ctx := context.Background()
		res := forbiddenResponse(ctx, "forbidden msg")

		if res.HTTPStatus != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, res.HTTPStatus)
		}
		if res.Err == nil {
			t.Fatal("expected error")
		}
	})
}

func TestWriteForbidden(t *testing.T) {
	t.Run("JSON structure", func(t *testing.T) {
		rr := httptest.NewRecorder()
		writeForbidden(rr, "insufficient rights")

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected status %d, got %d", http.StatusForbidden, rr.Code)
		}
		ct := rr.Header().Get("Content-Type")
		if ct != "application/json" {
			t.Errorf("expected Content-Type application/json, got %q", ct)
		}

		var body map[string]any
		if err := json.NewDecoder(rr.Body).Decode(&body); err != nil {
			t.Fatalf("failed to decode JSON: %v", err)
		}
		errObj, ok := body["error"].(map[string]any)
		if !ok {
			t.Fatalf("expected error object, got %T", body["error"])
		}
		if errObj["code"] != "Forbidden" {
			t.Errorf("expected code Forbidden, got %v", errObj["code"])
		}
		if errObj["message"] != "insufficient rights" {
			t.Errorf("expected message 'insufficient rights', got %v", errObj["message"])
		}
	})
}
