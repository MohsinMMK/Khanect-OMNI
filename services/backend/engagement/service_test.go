package engagement

import (
	"context"
	"database/sql"
	"strings"
	"testing"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

type testExecResult struct{}

func (testExecResult) RowsAffected() int64 { return 1 }

type testRow struct {
	scan func(dest ...any) error
}

func (r testRow) Scan(dest ...any) error { return r.scan(dest...) }

type emptyRows struct{}

func (*emptyRows) Close()                 {}
func (*emptyRows) Next() bool             { return false }
func (*emptyRows) Scan(dest ...any) error { return nil }
func (*emptyRows) Err() error             { return nil }

type recordingDB struct {
	execQuery     string
	execArgs      []any
	queryRowQuery string
	queryRowArgs  []any
	queryRow      rowScanner
}

func (db *recordingDB) Exec(_ context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	db.execQuery = query
	db.execArgs = args
	return testExecResult{}, nil
}

func (db *recordingDB) QueryRow(_ context.Context, query string, args ...any) rowScanner {
	db.queryRowQuery = query
	db.queryRowArgs = args
	return db.queryRow
}

func (*recordingDB) Query(context.Context, string, ...any) (rowIterator, error) {
	return &emptyRows{}, nil
}

func useTenant(t *testing.T, tenantID uuid.UUID) {
	t.Helper()
	original := requireTenantFromAuthData
	requireTenantFromAuthData = func(context.Context) (uuid.UUID, error) { return tenantID, nil }
	t.Cleanup(func() { requireTenantFromAuthData = original })
}

func compactSQL(query string) string {
	return strings.Join(strings.Fields(query), " ")
}

func TestUpdateReminderScopesWriteAndReadByTenant(t *testing.T) {
	tenantID := uuid.New()
	reminderID := uuid.New()
	patientID := uuid.New()
	useTenant(t, tenantID)
	db := &recordingDB{queryRow: testRow{scan: func(dest ...any) error {
		*(dest[0].(*uuid.UUID)) = reminderID
		*(dest[1].(*uuid.UUID)) = tenantID
		*(dest[2].(*uuid.UUID)) = patientID
		*(dest[3].(*sql.NullString)) = sql.NullString{}
		*(dest[4].(*string)) = "appointment"
		*(dest[5].(*string)) = "sent"
		*(dest[6].(*time.Time)) = time.Now()
		*(dest[7].(*sql.NullTime)) = sql.NullTime{}
		*(dest[8].(*string)) = "Reminder"
		*(dest[9].(*time.Time)) = time.Now()
		return nil
	}}}

	_, err := (&Service{db: db}).UpdateReminder(context.Background(), reminderID.String(), &UpdateReminderRequest{Status: "sent"})
	if err != nil {
		t.Fatalf("UpdateReminder() error = %v", err)
	}
	if query := compactSQL(db.execQuery); !strings.Contains(query, "WHERE id = $2 AND tenant_id = $3") {
		t.Fatalf("reminder update is not tenant scoped: %s", query)
	}
	if len(db.execArgs) != 3 || db.execArgs[2] != tenantID {
		t.Fatalf("reminder update args = %v", db.execArgs)
	}
	if query := compactSQL(db.queryRowQuery); !strings.Contains(query, "WHERE id = $1 AND tenant_id = $2") {
		t.Fatalf("reminder reload is not tenant scoped: %s", query)
	}
	if len(db.queryRowArgs) != 2 || db.queryRowArgs[1] != tenantID {
		t.Fatalf("reminder reload args = %v", db.queryRowArgs)
	}
}

func TestDeleteReminderScopesDeleteByTenant(t *testing.T) {
	tenantID := uuid.New()
	reminderID := uuid.New()
	useTenant(t, tenantID)
	db := &recordingDB{}

	if err := (&Service{db: db}).DeleteReminder(context.Background(), reminderID.String()); err != nil {
		t.Fatalf("DeleteReminder() error = %v", err)
	}
	if query := compactSQL(db.execQuery); !strings.Contains(query, "WHERE id = $1 AND tenant_id = $2") {
		t.Fatalf("reminder delete is not tenant scoped: %s", query)
	}
	if len(db.execArgs) != 2 || db.execArgs[0] != reminderID || db.execArgs[1] != tenantID {
		t.Fatalf("reminder delete args = %v", db.execArgs)
	}
}
