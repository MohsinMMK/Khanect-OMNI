package jobs

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"math"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

type rowScanner interface {
	Scan(dest ...interface{}) error
}

type queryExecutor interface {
	Exec(ctx context.Context, query string, args ...interface{}) (sqldb.ExecResult, error)
	QueryRow(ctx context.Context, query string, args ...interface{}) rowScanner
}

type sqldbExecutor struct {
	db *sqldb.Database
}

func (e sqldbExecutor) Exec(ctx context.Context, query string, args ...interface{}) (sqldb.ExecResult, error) {
	return e.db.Exec(ctx, query, args...)
}

func (e sqldbExecutor) QueryRow(ctx context.Context, query string, args ...interface{}) rowScanner {
	return e.db.QueryRow(ctx, query, args...)
}

var timeNow = time.Now

// Repository handles job persistence.
type Repository struct {
	db queryExecutor
}

// NewRepository creates a new job repository.
func NewRepository(db *sqldb.Database) *Repository {
	return &Repository{db: sqldbExecutor{db: db}}
}

// Enqueue inserts a new job into the queue.
func (r *Repository) Enqueue(ctx context.Context, job *Job) error {
	payloadJSON := json.RawMessage(job.Payload)
	if job.Payload == nil {
		payloadJSON = json.RawMessage("{}")
	}

	query := `
		INSERT INTO jobs (
			id, tenant_id, queue, job_name, payload, status, priority,
			run_at, attempt, max_attempts, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
	`
	_, err := r.db.Exec(ctx, query,
		job.ID, job.TenantID, job.Queue, job.JobName, payloadJSON,
		job.Status, job.Priority, job.RunAt, job.Attempt, job.MaxAttempts,
		job.CreatedAt, job.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("failed to enqueue job: %w", err)
	}
	return nil
}

// Dequeue atomically claims the next available job using SKIP LOCKED.
func (r *Repository) Dequeue(ctx context.Context, queue string) (*Job, error) {
	query := `
		UPDATE jobs SET status = 'running', started_at = NOW(), attempt = attempt + 1, updated_at = NOW()
		WHERE id = (
			SELECT id FROM jobs
			WHERE queue = $1 AND status = 'pending' AND run_at <= NOW()
			ORDER BY priority ASC, run_at ASC
			LIMIT 1
			FOR UPDATE SKIP LOCKED
		)
		RETURNING id, tenant_id, queue, job_name, payload, status, priority,
			run_at, attempt, max_attempts, last_error, started_at, completed_at,
			created_at, updated_at
	`

	var job Job
	var payload json.RawMessage
	err := r.db.QueryRow(ctx, query, queue).Scan(
		&job.ID, &job.TenantID, &job.Queue, &job.JobName, &payload,
		&job.Status, &job.Priority, &job.RunAt, &job.Attempt, &job.MaxAttempts,
		&job.LastError, &job.StartedAt, &job.CompletedAt,
		&job.CreatedAt, &job.UpdatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil // No jobs available
		}
		return nil, fmt.Errorf("failed to dequeue job: %w", err)
	}
	job.Payload = []byte(payload)
	return &job, nil
}

// Complete marks a job as completed.
func (r *Repository) Complete(ctx context.Context, jobID uuid.UUID) error {
	query := `
		UPDATE jobs SET status = 'completed', completed_at = NOW(), updated_at = NOW()
		WHERE id = $1
	`
	_, err := r.db.Exec(ctx, query, jobID)
	if err != nil {
		return fmt.Errorf("failed to complete job: %w", err)
	}
	return nil
}

// Fail marks a job as failed. If attempts remain, resets to pending for retry.
func (r *Repository) Fail(ctx context.Context, job *Job, errMsg string) error {
	nextStatus := JobStatusFailed
	nextRunAt := job.RunAt
	if job.Attempt < job.MaxAttempts {
		nextStatus = JobStatusPending
		nextRunAt = timeNow().UTC().Add(time.Second * time.Duration(math.Pow(2, float64(job.Attempt))))
	}

	query := `
		UPDATE jobs SET
			status = $2,
			last_error = $3,
			run_at = $4,
			updated_at = NOW()
		WHERE id = $1
	`
	_, err := r.db.Exec(ctx, query, job.ID, nextStatus, errMsg, nextRunAt)
	if err != nil {
		return fmt.Errorf("failed to fail job: %w", err)
	}
	return nil
}

// GetByID retrieves a job by ID with tenant isolation.
func (r *Repository) GetByID(ctx context.Context, tenantID, jobID uuid.UUID) (*Job, error) {
	query := `
		SELECT id, tenant_id, queue, job_name, payload, status, priority,
			run_at, attempt, max_attempts, last_error, started_at, completed_at,
			created_at, updated_at
		FROM jobs
		WHERE id = $1 AND tenant_id = $2
	`
	var job Job
	var payload json.RawMessage
	err := r.db.QueryRow(ctx, query, jobID, tenantID).Scan(
		&job.ID, &job.TenantID, &job.Queue, &job.JobName, &payload,
		&job.Status, &job.Priority, &job.RunAt, &job.Attempt, &job.MaxAttempts,
		&job.LastError, &job.StartedAt, &job.CompletedAt,
		&job.CreatedAt, &job.UpdatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get job: %w", err)
	}
	job.Payload = []byte(payload)
	return &job, nil
}

// Cancel cancels a pending job.
func (r *Repository) Cancel(ctx context.Context, tenantID, jobID uuid.UUID) error {
	query := `
		UPDATE jobs SET status = 'cancelled', updated_at = NOW()
		WHERE id = $1 AND tenant_id = $2 AND status = 'pending'
	`
	result, err := r.db.Exec(ctx, query, jobID, tenantID)
	if err != nil {
		return fmt.Errorf("failed to cancel job: %w", err)
	}
	_ = result
	return nil
}
