package compliance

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
	query         string
	queryArgs     []any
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

func (db *recordingDB) Query(_ context.Context, query string, args ...any) (rowIterator, error) {
	db.query = query
	db.queryArgs = args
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

func TestGetPatientConsentsScopesPatientByTenant(t *testing.T) {
	tenantID := uuid.New()
	patientID := uuid.New()
	useTenant(t, tenantID)
	db := &recordingDB{}

	_, err := (&Service{db: db}).GetPatientConsents(context.Background(), patientID.String())
	if err != nil {
		t.Fatalf("GetPatientConsents() error = %v", err)
	}
	if query := compactSQL(db.query); !strings.Contains(query, "WHERE tenant_id = $1 AND patient_id = $2") {
		t.Fatalf("consent lookup is not tenant scoped: %s", query)
	}
	if len(db.queryArgs) != 2 || db.queryArgs[0] != tenantID || db.queryArgs[1] != patientID {
		t.Fatalf("consent lookup args = %v", db.queryArgs)
	}
}

func TestUpdateAnonymizationJobScopesWriteAndReadByTenant(t *testing.T) {
	tenantID := uuid.New()
	jobID := uuid.New()
	patientID := uuid.New()
	createdAt := time.Now()
	useTenant(t, tenantID)
	db := &recordingDB{queryRow: testRow{scan: func(dest ...any) error {
		*(dest[0].(*uuid.UUID)) = jobID
		*(dest[1].(*uuid.UUID)) = tenantID
		*(dest[2].(*[]uuid.UUID)) = []uuid.UUID{patientID}
		*(dest[3].(*string)) = "research"
		*(dest[4].(*string)) = "completed"
		*(dest[5].(*sql.NullInt32)) = sql.NullInt32{}
		*(dest[6].(*sql.NullString)) = sql.NullString{}
		*(dest[7].(*sql.NullString)) = sql.NullString{}
		*(dest[8].(*time.Time)) = createdAt
		*(dest[9].(*sql.NullTime)) = sql.NullTime{}
		return nil
	}}}

	_, err := (&Service{db: db}).UpdateAnonymizationJob(context.Background(), jobID.String(), &UpdateAnonymizationJobRequest{Status: "completed"})
	if err != nil {
		t.Fatalf("UpdateAnonymizationJob() error = %v", err)
	}
	if query := compactSQL(db.execQuery); !strings.Contains(query, "WHERE id = $2 AND tenant_id = $3") {
		t.Fatalf("anonymization update is not tenant scoped: %s", query)
	}
	if len(db.execArgs) != 3 || db.execArgs[2] != tenantID {
		t.Fatalf("anonymization update args = %v", db.execArgs)
	}
	if query := compactSQL(db.queryRowQuery); !strings.Contains(query, "WHERE id = $1 AND tenant_id = $2") {
		t.Fatalf("anonymization reload is not tenant scoped: %s", query)
	}
	if len(db.queryRowArgs) != 2 || db.queryRowArgs[1] != tenantID {
		t.Fatalf("anonymization reload args = %v", db.queryRowArgs)
	}
}

func TestUpdateConsentScopesWriteAndReadByTenant(t *testing.T) {
	tenantID := uuid.New()
	consentID := uuid.New()
	patientID := uuid.New()
	useTenant(t, tenantID)
	db := &recordingDB{queryRow: testRow{scan: func(dest ...any) error {
		*(dest[0].(*uuid.UUID)) = consentID
		*(dest[1].(*uuid.UUID)) = patientID
		*(dest[2].(*string)) = "care"
		*(dest[3].(*sql.NullString)) = sql.NullString{String: "granted", Valid: true}
		*(dest[4].(*time.Time)) = time.Now()
		*(dest[5].(*sql.NullString)) = sql.NullString{String: "1.0", Valid: true}
		return nil
	}}}

	_, err := (&Service{db: db}).UpdateConsent(context.Background(), consentID.String(), &UpdateConsentRequest{Status: "granted"})
	if err != nil {
		t.Fatalf("UpdateConsent() error = %v", err)
	}
	if query := compactSQL(db.execQuery); !strings.Contains(query, "WHERE id = $2 AND tenant_id = $3") {
		t.Fatalf("consent update is not tenant scoped: %s", query)
	}
	if len(db.execArgs) != 3 || db.execArgs[2] != tenantID {
		t.Fatalf("consent update args = %v", db.execArgs)
	}
	if query := compactSQL(db.queryRowQuery); !strings.Contains(query, "WHERE id = $1 AND tenant_id = $2") {
		t.Fatalf("consent reload is not tenant scoped: %s", query)
	}
	if len(db.queryRowArgs) != 2 || db.queryRowArgs[1] != tenantID {
		t.Fatalf("consent reload args = %v", db.queryRowArgs)
	}
}
