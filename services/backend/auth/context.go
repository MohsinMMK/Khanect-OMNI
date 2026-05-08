// Package auth provides authentication and authorization for the backend API.
package auth

import (
	"context"
	"fmt"

	"encore.dev/beta/auth"
)

// UserContext contains the authenticated user's information.
type UserContext struct {
	UserID      string
	TenantID    string
	Role        string
	Email       string
	PatientID   string
	StaffID     string
	IsEmergency bool
	Status      string // "active", "revoked", "suspended", "inactive"
}

// contextKey is used for storing user context in request context.
type contextKey string

const userContextKey contextKey = "userContext"

// WithUserContext adds user context to a context.
func WithUserContext(ctx context.Context, uc *UserContext) context.Context {
	return context.WithValue(ctx, userContextKey, uc)
}

// UserContextFrom extracts user context from a context.
func UserContextFrom(ctx context.Context) (*UserContext, bool) {
	uc, ok := ctx.Value(userContextKey).(*UserContext)
	return uc, ok
}

// RequireUserContext extracts user context or returns an error.
func RequireUserContext(ctx context.Context) (*UserContext, error) {
	uc, ok := UserContextFrom(ctx)
	if !ok {
		return nil, fmt.Errorf("unauthorized: no user context")
	}
	return uc, nil
}

// RequireTenant ensures the user belongs to the specified tenant.
func (uc *UserContext) RequireTenant(tenantID string) error {
	if uc.IsEmergency {
		return nil
	}
	if uc.TenantID != tenantID {
		return fmt.Errorf("unauthorized: tenant mismatch")
	}
	return nil
}

// RequireRole ensures the user has one of the required roles.
func (uc *UserContext) RequireRole(roles ...string) error {
	if uc.IsEmergency {
		return nil
	}
	for _, role := range roles {
		if uc.Role == role {
			return nil
		}
	}
	return fmt.Errorf("forbidden: insufficient privileges")
}

// UID implements encore.dev/beta/auth.UIDer interface.
func (uc *UserContext) UID() auth.UID {
	return auth.UID(uc.UserID)
}

// GetTenantID returns the tenant ID for middleware integration.
func (uc *UserContext) GetTenantID() string {
	if uc == nil {
		return ""
	}
	return uc.TenantID
}
