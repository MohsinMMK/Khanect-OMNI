package requestctx

import (
	"context"
	"testing"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
)

const (
	testTenantID      = "550e8400-e29b-41d4-a716-446655440000"
	testOtherTenantID = "550e8400-e29b-41d4-a716-4466554400ff"
	testUserID        = "550e8400-e29b-41d4-a716-446655440001"
)

func withTenant(id string) context.Context {
	return tenant.WithTenantContext(context.Background(), &tenant.TenantContext{TenantID: id})
}

func TestRequireTenantUUID(t *testing.T) {
	tests := []struct {
		name     string
		ctx      context.Context
		want     uuid.UUID
		wantCode errs.ErrCode
	}{
		{
			name:     "missing tenant and user denied",
			ctx:      context.Background(),
			wantCode: errs.PermissionDenied,
		},
		{
			name:     "invalid tenant uuid denied as permission error",
			ctx:      withTenant("not-a-uuid"),
			wantCode: errs.PermissionDenied,
		},
		{
			name:     "nil tenant uuid denied",
			ctx:      withTenant(uuid.Nil.String()),
			wantCode: errs.PermissionDenied,
		},
		{
			name: "tenant context accepted",
			ctx:  withTenant(testTenantID),
			want: uuid.MustParse(testTenantID),
		},
		{
			name: "falls back to the user on the context",
			ctx: bauth.WithUserContext(context.Background(), &bauth.UserContext{
				UserID: testUserID, TenantID: testTenantID, Role: string(rbac.RoleAdmin),
			}),
			want: uuid.MustParse(testTenantID),
		},
		{
			name: "user without tenant denied",
			ctx: bauth.WithUserContext(context.Background(), &bauth.UserContext{
				UserID: testUserID, Role: string(rbac.RoleAdmin),
			}),
			wantCode: errs.PermissionDenied,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := RequireTenantUUID(tt.ctx)
			if tt.wantCode != errs.OK {
				if errs.Code(err) != tt.wantCode {
					t.Fatalf("error = %v (code %v), want code %v", err, errs.Code(err), tt.wantCode)
				}
				if got != uuid.Nil {
					t.Fatalf("tenant = %s on error, want nil", got)
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tt.want {
				t.Fatalf("tenant = %s, want %s", got, tt.want)
			}
		})
	}
}

func TestRequireTenantUUID_TenantContextWins(t *testing.T) {
	// Middleware puts the authenticated user's tenant on the context; a stale
	// user value must not override it.
	ctx := bauth.WithUserContext(withTenant(testTenantID), &bauth.UserContext{
		UserID: testUserID, TenantID: testOtherTenantID, Role: string(rbac.RoleAdmin),
	})
	got, err := RequireTenantUUID(ctx)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got != uuid.MustParse(testTenantID) {
		t.Fatalf("tenant = %s, want %s", got, testTenantID)
	}
}

func TestRoleFromContext(t *testing.T) {
	tests := []struct {
		name string
		ctx  context.Context
		want rbac.Role
	}{
		{
			name: "missing role returns unknown",
			ctx:  context.Background(),
			want: rbac.RoleUnknown,
		},
		{
			name: "unknown role string returns unknown",
			ctx: bauth.WithUserContext(context.Background(), &bauth.UserContext{
				Role: "god_mode",
			}),
			want: rbac.RoleUnknown,
		},
		{
			name: "super admin only when explicit",
			ctx: bauth.WithUserContext(context.Background(), &bauth.UserContext{
				Role: string(rbac.RoleSuperAdmin),
			}),
			want: rbac.RoleSuperAdmin,
		},
		{
			name: "admin role",
			ctx: bauth.WithUserContext(context.Background(), &bauth.UserContext{
				Role: string(rbac.RoleAdmin),
			}),
			want: rbac.RoleAdmin,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := RoleFromContext(tt.ctx); got != tt.want {
				t.Fatalf("role = %s, want %s", got, tt.want)
			}
		})
	}
}
