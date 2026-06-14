package jobs

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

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

type fakeQueryExecutor struct {
	execQuery string
	execArgs  []any
	execErr   error
	query     string
	queryArgs []any
	row       rowScanner
}

func (e *fakeQueryExecutor) Exec(_ context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	e.execQuery = query
	e.execArgs = args
	if e.execErr != nil {
		return nil, e.execErr
	}
	return fakeExecResult{rowsAffected: 1}, nil
}

func (e *fakeQueryExecutor) QueryRow(_ context.Context, query string, args ...any) rowScanner {
	e.query = query
	e.queryArgs = args
	if e.row != nil {
		return e.row
	}
	return fakeRow{scanFn: func(dest ...any) error {
		return sql.ErrNoRows
	}}
}

func TestRepositoryEnqueueNormalizesNilPayload(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	repo := &Repository{db: fakeDB}
	job := makeTestJob()
	job.Payload = nil

	if err := repo.Enqueue(context.Background(), job); err != nil {
		t.Fatalf("Enqueue() error = %v", err)
	}

	if len(fakeDB.execArgs) != 12 {
		t.Fatalf("Exec args = %d, want 12", len(fakeDB.execArgs))
	}
	assertQueryContains(t, fakeDB.execQuery, "set_config('app.current_tenant'")
	assertQueryContains(t, fakeDB.execQuery, "FROM tenant_ctx")
	payloadArg, ok := fakeDB.execArgs[4].(json.RawMessage)
	if !ok {
		t.Fatalf("payload arg type = %T, want json.RawMessage", fakeDB.execArgs[4])
	}
	if string(payloadArg) != "{}" {
		t.Fatalf("payload arg = %q, want {}", string(payloadArg))
	}
}

func TestRepositoryDequeueReturnsClaimedJob(t *testing.T) {
	now := time.Date(2026, 3, 6, 12, 0, 0, 0, time.UTC)
	startedAt := now.Add(5 * time.Second)
	jobID := uuid.MustParse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")
	tenantID := uuid.MustParse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb")
	payload := json.RawMessage(`{"kind":"reminder"}`)
	fakeDB := &fakeQueryExecutor{
		row: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = jobID
			*(dest[1].(*uuid.UUID)) = tenantID
			*(dest[2].(*string)) = "default"
			*(dest[3].(*string)) = "send-reminder"
			*(dest[4].(*json.RawMessage)) = payload
			*(dest[5].(*JobStatus)) = JobStatusRunning
			*(dest[6].(*int)) = 1
			*(dest[7].(*time.Time)) = now
			*(dest[8].(*int)) = 2
			*(dest[9].(*int)) = 3
			*(dest[10].(**string)) = nil
			*(dest[11].(**time.Time)) = &startedAt
			*(dest[12].(**time.Time)) = nil
			*(dest[13].(*time.Time)) = now.Add(-time.Minute)
			*(dest[14].(*time.Time)) = now
			return nil
		}},
	}
	repo := &Repository{db: fakeDB}

	job, err := repo.Dequeue(context.Background(), "default")
	if err != nil {
		t.Fatalf("Dequeue() error = %v", err)
	}
	if job == nil {
		t.Fatal("expected claimed job")
	}
	if got, want := fakeDB.queryArgs[0], "default"; got != want {
		t.Fatalf("queue arg = %v, want %v", got, want)
	}
	assertQueryContains(t, fakeDB.query, "set_config('app.jobs_worker', 'true'")
	assertQueryContains(t, fakeDB.query, "worker_ctx")
	if job.ID != jobID {
		t.Fatalf("job.ID = %v, want %v", job.ID, jobID)
	}
	if string(job.Payload) != string(payload) {
		t.Fatalf("job.Payload = %s, want %s", string(job.Payload), string(payload))
	}
	if job.Status != JobStatusRunning {
		t.Fatalf("job.Status = %q, want %q", job.Status, JobStatusRunning)
	}
	if job.Attempt != 2 {
		t.Fatalf("job.Attempt = %d, want 2", job.Attempt)
	}
}

func TestRepositoryDequeueReturnsNilForWrappedNoRows(t *testing.T) {
	fakeDB := &fakeQueryExecutor{
		row: fakeRow{scanFn: func(dest ...any) error {
			return fmt.Errorf("not_found: %w", sql.ErrNoRows)
		}},
	}
	repo := &Repository{db: fakeDB}

	job, err := repo.Dequeue(context.Background(), "default")
	if err != nil {
		t.Fatalf("Dequeue() error = %v, want nil", err)
	}
	if job != nil {
		t.Fatalf("Dequeue() job = %#v, want nil", job)
	}
}

