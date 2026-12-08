// Package requestctx resolves the caller's tenant and role for handlers.
package requestctx

import (
	"context"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
)

// RequireTenantUUID returns the caller's tenant as a UUID.
//
// The tenant comes from the tenant context that service middleware derives
// from the authenticated user, or, when no middleware ran, directly from the
// authenticated user (EncoreAuthHandler's *UserContext). It never comes from
// request headers or payloads. A missing or malformed tenant is a permission
// error, not an internal one.
func RequireTenantUUID(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		if uc, ok := bauth.UserContextFrom(ctx); ok {
			tenantID = uc.TenantID
		}
	}
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	id, err := uuid.Parse(tenantID)
	if err != nil || id == uuid.Nil {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "invalid tenant context"}
	}
	return id, nil
}

// RoleFromContext returns the authenticated caller's role, or RoleUnknown.
func RoleFromContext(ctx context.Context) rbac.Role {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.Role != "" {
		return rbac.ParseRole(uc.Role)
	}
	return rbac.RoleUnknown
}
