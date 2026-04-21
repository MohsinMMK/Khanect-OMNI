package auth

import (
	"context"
	"database/sql"
	"fmt"

	"encore.dev/storage/sqldb"
)

var dbAuth = sqldb.NewDatabase("auth", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// profileStatusQueryer abstracts the database operation for testability.
type profileStatusQueryer interface {
	GetProfileStatus(ctx context.Context, userID string) (string, error)
}

// dbAuthQueryer wraps sqldb.Database to implement profileStatusQueryer.
type dbAuthQueryer struct {
	db *sqldb.Database
}

func (d *dbAuthQueryer) GetProfileStatus(ctx context.Context, userID string) (string, error) {
	var status sql.NullString
	err := d.db.QueryRow(ctx,
		"SELECT COALESCE(status, 'active') FROM profiles WHERE id = $1",
		userID,
	).Scan(&status)

	if err == sql.ErrNoRows {
		return "active", nil
	}
	if err != nil {
		return "", err
	}
	if status.Valid {
		return status.String, nil
	}
	return "active", nil
}

// defaultQueryer is the production queryer.
var defaultQueryer profileStatusQueryer = &dbAuthQueryer{db: dbAuth}

// getProfileStatus looks up a user's profile status in the auth database.
// Returns "active" if the profile does not exist or has no status (graceful fallback).
func getProfileStatus(ctx context.Context, userID string) (string, error) {
	if userID == "" {
		return "", fmt.Errorf("user ID required")
	}

	queryer := defaultQueryer
	if q, ok := ctx.Value(ctxKeyProfileQueryer).(profileStatusQueryer); ok && q != nil {
		queryer = q
	}

	status, err := queryer.GetProfileStatus(ctx, userID)
	if err != nil {
		return "", fmt.Errorf("failed to query profile status: %w", err)
	}
	return status, nil
}

// ctxKeyProfileQueryer is a context key for injecting a test queryer.
type ctxKeyProfileQueryerType struct{}

var ctxKeyProfileQueryer = ctxKeyProfileQueryerType{}
