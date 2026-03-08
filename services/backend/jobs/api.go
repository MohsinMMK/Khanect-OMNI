package jobs

import (
	"context"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/tenant"
)

// Enqueue adds a new job to the queue.
//
//encore:api method=POST path=/job-actions/enqueue auth
func (s *Service) Enqueue(ctx context.Context, req *EnqueueRequest) (*EnqueueResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if req.Queue == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "queue is required"}
	}
	if req.JobName == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "job_name is required"}
	}

	now := time.Now()
	priority := 0
	if req.Priority != nil {
		priority = *req.Priority
	}
	maxAttempts := 3
	if req.MaxAttempts != nil {
		maxAttempts = *req.MaxAttempts
	}
	runAt := now
	if req.RunAt != nil {
		runAt = *req.RunAt
	}

	job := &Job{
		ID:          uuid.New(),
		TenantID:    tenantID,
		Queue:       req.Queue,
		JobName:     req.JobName,
		Payload:     req.Payload,
		Status:      JobStatusPending,
		Priority:    priority,
		RunAt:       runAt,
		Attempt:     0,
		MaxAttempts: maxAttempts,
		CreatedAt:   now,
		UpdatedAt:   now,
	}

	if err := s.repo.Enqueue(ctx, job); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to enqueue job"}
	}

	return &EnqueueResponse{
		JobID:  job.ID,
		Status: job.Status,
	}, nil
}

// GetJobStatus retrieves a job by ID.
//
//encore:api method=GET path=/jobs/:id auth
func (s *Service) GetJobStatus(ctx context.Context, id string) (*GetJobResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	jobID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid job ID"}
	}

	job, err := s.repo.GetByID(ctx, tenantID, jobID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get job"}
	}
	if job == nil {
		return nil, &errs.Error{Code: errs.NotFound, Message: "job not found"}
	}

	return &GetJobResponse{Job: job}, nil
}

// CancelJob cancels a pending job.
//
//encore:api method=POST path=/jobs/:id/cancel auth
func (s *Service) CancelJob(ctx context.Context, id string) (*CancelJobResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	jobID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid job ID"}
	}

	if err := s.repo.Cancel(ctx, tenantID, jobID); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to cancel job"}
	}

	return &CancelJobResponse{
		JobID:  jobID,
		Status: JobStatusCancelled,
	}, nil
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}
