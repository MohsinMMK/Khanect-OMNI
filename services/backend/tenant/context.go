// Package tenant provides tenant context management for multi-tenant isolation.
package tenant

import (
	"context"
	"fmt"

	"encore.dev/beta/auth"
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

// ExtractTenantFromAuth extracts tenant info from Encore auth data.
func ExtractTenantFromAuth(ctx context.Context) (*TenantContext, error) {
	// Get user info from Encore auth
	userInfo, ok := auth.UserData().(*map[string]interface{})
	if !ok || userInfo == nil {
		return nil, fmt.Errorf("no user data in auth context")
	}

	data := *userInfo
	tenantID, ok := data["tenant_id"].(string)
	if !ok || tenantID == "" {
		return nil, fmt.Errorf("tenant_id not found in user claims")
	}

	tc := &TenantContext{
		TenantID: tenantID,
	}

	if name, ok := data["tenant_name"].(string); ok {
		tc.TenantName = name
	}

	if plan, ok := data["plan"].(string); ok {
		tc.Plan = plan
	}

	return tc, nil
}

// Middleware creates tenant context from JWT claims.
func Middleware() func(context.Context) (context.Context, error) {
	return func(ctx context.Context) (context.Context, error) {
		tc, err := ExtractTenantFromAuth(ctx)
		if err != nil {
			return ctx, err
		}
		return WithTenantContext(ctx, tc), nil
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
