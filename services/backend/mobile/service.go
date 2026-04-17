// Package mobile provides REST endpoints for mobile app mutations.
package mobile

import (
	"context"

	"encore.dev/storage/sqldb"

	"backend/auditlog"
)

type rowScanner interface {
	Scan(dest ...any) error
}

type rowIterator interface {
	Close()
	Next() bool
	Scan(dest ...any) error
	Err() error
}

type dbQueryExecutor interface {
	Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error)
	QueryRow(ctx context.Context, query string, args ...any) rowScanner
	Query(ctx context.Context, query string, args ...any) (rowIterator, error)
}

type sqldbExecutor struct {
	db *sqldb.Database
}

func (e sqldbExecutor) Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	return e.db.Exec(ctx, query, args...)
}

func (e sqldbExecutor) QueryRow(ctx context.Context, query string, args ...any) rowScanner {
	return e.db.QueryRow(ctx, query, args...)
}

func (e sqldbExecutor) Query(ctx context.Context, query string, args ...any) (rowIterator, error) {
	return e.db.Query(ctx, query, args...)
}

// Service provides mobile API operations.
//
//encore:service
type Service struct {
	db     dbQueryExecutor
	logger *auditlog.Logger
}

var dbMobile = sqldb.NewDatabase("mobile", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

func initService() (*Service, error) {
	return &Service{
		db:     sqldbExecutor{db: dbMobile},
		logger: auditlog.NewLogger(dbMobile),
	}, nil
}
