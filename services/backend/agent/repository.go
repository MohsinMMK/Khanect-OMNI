package agent

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

type Repository struct {
	db *sqldb.Database
}

type BookingConfirmationMutator func(*BookingConfirmation) (nextStatus BookingConfirmationStatus, persistStatus bool, err error)

type AgentStore interface {
	CreateJob(ctx context.Context, job *AgentJob) error
	ListJobs(ctx context.Context, tenantID uuid.UUID, limit int) ([]AgentJob, error)
	GetJob(ctx context.Context, tenantID, jobID uuid.UUID) (*AgentJob, error)
	AppendStep(ctx context.Context, step *AgentJobStep) error
	GetSteps(ctx context.Context, tenantID, jobID uuid.UUID) ([]AgentJobStep, error)
	CreateBookingConfirmation(ctx context.Context, confirmation *BookingConfirmation) error
	GetBookingConfirmationByToken(ctx context.Context, tenantID uuid.UUID, token string) (*BookingConfirmation, error)
	ResolveBookingConfirmation(ctx context.Context, tenantID uuid.UUID, token string, mutate BookingConfirmationMutator) (*BookingConfirmation, error)

	// Voice session methods
	CreateVoiceSession(ctx context.Context, session *VoiceSession) error
	GetVoiceSessionBySessionID(ctx context.Context, sessionID uuid.UUID) (*VoiceSession, error)
	UpdateVoiceSession(ctx context.Context, sessionID uuid.UUID, updates map[string]any) error
	ExpireVoiceSessions(ctx context.Context, now time.Time) (int, error)
	ListActiveVoiceSessions(ctx context.Context, tenantID uuid.UUID, limit int) ([]VoiceSession, error)
}

func NewRepository(db *sqldb.Database) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateJob(ctx context.Context, job *AgentJob) error {
	contextJSON := json.RawMessage("{}")
	if len(job.Context) > 0 {
		contextJSON = job.Context
	}
	currentPlanJSON := json.RawMessage("{}")
	if len(job.CurrentPlan) > 0 {
		currentPlanJSON = job.CurrentPlan
	}
	artifactsJSON := json.RawMessage("{}")
	if len(job.Artifacts) > 0 {
		artifactsJSON = job.Artifacts
	}

	query := `
		INSERT INTO agent_jobs (
			id, tenant_id, user_id, status, goal, agent_name, context, current_plan, artifacts,
			max_steps, step_count, max_cost_cents, spent_cost_cents, confirmation_mode,
			last_error, created_at, updated_at, started_at, completed_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9,
			$10, $11, $12, $13, $14,
			$15, $16, $17, $18, $19
		)
	`

	_, err := r.db.Exec(ctx, query,
		job.ID, job.TenantID, job.UserID, job.Status, job.Goal, job.AgentName, contextJSON, currentPlanJSON, artifactsJSON,
		job.MaxSteps, job.StepCount, job.MaxCostCents, job.SpentCostCents, job.ConfirmationMode,
		job.LastError, job.CreatedAt, job.UpdatedAt, job.StartedAt, job.CompletedAt,
	)
	if err != nil {
		return fmt.Errorf("create agent job: %w", err)
	}
	return nil
}

func (r *Repository) ListJobs(ctx context.Context, tenantID uuid.UUID, limit int) ([]AgentJob, error) {
	if limit <= 0 || limit > 100 {
		limit = 25
	}

	query := `
		SELECT id, tenant_id, user_id, status, goal, agent_name, context, current_plan, artifacts,
			max_steps, step_count, max_cost_cents, spent_cost_cents, confirmation_mode,
			last_error, created_at, updated_at, started_at, completed_at
		FROM agent_jobs
		WHERE tenant_id = $1
		ORDER BY created_at DESC
		LIMIT $2
	`
	rows, err := r.db.Query(ctx, query, tenantID, limit)
	if err != nil {
		return nil, fmt.Errorf("list agent jobs: %w", err)
	}
	defer rows.Close()

	var jobs []AgentJob
	for rows.Next() {
		var job AgentJob
		if err := rows.Scan(
			&job.ID, &job.TenantID, &job.UserID, &job.Status, &job.Goal, &job.AgentName, &job.Context, &job.CurrentPlan, &job.Artifacts,
			&job.MaxSteps, &job.StepCount, &job.MaxCostCents, &job.SpentCostCents, &job.ConfirmationMode,
			&job.LastError, &job.CreatedAt, &job.UpdatedAt, &job.StartedAt, &job.CompletedAt,
		); err != nil {
			return nil, fmt.Errorf("scan agent job: %w", err)
		}
		jobs = append(jobs, job)
	}
	return jobs, nil
}

