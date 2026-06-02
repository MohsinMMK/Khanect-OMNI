// Package tenant provides security tests for cross-tenant isolation.
package tenant

import (
	"context"
	"strings"
	"testing"
)

// TestCrossTenant_AccessDenied validates cross-tenant access is denied
func TestCrossTenant_AccessDenied(t *testing.T) {
	// Simulate tenant A context
	tenantA := &TenantContext{TenantID: "tenant-a"}
	ctxA := WithTenantContext(context.Background(), tenantA)

	// Simulate tenant B data
	tenantBData := "tenant-b"

	// Attempt to access tenant B data from tenant A context
	repo := NewScopedRepository("patients")
	err := repo.ValidateTenantAccess(ctxA, tenantBData)

	if err == nil {
		t.Error("Expected access denied for cross-tenant access")
	}
}

// TestCrossTenant_SameTenantAllowed validates same-tenant access is allowed
func TestCrossTenant_SameTenantAllowed(t *testing.T) {
	// Simulate tenant A context
	tenantA := &TenantContext{TenantID: "tenant-a"}
	ctxA := WithTenantContext(context.Background(), tenantA)

	// Attempt to access tenant A data from tenant A context
	repo := NewScopedRepository("patients")
	err := repo.ValidateTenantAccess(ctxA, "tenant-a")

	if err != nil {
		t.Errorf("Expected access allowed for same tenant, got error: %v", err)
	}
}

// TestCrossTenant_EntityAccessDenied validates entity-level cross-tenant denial
func TestCrossTenant_EntityAccessDenied(t *testing.T) {
	// Create entity belonging to tenant B
	entityB := &mockEntity{
		ID:       "entity-1",
		TenantID: "tenant-b",
	}

	// Context for tenant A
	tenantA := &TenantContext{TenantID: "tenant-a"}
	ctxA := WithTenantContext(context.Background(), tenantA)

	// Attempt to access entity B from tenant A
	err := ValidateEntityAccess(ctxA, entityB)
	if err == nil {
		t.Error("Expected access denied for cross-tenant entity access")
	}
}

// TestCrossTenant_EntityAccessAllowed validates entity-level same-tenant access
func TestCrossTenant_EntityAccessAllowed(t *testing.T) {
	// Create entity belonging to tenant A
	entityA := &mockEntity{
		ID:       "entity-1",
		TenantID: "tenant-a",
	}

	// Context for tenant A
	tenantA := &TenantContext{TenantID: "tenant-a"}
	ctxA := WithTenantContext(context.Background(), tenantA)

	// Access entity A from tenant A
	err := ValidateEntityAccess(ctxA, entityA)
	if err != nil {
		t.Errorf("Expected access allowed for same tenant entity, got error: %v", err)
	}
}

// TestCrossTenant_QueryScope validates query scoping by tenant
func TestCrossTenant_QueryScope(t *testing.T) {
	// Context for tenant A
	tenantA := &TenantContext{TenantID: "tenant-query-a"}
	ctxA := WithTenantContext(context.Background(), tenantA)

	// Create scoped query
	sq, err := NewScopedQuery(ctxA, "patients")
	if err != nil {
		t.Fatalf("Failed to create scoped query: %v", err)
	}

	// Verify WHERE clause is parameterized; tenant value is passed separately.
	expectedClause := "tenant_id = $1"
	if sq.WhereClause() != expectedClause {
		t.Errorf("Expected WHERE clause '%s', got '%s'", expectedClause, sq.WhereClause())
	}

	// Verify query parameter
	if sq.QueryParam() != "tenant-query-a" {
		t.Errorf("Expected query param 'tenant-query-a', got '%s'", sq.QueryParam())
	}
}

// TestCrossTenant_MissingTenantContext validates handling of missing tenant context
func TestCrossTenant_MissingTenantContext(t *testing.T) {
	ctx := context.Background()

	// Attempt operations without tenant context
	repo := NewScopedRepository("patients")

	// RequireTenant should fail
	_, err := repo.RequireTenant(ctx)
	if err == nil {
		t.Error("Expected error when requiring tenant without context")
	}

	// WithTenantScope should fail
	data := map[string]any{"name": "John"}
	err = repo.WithTenantScope(ctx, data)
	if err == nil {
		t.Error("Expected error when scoping data without tenant context")
	}

	// ValidateTenantAccess should fail
	err = repo.ValidateTenantAccess(ctx, "tenant-x")
	if err == nil {
		t.Error("Expected error when validating access without tenant context")
	}

	// NewScopedQuery should fail
	_, err = NewScopedQuery(ctx, "patients")
	if err == nil {
		t.Error("Expected error when creating scoped query without tenant context")
	}
}

