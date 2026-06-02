// Package tenant provides repository helpers for tenant-scoped queries.
package tenant

import (
	"context"
	"fmt"
)

// ScopedQuery adds tenant filtering to a query.
type ScopedQuery struct {
	TenantID string
	Table    string
}

// NewScopedQuery creates a new tenant-scoped query.
func NewScopedQuery(ctx context.Context, table string) (*ScopedQuery, error) {
	tenantID := GetTenantID(ctx)
	if tenantID == "" {
		return nil, fmt.Errorf("tenant context required for table %s", table)
	}

	return &ScopedQuery{
		TenantID: tenantID,
		Table:    table,
	}, nil
}

// WhereClause returns the parameterized WHERE clause for tenant filtering.
// Pair this with QueryParam(); never concatenate tenant IDs into SQL.
func (sq *ScopedQuery) WhereClause() string {
	return "tenant_id = $1"
}

// QueryParam returns the tenant_id query parameter.
func (sq *ScopedQuery) QueryParam() string {
	return sq.TenantID
}

// ScopedRepository provides base repository with tenant enforcement.
type ScopedRepository struct {
	Table string
}

// NewScopedRepository creates a new scoped repository.
func NewScopedRepository(table string) *ScopedRepository {
	return &ScopedRepository{Table: table}
}

// RequireTenant validates tenant context exists.
func (sr *ScopedRepository) RequireTenant(ctx context.Context) (string, error) {
	tenantID := GetTenantID(ctx)
	if tenantID == "" {
		return "", fmt.Errorf("tenant context required for %s operations", sr.Table)
	}
	return tenantID, nil
}

// WithTenantScope adds tenant_id to data map.
func (sr *ScopedRepository) WithTenantScope(ctx context.Context, data map[string]any) error {
	tenantID, err := sr.RequireTenant(ctx)
	if err != nil {
		return err
	}
	data["tenant_id"] = tenantID
	return nil
}

// ValidateTenantAccess checks if data belongs to tenant.
func (sr *ScopedRepository) ValidateTenantAccess(ctx context.Context, dataTenantID string) error {
	tenantID, err := sr.RequireTenant(ctx)
	if err != nil {
		return err
	}

	if dataTenantID != tenantID {
		return fmt.Errorf("access denied: data belongs to different tenant")
	}

	return nil
}

// TenantScoper interface for tenant-scoped entities.
type TenantScoper interface {
	GetTenantID() string
	SetTenantID(string)
}

// EnforceTenantScope sets tenant ID on entity from context.
func EnforceTenantScope(ctx context.Context, entity TenantScoper) error {
	tenantID := GetTenantID(ctx)
	if tenantID == "" {
		return fmt.Errorf("tenant context required")
	}
	entity.SetTenantID(tenantID)
	return nil
}

// ValidateEntityAccess checks if entity belongs to tenant in context.
func ValidateEntityAccess(ctx context.Context, entity TenantScoper) error {
	tenantID := GetTenantID(ctx)
	if tenantID == "" {
		return fmt.Errorf("tenant context required")
	}

	if entity.GetTenantID() != tenantID {
		return fmt.Errorf("access denied: entity belongs to different tenant")
	}

	return nil
}
