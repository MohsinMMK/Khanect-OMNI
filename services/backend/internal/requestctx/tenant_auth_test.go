package requestctx

import (
	"context"
	"testing"

	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
)

const testTenantID = "550e8400-e29b-41d4-a716-446655440000"

func TestRequireTenantUUID(t *testing.T) {
	validTenantID := uuid.MustParse(testTenantID)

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
				TenantID: testTenantID,
			}),
			want: validTenantID,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := RequireTenantUUID(tt.ctx)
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

func TestRequireTenantUUIDFromAuthData(t *testing.T) {
	validTenantID := uuid.MustParse(testTenantID)
	originalAuthData := authData
	defer func() { authData = originalAuthData }()

	tests := []struct {
		name    string
		data    any
		want    uuid.UUID
		wantErr bool
	}{
		{
			name:    "missing auth data denied",
			data:    nil,
			want:    uuid.Nil,
			wantErr: true,
		},
		{
			name:    "missing tenant id denied",
			data:    map[string]interface{}{},
			want:    uuid.Nil,
			wantErr: true,
		},
		{
			name: "invalid tenant uuid denied",
			data: map[string]interface{}{
				"tenant_id": "not-a-uuid",
			},
			want:    uuid.Nil,
			wantErr: true,
		},
		{
			name: "valid tenant accepted",
			data: map[string]interface{}{
				"tenant_id": testTenantID,
			},
			want: validTenantID,
		},
		{
			name: "typed auth data remains fail closed",
			data: &bauth.UserContext{
				UserID:   "550e8400-e29b-41d4-a716-446655440001",
				TenantID: testTenantID,
				Role:     string(rbac.RoleAdmin),
			},
			want:    uuid.Nil,
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			authData = func() any { return tt.data }
			got, err := RequireTenantUUIDFromAuthData(context.Background())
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
			name: "claims role fallback",
			ctx: bauth.ContextWithClaims(context.Background(), &bauth.Claims{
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