// TestCrossTenant_DataIsolation validates data isolation enforcement
func TestCrossTenant_DataIsolation(t *testing.T) {
	tests := []struct {
		name         string
		ctxTenantID  string
		dataTenantID string
		shouldAllow  bool
	}{
		{
			name:         "Same tenant access",
			ctxTenantID:  "tenant-1",
			dataTenantID: "tenant-1",
			shouldAllow:  true,
		},
		{
			name:         "Different tenant access",
			ctxTenantID:  "tenant-1",
			dataTenantID: "tenant-2",
			shouldAllow:  false,
		},
		{
			name:         "Case sensitive tenant ID",
			ctxTenantID:  "Tenant-1",
			dataTenantID: "tenant-1",
			shouldAllow:  false, // Should be case sensitive
		},
		{
			name:         "Empty tenant ID in data",
			ctxTenantID:  "tenant-1",
			dataTenantID: "",
			shouldAllow:  false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tc := &TenantContext{TenantID: tt.ctxTenantID}
			ctx := WithTenantContext(context.Background(), tc)

			repo := NewScopedRepository("test_table")
			err := repo.ValidateTenantAccess(ctx, tt.dataTenantID)

			if tt.shouldAllow && err != nil {
				t.Errorf("Expected access allowed, got error: %v", err)
			}
			if !tt.shouldAllow && err == nil {
				t.Error("Expected access denied, got no error")
			}
		})
	}
}

// TestCrossTenant_ConcurrentAccess validates concurrent tenant isolation
func TestCrossTenant_ConcurrentAccess(t *testing.T) {
	// This test simulates concurrent access from different tenants

	tenants := []string{"tenant-a", "tenant-b", "tenant-c"}
	results := make(chan bool, len(tenants))

	for _, tenantID := range tenants {
		go func(tid string) {
			tc := &TenantContext{TenantID: tid}
			ctx := WithTenantContext(context.Background(), tc)

			// Each tenant should only access their own data
			repo := NewScopedRepository("patients")
			err := repo.ValidateTenantAccess(ctx, tid)
			results <- (err == nil)
		}(tenantID)
	}

	// Check all results
	for i := 0; i < len(tenants); i++ {
		if !<-results {
			t.Error("Concurrent tenant access failed")
		}
	}
}

// TestAdversarial_SQLInjection validates SQL injection protection
func TestAdversarial_SQLInjection(t *testing.T) {
	// Attempt SQL injection in tenant ID
	maliciousTenantID := "tenant-1' OR '1'='1"

	tc := &TenantContext{TenantID: maliciousTenantID}
	ctx := WithTenantContext(context.Background(), tc)

	sq, err := NewScopedQuery(ctx, "patients")
	if err != nil {
		t.Fatalf("Failed to create scoped query: %v", err)
	}

	// The WHERE clause must not contain the literal tenant ID.
	whereClause := sq.WhereClause()
	if whereClause != "tenant_id = $1" {
		t.Fatalf("expected parameterized WHERE clause, got %q", whereClause)
	}
	if strings.Contains(whereClause, maliciousTenantID) {
		t.Fatalf("tenant ID leaked into SQL clause: %q", whereClause)
	}
	if sq.QueryParam() != maliciousTenantID {
		t.Fatalf("expected tenant ID to be returned only as query parameter")
	}
}

// TestAdversarial_UUIDManipulation validates UUID handling
func TestAdversarial_UUIDManipulation(t *testing.T) {
	// Test various invalid UUID formats
	invalidUUIDs := []string{
		"not-a-uuid",
		"123",
		"",
		"null",
		"undefined",
	}

	for _, invalidUUID := range invalidUUIDs {
		tc := &TenantContext{TenantID: invalidUUID}
		if !tc.IsValid() {
			// Empty string should be invalid
			if invalidUUID == "" {
				continue // Expected
			}
		}

		// Context should still be creatable (validation happens at DB layer)
		ctx := WithTenantContext(context.Background(), tc)
		if ctx == nil {
			t.Errorf("Failed to create context with tenant ID: %s", invalidUUID)
		}
	}
}

// TestAdversarial_NilContext validates nil context handling
func TestAdversarial_NilContext(t *testing.T) {
	// Operations with nil context
	var nilCtx context.Context

	// GetTenantID should handle nil context gracefully
	tenantID := GetTenantID(nilCtx)
	if tenantID != "" {
		t.Errorf("Expected empty tenant ID for nil context, got: %s", tenantID)
	}

	// TenantContextFrom should handle nil context
	_, ok := TenantContextFrom(nilCtx)
	if ok {
		t.Error("Expected no tenant context from nil context")
	}
}

// TestAdversarial_ContextTampering validates context immutability
func TestAdversarial_ContextTampering(t *testing.T) {
	// Create original context
	tc1 := &TenantContext{TenantID: "tenant-original"}
	ctx := WithTenantContext(context.Background(), tc1)

	// Verify original
	id1 := GetTenantID(ctx)
	if id1 != "tenant-original" {
		t.Errorf("Expected tenant-original, got %s", id1)
	}

	// Create derived context with different tenant
	tc2 := &TenantContext{TenantID: "tenant-derived"}
	ctx2 := WithTenantContext(ctx, tc2)

	// Original context should be unchanged
	id1 = GetTenantID(ctx)
	if id1 != "tenant-original" {
		t.Errorf("Original context modified: expected tenant-original, got %s", id1)
	}

	// Derived context should have new tenant
	id2 := GetTenantID(ctx2)
	if id2 != "tenant-derived" {
		t.Errorf("Derived context incorrect: expected tenant-derived, got %s", id2)
	}
}
