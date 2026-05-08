package fixtures

import (
	"context"
	"testing"

	"encore.dev/et"
	"encore.dev/storage/sqldb"
)

// defaultTestDB is the Encore database name used for test clones.
// It must match a database registered with sqldb.NewDatabase.
const defaultTestDB = "auth"

// NewTestDB creates an isolated test database clone for Encore tests.
func NewTestDB(t *testing.T) *sqldb.Database {
	db, err := et.NewTestDatabase(context.Background(), defaultTestDB)
	if err != nil {
		t.Fatalf("failed to create test database: %v", err)
	}
	return db
}

// WithTestDB runs fn with an isolated test database and auto-cleanup.
func WithTestDB(t *testing.T, fn func(db *sqldb.Database)) {
	db := NewTestDB(t)
	fn(db)
}
