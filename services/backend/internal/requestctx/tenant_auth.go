package requestctx

import (
	"context"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
)

// RequireTenantUUID extracts the tenant context and parses it as a UUID.
func RequireTenantUUID(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

var authData = auth.Data

// RequireTenantUUIDFromAuthData extracts tenant_id from Encore auth data.
func RequireTenantUUIDFromAuthData(ctx context.Context) (uuid.UUID, error) {
	_ = ctx
	// Security invariant: keep typed Encore auth data fail-closed until every
	// downstream database mapping and tenant predicate is verified together.
	data, ok := authData().(map[string]interface{})
	if !ok {
		return uuid.Nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing auth data"}
	}
	tid, ok := data["tenant_id"].(string)
	if !ok || tid == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "missing tenant_id"}
	}
	return uuid.Parse(tid)
}

// RoleFromContext extracts the caller role from auth context or claims.
func RoleFromContext(ctx context.Context) rbac.Role {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.Role != "" {
		return rbac.ParseRole(uc.Role)
	}
	if claims := bauth.GetClaims(ctx); claims != nil && claims.Role != "" {
		return rbac.ParseRole(claims.Role)
	}
	return rbac.RoleUnknown
}
