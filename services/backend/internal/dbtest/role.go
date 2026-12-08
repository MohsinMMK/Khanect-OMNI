// Package dbtest holds helpers for encore tests that touch service databases.
package dbtest

import (
	"context"
	"fmt"

	"encore.dev/et"
	"encore.dev/storage/sqldb"
)

// MirrorProductionRole gives the test database role BYPASSRLS, as the
// production encore_backend role has (docs/security/security-findings.md).
//
// The services' FORCE ROW LEVEL SECURITY policies key on app.current_tenant,
// which the services do not set per request, so in production tenant
// isolation rests on the handlers' tenant_id predicates. Tests that call
// handlers through the runtime use this so they exercise exactly that
// production behaviour. It panics outside `encore test`.
//
// The grant is a role attribute, so it persists in the local test cluster
// and applies to every service database there. It is deliberately not
// reverted: test packages run concurrently against the same cluster.
func MirrorProductionRole(ctx context.Context, db *sqldb.Database) error {
	var role string
	if err := db.QueryRow(ctx, "SELECT current_user").Scan(&role); err != nil {
		return fmt.Errorf("read database role: %w", err)
	}
	if _, err := et.SQLDBWithSuperuser(db).Exec(ctx, fmt.Sprintf("ALTER ROLE %q BYPASSRLS", role)); err != nil {
		return fmt.Errorf("grant BYPASSRLS to %s: %w", role, err)
	}
	return nil
}
