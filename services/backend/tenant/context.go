// Package tenant provides tenant context management for multi-tenant isolation.
package tenant

import (
	"context"
	"fmt"
	"net/http"

	"encore.dev/beta/auth"
	"encore.dev/middleware"
)

// TenantContext contains tenant-specific information for request isolation.
type TenantContext struct {
	TenantID   string
	TenantName string
	Plan       string // e.g., "basic", "professional", "enterprise"
}

// contextKey is used for storing tenant context in request context.
type contextKey string

const tenantContextKey contextKey = "tenantContext"

// WithTenantContext adds tenant context to a context.
func WithTenantContext(ctx context.Context, tc *TenantContext) context.Context {
	return context.WithValue(ctx, tenantContextKey, tc)
}

// TenantContextFrom extracts tenant context from a context.
func TenantContextFrom(ctx context.Context) (*TenantContext, bool) {
	if ctx == nil {
		return nil, false
	}
	tc, ok := ctx.Value(tenantContextKey).(*TenantContext)
	return tc, ok
}

// RequireTenantContext extracts tenant context or returns an error.
func RequireTenantContext(ctx context.Context) (*TenantContext, error) {
	tc, ok := TenantContextFrom(ctx)
	if !ok {
		return nil, fmt.Errorf("unauthorized: no tenant context")
	}
	return tc, nil
}

// tenantIDer is implemented by the auth data EncoreAuthHandler returns
// (*auth.UserContext). This package cannot import backend/auth (auth imports
// tenant), so it depends on the method instead.
type tenantIDer interface{ GetTenantID() string }

// ExtractTenantFromAuth returns the tenant of the authenticated caller.
//
// The tenant comes from the Encore auth data (the *auth.UserContext returned by
// the auth handler). Outside an authenticated request it falls back to a
// tenant context already on ctx (tests and internal callers).
func ExtractTenantFromAuth(ctx context.Context) (*TenantContext, error) {
	if u, ok := auth.Data().(tenantIDer); ok && u != nil {
		if tenantID := u.GetTenantID(); tenantID != "" {
			return &TenantContext{TenantID: tenantID}, nil
		}
		return nil, fmt.Errorf("tenant_id not found in user claims")
	}
	if tc, ok := TenantContextFrom(ctx); ok && tc != nil && tc.TenantID != "" {
		return tc, nil
	}
	return nil, fmt.Errorf("no user data in auth context")
}

// Middleware creates tenant context from JWT claims.
func Middleware() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		tc, err := ExtractTenantFromAuth(req.Context())
		if err != nil {
			res := middleware.Response{
				HTTPStatus: http.StatusForbidden,
				Err:        err,
			}
			res.Header().Set("Content-Type", "application/json")
			return res
		}

		newCtx := WithTenantContext(req.Context(), tc)
		return next(req.WithContext(newCtx))
	}
}

// IsValid checks if tenant context is valid.
func (tc *TenantContext) IsValid() bool {
	return tc != nil && tc.TenantID != ""
}

// String returns a string representation for logging (sanitized).
func (tc *TenantContext) String() string {
	if tc == nil {
		return "TenantContext(nil)"
	}
	// Only log tenant ID, never log sensitive info
	return fmt.Sprintf("TenantContext(%s)", tc.TenantID)
}
