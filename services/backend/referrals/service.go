package referrals

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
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

type txInterface interface {
	Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error)
	QueryRow(ctx context.Context, query string, args ...any) rowScanner
	Rollback()
	Commit() error
}

type dbQueryExecutor interface {
	Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error)
	QueryRow(ctx context.Context, query string, args ...any) rowScanner
	Query(ctx context.Context, query string, args ...any) (rowIterator, error)
	Begin(ctx context.Context) (txInterface, error)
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

type sqldbTxWrapper struct {
	tx *sqldb.Tx
}

func (w sqldbTxWrapper) Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	return w.tx.Exec(ctx, query, args...)
}

func (w sqldbTxWrapper) QueryRow(ctx context.Context, query string, args ...any) rowScanner {
	return w.tx.QueryRow(ctx, query, args...)
}

func (w sqldbTxWrapper) Rollback() {
	w.tx.Rollback()
}

func (w sqldbTxWrapper) Commit() error {
	return w.tx.Commit()
}

func (e sqldbExecutor) Begin(ctx context.Context) (txInterface, error) {
	tx, err := e.db.Begin(ctx)
	if err != nil {
		return nil, err
	}
	return sqldbTxWrapper{tx: tx}, nil
}

// Service provides referral operations.
//
//encore:service
type Service struct {
	db     dbQueryExecutor
	logger *auditlog.Logger
}

