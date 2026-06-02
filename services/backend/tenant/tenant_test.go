// Package tenant provides tests for tenant isolation.
package tenant

import (
	"context"
	"testing"
)

// mockEntity implements TenantScoper for testing.
type mockEntity struct {
	ID       string
	TenantID string
}

func (m *mockEntity) GetTenantID() string {
	return m.TenantID
}

func (m *mockEntity) SetTenantID(tenantID string) {
	m.TenantID = tenantID
}

func TestWithTenantContext(t *testing.T) {
	ctx := context.Background()

	// No tenant context
	_, ok := TenantContextFrom(ctx)
	if ok {
		t.Error("Expected no tenant context in empty context")
	}

	// Set tenant context
	tc := &TenantContext{
		TenantID:   "tenant-123",
		TenantName: "Test Hospital",
		Plan:       "professional",
	}
	ctx = WithTenantContext(ctx, tc)

	// Retrieve tenant context
	retrieved, ok := TenantContextFrom(ctx)
	if !ok {
		t.Error("Expected tenant context to be found")
	}

	if retrieved.TenantID != "tenant-123" {
		t.Errorf("Expected tenant ID tenant-123, got %s", retrieved.TenantID)
	}

	if retrieved.TenantName != "Test Hospital" {
		t.Errorf("Expected tenant name 'Test Hospital', got %s", retrieved.TenantName)
	}
}

func TestRequireTenantContext(t *testing.T) {
	ctx := context.Background()

	// No context - should error
	_, err := RequireTenantContext(ctx)
	if err == nil {
		t.Error("Expected error for missing context")
	}

	// With context - should succeed
	tc := &TenantContext{TenantID: "tenant-123"}
	ctx = WithTenantContext(ctx, tc)

	retrieved, err := RequireTenantContext(ctx)
	if err != nil {
		t.Errorf("Unexpected error: %v", err)
	}

	if retrieved.TenantID != "tenant-123" {
		t.Errorf("Expected tenant ID tenant-123, got %s", retrieved.TenantID)
	}
}

func TestGetTenantID(t *testing.T) {
	ctx := context.Background()

	// No context
	if id := GetTenantID(ctx); id != "" {
		t.Errorf("Expected empty tenant ID, got %s", id)
	}

	// With context
	tc := &TenantContext{TenantID: "tenant-456"}
	ctx = WithTenantContext(ctx, tc)

	if id := GetTenantID(ctx); id != "tenant-456" {
		t.Errorf("Expected tenant ID tenant-456, got %s", id)
	}
}

func TestScopedRepository_RequireTenant(t *testing.T) {
	repo := NewScopedRepository("patients")
	ctx := context.Background()

	// No tenant - should error
	_, err := repo.RequireTenant(ctx)
	if err == nil {
		t.Error("Expected error for missing tenant")
	}

	// With tenant - should succeed
	tc := &TenantContext{TenantID: "tenant-789"}
	ctx = WithTenantContext(ctx, tc)

	tenantID, err := repo.RequireTenant(ctx)
	if err != nil {
		t.Errorf("Unexpected error: %v", err)
	}

	if tenantID != "tenant-789" {
		t.Errorf("Expected tenant ID tenant-789, got %s", tenantID)
	}
}

func TestScopedRepository_WithTenantScope(t *testing.T) {
	repo := NewScopedRepository("patients")
	ctx := context.Background()

	data := map[string]any{
		"name": "John Doe",
	}

	// No tenant - should error
	err := repo.WithTenantScope(ctx, data)
	if err == nil {
		t.Error("Expected error for missing tenant")
	}

	// With tenant - should add tenant_id
	tc := &TenantContext{TenantID: "tenant-abc"}
	ctx = WithTenantContext(ctx, tc)

	err = repo.WithTenantScope(ctx, data)
	if err != nil {
		t.Errorf("Unexpected error: %v", err)
	}

	if data["tenant_id"] != "tenant-abc" {
		t.Errorf("Expected tenant_id=tenant-abc, got %v", data["tenant_id"])
	}
}

