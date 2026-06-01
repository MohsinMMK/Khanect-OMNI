package referrals

import (
	"context"
	"testing"

	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
)

const helperTestTenantID = "550e8400-e29b-41d4-a716-446655440000"

func TestRequireTenantHelper(t *testing.T) {
	validTenantID := uuid.MustParse(helperTestTenantID)

	tests := []struct {
		name    string
		ctx     context.Context
		want    uuid.UUID
		wantErr bool
	}{
		{
			name:    "missing tenant context denied",
			ctx:     context.Background(),
			want:    uuid.Nil,
			wantErr: true,
		},
		{
			name: "invalid tenant uuid denied",
			ctx: tenant.WithTenantContext(context.Background(), &tenant.TenantContext{
				TenantID: "not-a-uuid",
			}),
			want:    uuid.Nil,
			wantErr: true,
		},
		{
			name: "valid tenant accepted",
			ctx: tenant.WithTenantContext(context.Background(), &tenant.TenantContext{
				TenantID: helperTestTenantID,
			}),
			want: validTenantID,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := requireTenant(tt.ctx)
			if tt.wantErr && err == nil {
				t.Fatal("expected error")
			}
			if !tt.wantErr && err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tt.want {
				t.Fatalf("tenant = %s, want %s", got, tt.want)
			}
		})
	}
}

func TestGetRoleHelper(t *testing.T) {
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
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := getRole(tt.ctx); got != tt.want {
				t.Fatalf("role = %s, want %s", got, tt.want)
			}
		})
	}
}