func TestRepositoryFailTransitions(t *testing.T) {
	originalTimeNow := timeNow
	defer func() { timeNow = originalTimeNow }()

	fixedNow := time.Date(2026, 3, 6, 12, 0, 0, 0, time.UTC)
	timeNow = func() time.Time { return fixedNow }

	cases := []struct {
		name       string
		job        *Job
		wantStatus JobStatus
		wantRunAt  time.Time
	}{
		{
			name: "schedules retry while attempts remain",
			job: &Job{
				ID:          uuid.MustParse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
				RunAt:       fixedNow.Add(-time.Minute),
				Attempt:     1,
				MaxAttempts: 3,
			},
			wantStatus: JobStatusPending,
			wantRunAt:  fixedNow.Add(2 * time.Second),
		},
		{
			name: "marks failed when attempts are exhausted",
			job: &Job{
				ID:          uuid.MustParse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
				RunAt:       fixedNow.Add(-time.Minute),
				Attempt:     3,
				MaxAttempts: 3,
			},
			wantStatus: JobStatusFailed,
			wantRunAt:  fixedNow.Add(-time.Minute),
		},
	}

	for _, testCase := range cases {
		t.Run(testCase.name, func(t *testing.T) {
			fakeDB := &fakeQueryExecutor{}
			repo := &Repository{db: fakeDB}

			if err := repo.Fail(context.Background(), testCase.job, "boom"); err != nil {
				t.Fatalf("Fail() error = %v", err)
			}

			assertQueryContains(t, fakeDB.execQuery, "set_config('app.jobs_worker', 'true'")
			assertQueryContains(t, fakeDB.execQuery, "worker_ctx")
			if len(fakeDB.execArgs) != 4 {
				t.Fatalf("Exec args = %d, want 4", len(fakeDB.execArgs))
			}
			if got := fakeDB.execArgs[1]; got != testCase.wantStatus {
				t.Fatalf("status arg = %v, want %v", got, testCase.wantStatus)
			}
			runAtArg, ok := fakeDB.execArgs[3].(time.Time)
			if !ok {
				t.Fatalf("run_at arg type = %T, want time.Time", fakeDB.execArgs[3])
			}
			if !runAtArg.Equal(testCase.wantRunAt) {
				t.Fatalf("run_at arg = %v, want %v", runAtArg, testCase.wantRunAt)
			}
		})
	}
}

func TestRepositoryCompleteSetsWorkerContext(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	repo := &Repository{db: fakeDB}
	jobID := uuid.MustParse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")

	if err := repo.Complete(context.Background(), jobID); err != nil {
		t.Fatalf("Complete() error = %v", err)
	}

	assertQueryContains(t, fakeDB.execQuery, "set_config('app.jobs_worker', 'true'")
	assertQueryContains(t, fakeDB.execQuery, "worker_ctx")
	if len(fakeDB.execArgs) != 1 {
		t.Fatalf("Exec args = %d, want 1", len(fakeDB.execArgs))
	}
	if got := fakeDB.execArgs[0]; got != jobID {
		t.Fatalf("job id arg = %v, want %v", got, jobID)
	}
}

func TestRepositoryTenantReadAndCancelSetTenantContext(t *testing.T) {
	tenantID := uuid.MustParse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb")
	jobID := uuid.MustParse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")

	t.Run("get by id", func(t *testing.T) {
		fakeDB := &fakeQueryExecutor{}
		repo := &Repository{db: fakeDB}

		if _, err := repo.GetByID(context.Background(), tenantID, jobID); err != nil {
			t.Fatalf("GetByID() error = %v", err)
		}

		assertQueryContains(t, fakeDB.query, "set_config('app.current_tenant'")
		assertQueryContains(t, fakeDB.query, "tenant_ctx")
	})

	t.Run("cancel", func(t *testing.T) {
		fakeDB := &fakeQueryExecutor{}
		repo := &Repository{db: fakeDB}

		if err := repo.Cancel(context.Background(), tenantID, jobID); err != nil {
			t.Fatalf("Cancel() error = %v", err)
		}

		assertQueryContains(t, fakeDB.execQuery, "set_config('app.current_tenant'")
		assertQueryContains(t, fakeDB.execQuery, "tenant_ctx")
	})
}

func TestRepositoryWrapsDatabaseErrors(t *testing.T) {
	expectedErr := errors.New("db exploded")
	repo := &Repository{
		db: &fakeQueryExecutor{execErr: expectedErr},
	}

	err := repo.Enqueue(context.Background(), makeTestJob())
	if err == nil {
		t.Fatal("expected wrapped enqueue error")
	}
	if !errors.Is(err, expectedErr) {
		t.Fatalf("Enqueue() error = %v, want wrapped %v", err, expectedErr)
	}
}

func assertQueryContains(t *testing.T, query, fragment string) {
	t.Helper()
	if !strings.Contains(query, fragment) {
		t.Fatalf("query does not contain %q:\n%s", fragment, query)
	}
}

func makeTestJob() *Job {
	now := time.Date(2026, 3, 6, 12, 0, 0, 0, time.UTC)
	return &Job{
		ID:          uuid.MustParse("11111111-1111-1111-1111-111111111111"),
		TenantID:    uuid.MustParse("22222222-2222-2222-2222-222222222222"),
		Queue:       "default",
		JobName:     "send-reminder",
		Payload:     []byte(`{"ok":true}`),
		Status:      JobStatusPending,
		Priority:    1,
		RunAt:       now,
		Attempt:     0,
		MaxAttempts: 3,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
}