func (r *Repository) GetJob(ctx context.Context, tenantID, jobID uuid.UUID) (*AgentJob, error) {
	query := `
		SELECT id, tenant_id, user_id, status, goal, agent_name, context, current_plan, artifacts,
			max_steps, step_count, max_cost_cents, spent_cost_cents, confirmation_mode,
			last_error, created_at, updated_at, started_at, completed_at
		FROM agent_jobs
		WHERE tenant_id = $1 AND id = $2
	`

	var job AgentJob
	err := r.db.QueryRow(ctx, query, tenantID, jobID).Scan(
		&job.ID, &job.TenantID, &job.UserID, &job.Status, &job.Goal, &job.AgentName, &job.Context, &job.CurrentPlan, &job.Artifacts,
		&job.MaxSteps, &job.StepCount, &job.MaxCostCents, &job.SpentCostCents, &job.ConfirmationMode,
		&job.LastError, &job.CreatedAt, &job.UpdatedAt, &job.StartedAt, &job.CompletedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("get agent job: %w", err)
	}
	return &job, nil
}

func (r *Repository) AppendStep(ctx context.Context, step *AgentJobStep) error {
	inputJSON := json.RawMessage("{}")
	if len(step.Input) > 0 {
		inputJSON = step.Input
	}
	outputJSON := json.RawMessage("{}")
	if len(step.Output) > 0 {
		outputJSON = step.Output
	}

	query := `
		INSERT INTO agent_job_steps (
			id, job_id, tenant_id, step_index, phase, title, summary, input, output,
			tokens_used, cost_cents, duration_ms, created_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9,
			$10, $11, $12, $13
		)
	`
	_, err := r.db.Exec(ctx, query,
		step.ID, step.JobID, step.TenantID, step.StepIndex, step.Phase, step.Title, step.Summary, inputJSON, outputJSON,
		step.TokensUsed, step.CostCents, step.DurationMS, step.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("append agent step: %w", err)
	}

	_, err = r.db.Exec(ctx, `
		UPDATE agent_jobs
		SET step_count = GREATEST(step_count, $2), updated_at = $3
		WHERE id = $1
	`, step.JobID, step.StepIndex+1, time.Now().UTC())
	if err != nil {
		return fmt.Errorf("update agent job step count: %w", err)
	}
	return nil
}

func (r *Repository) GetSteps(ctx context.Context, tenantID, jobID uuid.UUID) ([]AgentJobStep, error) {
	query := `
		SELECT id, job_id, tenant_id, step_index, phase, title, summary, input, output,
			tokens_used, cost_cents, duration_ms, created_at
		FROM agent_job_steps
		WHERE tenant_id = $1 AND job_id = $2
		ORDER BY step_index ASC, created_at ASC
	`
	rows, err := r.db.Query(ctx, query, tenantID, jobID)
	if err != nil {
		return nil, fmt.Errorf("get agent steps: %w", err)
	}
	defer rows.Close()

	var steps []AgentJobStep
	for rows.Next() {
		var step AgentJobStep
		if err := rows.Scan(
			&step.ID, &step.JobID, &step.TenantID, &step.StepIndex, &step.Phase, &step.Title, &step.Summary, &step.Input, &step.Output,
			&step.TokensUsed, &step.CostCents, &step.DurationMS, &step.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan agent step: %w", err)
		}
		steps = append(steps, step)
	}
	return steps, nil
}

