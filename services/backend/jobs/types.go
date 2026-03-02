package jobs

import (
	"time"

	"github.com/google/uuid"
)

// JobStatus represents the current state of a job.
type JobStatus string

const (
	JobStatusPending   JobStatus = "pending"
	JobStatusRunning   JobStatus = "running"
	JobStatusCompleted JobStatus = "completed"
	JobStatusFailed    JobStatus = "failed"
	JobStatusCancelled JobStatus = "cancelled"
)

// Job represents a queued job.
type Job struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	Queue       string     `json:"queue"`
	JobName     string     `json:"job_name"`
	Payload     []byte     `json:"payload"`
	Status      JobStatus  `json:"status"`
	Priority    int        `json:"priority"`
	RunAt       time.Time  `json:"run_at"`
	Attempt     int        `json:"attempt"`
	MaxAttempts int        `json:"max_attempts"`
	LastError   *string    `json:"last_error,omitempty"`
	StartedAt   *time.Time `json:"started_at,omitempty"`
	CompletedAt *time.Time `json:"completed_at,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

// EnqueueRequest is the request to enqueue a new job.
type EnqueueRequest struct {
	Queue       string     `json:"queue"`
	JobName     string     `json:"job_name"`
	Payload     []byte     `json:"payload"`
	Priority    *int       `json:"priority,omitempty"`
	RunAt       *time.Time `json:"run_at,omitempty"`
	MaxAttempts *int       `json:"max_attempts,omitempty"`
}

// EnqueueResponse is returned after enqueueing a job.
type EnqueueResponse struct {
	JobID  uuid.UUID `json:"job_id"`
	Status JobStatus `json:"status"`
}

// GetJobResponse wraps a job for API responses.
type GetJobResponse struct {
	Job *Job `json:"job"`
}

// CancelJobResponse is returned after cancelling a job.
type CancelJobResponse struct {
	JobID  uuid.UUID `json:"job_id"`
	Status JobStatus `json:"status"`
}