var dbReferrals = sqldb.NewDatabase("referrals", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

func initService() (*Service, error) {
	return &Service{
		db:     sqldbExecutor{db: dbReferrals},
		logger: auditlog.NewLogger(dbReferrals),
	}, nil
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.UserID != "" {
		uid, _ := uuid.Parse(uc.UserID)
		return uid
	}
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func getRole(ctx context.Context) rbac.Role {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.Role != "" {
		return rbac.ParseRole(uc.Role)
	}
	if claims := bauth.GetClaims(ctx); claims != nil && claims.Role != "" {
		return rbac.ParseRole(claims.Role)
	}
	return rbac.RoleUnknown
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal any) {
	if s.logger == nil {
		return
	}
	if oldVal == nil && newVal != nil {
		s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
	} else if oldVal != nil && newVal == nil {
		s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
	} else {
		s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
	}
}

// scanReferral scans a referral from a database row.
func scanReferral(scanner rowScanner) (*Referral, error) {
	var r Referral
	var referringProviderID, receivingProviderID, scheduledAppointmentID sql.Null[string]
	var clinicalNotes, rejectionReason sql.Null[string]
	var medicalSummary sql.Null[string]

	err := scanner.Scan(
		&r.ID,
		&r.PatientID,
		&r.FromHospitalID,
		&r.ToHospitalID,
		&referringProviderID,
		&receivingProviderID,
		&r.Reason,
		&r.Priority,
		&clinicalNotes,
		&medicalSummary,
		&r.Status,
		&rejectionReason,
		&scheduledAppointmentID,
		&r.CreatedAt,
		&r.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}

	if referringProviderID.Valid {
		id, _ := uuid.Parse(referringProviderID.V)
		r.ReferringProviderID = &id
	}
	if receivingProviderID.Valid {
		id, _ := uuid.Parse(receivingProviderID.V)
		r.ReceivingProviderID = &id
	}
	if clinicalNotes.Valid {
		r.ClinicalNotes = &clinicalNotes.V
	}
	if rejectionReason.Valid {
		r.RejectionReason = &rejectionReason.V
	}
	if scheduledAppointmentID.Valid {
		id, _ := uuid.Parse(scheduledAppointmentID.V)
		r.ScheduledAppointmentID = &id
	}

	return &r, nil
}

// fakeQueryExecutor is used in tests for mocking database calls.
type fakeExecResult struct {
	rowsAffected int64
}

func (r fakeExecResult) RowsAffected() int64 {
	return r.rowsAffected
}

type fakeRow struct {
	scanFn func(dest ...any) error
}

func (r fakeRow) Scan(dest ...any) error {
	if r.scanFn != nil {
		return r.scanFn(dest...)
	}
	return nil
}

type fakeRows struct {
	data   []map[int]any
	idx    int
	closed bool
}

func (r *fakeRows) Close() {
	r.closed = true
}

func (r *fakeRows) Next() bool {
	r.idx++
	return r.idx <= len(r.data)
}

func (r *fakeRows) Scan(dest ...any) error {
	if r.idx <= 0 || r.idx > len(r.data) {
		return errors.New("no current row")
	}
	row := r.data[r.idx-1]
	for i, d := range dest {
		if val, ok := row[i]; ok {
			switch ptr := d.(type) {
			case *uuid.UUID:
				*ptr = val.(uuid.UUID)
			case *time.Time:
				*ptr = val.(time.Time)
			case *string:
				*ptr = val.(string)
			case **string:
				*ptr = val.(*string)
			case **uuid.UUID:
				*ptr = val.(*uuid.UUID)
			case *int:
				*ptr = val.(int)
			case *ReferralStatus:
				*ptr = val.(ReferralStatus)
			case *ReferralPriority:
				*ptr = val.(ReferralPriority)
			case *sql.Null[string]:
				*ptr = val.(sql.Null[string])
			case *sql.Null[time.Time]:
				*ptr = val.(sql.Null[time.Time])
			}
		}
	}
	return nil
}

func (r *fakeRows) Err() error {
	return nil
}

type fakeTx struct {
	parent  *fakeQueryExecutor
	execErr error
}

func (t *fakeTx) Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	if t.parent != nil {
		t.parent.execQuery = query
		t.parent.execArgs = args
	}
	if t.execErr != nil {
		return nil, t.execErr
	}
	return fakeExecResult{rowsAffected: 1}, nil
}

func (t *fakeTx) QueryRow(ctx context.Context, query string, args ...any) rowScanner {
	return fakeRow{}
}

func (t *fakeTx) Rollback() {}

func (t *fakeTx) Commit() error {
	return nil
}

type fakeQueryExecutor struct {
	execQuery      string
	execArgs       []any
	execErr        error
	execResult     sqldb.ExecResult
	query          string
	queryArgs      []any
	queryErr       error
	rows           rowIterator
	queryRowQuery  string
	queryRowArgs   []any
	queryRowResult rowScanner
	queryRowErr    error
	beginErr       error
	txExecErr      error
}

func (e *fakeQueryExecutor) Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	e.execQuery = query
	e.execArgs = args
	if e.execErr != nil {
		return nil, e.execErr
	}
	if e.execResult != nil {
		return e.execResult, nil
	}
	return fakeExecResult{rowsAffected: 1}, nil
}

func (e *fakeQueryExecutor) QueryRow(ctx context.Context, query string, args ...any) rowScanner {
	e.queryRowQuery = query
	e.queryRowArgs = args
	if e.queryRowErr != nil {
		return fakeRow{scanFn: func(dest ...any) error {
			return e.queryRowErr
		}}
	}
	if e.queryRowResult != nil {
		return e.queryRowResult
	}
	return fakeRow{scanFn: func(dest ...any) error {
		return sql.ErrNoRows
	}}
}

func (e *fakeQueryExecutor) Query(ctx context.Context, query string, args ...any) (rowIterator, error) {
	e.query = query
	e.queryArgs = args
	if e.queryErr != nil {
		return nil, e.queryErr
	}
	if e.rows != nil {
		return e.rows, nil
	}
	return &fakeRows{}, nil
}

func (e *fakeQueryExecutor) Begin(ctx context.Context) (txInterface, error) {
	if e.beginErr != nil {
		return nil, e.beginErr
	}
	return &fakeTx{parent: e, execErr: e.txExecErr}, nil
}