func (r *Repository) CreateBookingConfirmation(ctx context.Context, confirmation *BookingConfirmation) error {
	payloadJSON := json.RawMessage("{}")
	if len(confirmation.Payload) > 0 {
		payloadJSON = confirmation.Payload
	}

	query := `
		INSERT INTO agent_booking_confirmations (
			id, token, tenant_id, user_id, action, appointment_id, payload, status,
			expires_at, resolved_at, created_at, updated_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8,
			$9, $10, $11, $12
		)
	`

	_, err := r.db.Exec(ctx, query,
		confirmation.ID, confirmation.Token, confirmation.TenantID, confirmation.UserID, confirmation.Action,
		confirmation.AppointmentID, payloadJSON, confirmation.Status,
		confirmation.ExpiresAt, confirmation.ResolvedAt, confirmation.CreatedAt, confirmation.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("create booking confirmation: %w", err)
	}
	return nil
}

func (r *Repository) GetBookingConfirmationByToken(ctx context.Context, tenantID uuid.UUID, token string) (*BookingConfirmation, error) {
	query := `
		SELECT id, token, tenant_id, user_id, action, appointment_id, payload, status,
			expires_at, resolved_at, created_at, updated_at
		FROM agent_booking_confirmations
		WHERE tenant_id = $1 AND token = $2
	`

	confirmation, err := scanBookingConfirmation(r.db.QueryRow(ctx, query, tenantID, token))
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("get booking confirmation: %w", err)
	}
	return confirmation, nil
}

func (r *Repository) ResolveBookingConfirmation(ctx context.Context, tenantID uuid.UUID, token string, mutate BookingConfirmationMutator) (*BookingConfirmation, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("begin booking confirmation transaction: %w", err)
	}
	defer tx.Rollback()

	query := `
		SELECT id, token, tenant_id, user_id, action, appointment_id, payload, status,
			expires_at, resolved_at, created_at, updated_at
		FROM agent_booking_confirmations
		WHERE tenant_id = $1 AND token = $2
		FOR UPDATE
	`

	confirmation, err := scanBookingConfirmation(tx.QueryRow(ctx, query, tenantID, token))
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("lock booking confirmation: %w", err)
	}

	nextStatus, persistStatus, mutateErr := mutate(confirmation)
	if persistStatus {
		now := time.Now().UTC()
		confirmation.Status = nextStatus
		confirmation.UpdatedAt = now
		if nextStatus == BookingConfirmationStatusPending {
			confirmation.ResolvedAt = nil
		} else {
			confirmation.ResolvedAt = &now
		}

		_, err = tx.Exec(ctx, `
			UPDATE agent_booking_confirmations
			SET status = $1, updated_at = $2, resolved_at = $3
			WHERE id = $4
		`, confirmation.Status, confirmation.UpdatedAt, confirmation.ResolvedAt, confirmation.ID)
		if err != nil {
			return nil, fmt.Errorf("update booking confirmation status: %w", err)
		}
	}
	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("commit booking confirmation transaction: %w", err)
	}
	if mutateErr != nil {
		return confirmation, mutateErr
	}
	return confirmation, nil
}

type bookingConfirmationScanner interface {
	Scan(dest ...any) error
}

func scanBookingConfirmation(scanner bookingConfirmationScanner) (*BookingConfirmation, error) {
	var (
		confirmation  BookingConfirmation
		appointmentID sql.Null[string]
		resolvedAt    sql.Null[time.Time]
	)

	err := scanner.Scan(
		&confirmation.ID,
		&confirmation.Token,
		&confirmation.TenantID,
		&confirmation.UserID,
		&confirmation.Action,
		&appointmentID,
		&confirmation.Payload,
		&confirmation.Status,
		&confirmation.ExpiresAt,
		&resolvedAt,
		&confirmation.CreatedAt,
		&confirmation.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	if appointmentID.Valid {
		confirmation.AppointmentID = &appointmentID.V
	}
	if resolvedAt.Valid {
		confirmation.ResolvedAt = &resolvedAt.V
	}
	return &confirmation, nil
}