func TestScopedRepository_ValidateTenantAccess(t *testing.T) {
	repo := NewScopedRepository("patients")
	tc := &TenantContext{TenantID: "tenant-xyz"}
	ctx := WithTenantContext(context.Background(), tc)

	// Same tenant - should pass
	err := repo.ValidateTenantAccess(ctx, "tenant-xyz")
	if err != nil {
		t.Errorf("Expected no error for matching tenant, got %v", err)
	}

	// Different tenant - should fail
	err = repo.ValidateTenantAccess(ctx, "tenant-other")
	if err == nil {
		t.Error("Expected error for different tenant")
	}
}

func TestEnforceTenantScope(t *testing.T) {
	entity := &mockEntity{ID: "entity-1"}
	ctx := context.Background()

	// No tenant - should error
	err := EnforceTenantScope(ctx, entity)
	if err == nil {
		t.Error("Expected error for missing tenant context")
	}

	// With tenant - should set tenant ID
	tc := &TenantContext{TenantID: "tenant-111"}
	ctx = WithTenantContext(ctx, tc)

	err = EnforceTenantScope(ctx, entity)
	if err != nil {
		t.Errorf("Unexpected error: %v", err)
	}

	if entity.TenantID != "tenant-111" {
		t.Errorf("Expected tenant_id=tenant-111, got %s", entity.TenantID)
	}
}

func TestValidateEntityAccess(t *testing.T) {
	ctx := context.Background()

	// No tenant context
	entity := &mockEntity{ID: "entity-1", TenantID: "tenant-222"}
	err := ValidateEntityAccess(ctx, entity)
	if err == nil {
		t.Error("Expected error for missing tenant context")
	}

	// With matching tenant
	tc := &TenantContext{TenantID: "tenant-222"}
	ctx = WithTenantContext(ctx, tc)

	err = ValidateEntityAccess(ctx, entity)
	if err != nil {
		t.Errorf("Expected no error for matching tenant, got %v", err)
	}

	// With different tenant
	tc2 := &TenantContext{TenantID: "tenant-333"}
	ctx = WithTenantContext(context.Background(), tc2)

	err = ValidateEntityAccess(ctx, entity)
	if err == nil {
		t.Error("Expected error for different tenant")
	}
}

func TestTenantContext_IsValid(t *testing.T) {
	// Valid context
	tc := &TenantContext{TenantID: "tenant-1"}
	if !tc.IsValid() {
		t.Error("Expected valid context")
	}

	// Nil context
	var nilTC *TenantContext
	if nilTC.IsValid() {
		t.Error("Expected nil context to be invalid")
	}

	// Empty tenant ID
	emptyTC := &TenantContext{TenantID: ""}
	if emptyTC.IsValid() {
		t.Error("Expected empty tenant ID to be invalid")
	}
}

func TestScopedQuery(t *testing.T) {
	ctx := context.Background()

	// No tenant - should error
	_, err := NewScopedQuery(ctx, "patients")
	if err == nil {
		t.Error("Expected error for missing tenant")
	}

	// With tenant - should succeed
	tc := &TenantContext{TenantID: "tenant-query"}
	ctx = WithTenantContext(ctx, tc)

	sq, err := NewScopedQuery(ctx, "patients")
	if err != nil {
		t.Errorf("Unexpected error: %v", err)
	}

	if sq.TenantID != "tenant-query" {
		t.Errorf("Expected tenant ID tenant-query, got %s", sq.TenantID)
	}

	if sq.Table != "patients" {
		t.Errorf("Expected table patients, got %s", sq.Table)
	}

	// Check parameterized WHERE clause
	where := sq.WhereClause()
	if where != "tenant_id = $1" {
		t.Errorf("Expected parameterized WHERE clause, got %s", where)
	}
	if sq.QueryParam() != "tenant-query" {
		t.Errorf("Expected tenant query parameter tenant-query, got %s", sq.QueryParam())
	}
}
