package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"backend/appointments"
	authctx "backend/auth"
	"backend/jobs"
	"backend/patients"
	"backend/tenant"
	"github.com/google/uuid"
)

const (
	notificationJobQueue = "default"
	notificationJobName  = "agent.send-booking-notification"
)

type NotificationQueue interface {
	Enqueue(ctx context.Context, req *BookingNotificationRequest) map[string]any
}

type NotificationJobScheduler interface {
	Enqueue(ctx context.Context, req *jobs.EnqueueRequest) (*jobs.EnqueueResponse, error)
	RegisterHandler(jobName string, handler jobs.HandlerFunc) error
}

type NotificationRecipientResolver interface {
	Resolve(ctx context.Context, req *BookingNotificationRequest) (*BookingNotificationRequest, error)
}

type JobsServiceScheduler struct{}

type NotificationQueueProcessor struct {
	scheduler  NotificationJobScheduler
	resolver   NotificationRecipientResolver
	dispatcher NotificationDispatcher
}

type BackendNotificationRecipientResolver struct {
	appointmentLookup func(ctx context.Context, id string) (*appointments.Appointment, error)
	patientLookup     func(ctx context.Context, id string) (*patients.Patient, error)
}

func NewNotificationQueueProcessor(
	scheduler NotificationJobScheduler,
	resolver NotificationRecipientResolver,
	dispatcher NotificationDispatcher,
) *NotificationQueueProcessor {
	return &NotificationQueueProcessor{
		scheduler:  scheduler,
		resolver:   resolver,
		dispatcher: dispatcher,
	}
}

func (JobsServiceScheduler) Enqueue(ctx context.Context, req *jobs.EnqueueRequest) (*jobs.EnqueueResponse, error) {
	return jobs.EnqueueJob(ctx, req)
}

func (JobsServiceScheduler) RegisterHandler(jobName string, handler jobs.HandlerFunc) error {
	return jobs.RegisterJobHandler(jobName, handler)
}

func (p *NotificationQueueProcessor) Register() error {
	if p == nil || p.scheduler == nil {
		return fmt.Errorf("notification queue scheduler is required")
	}
	return p.scheduler.RegisterHandler(notificationJobName, p.HandleJob)
}

func (p *NotificationQueueProcessor) Enqueue(ctx context.Context, req *BookingNotificationRequest) map[string]any {
	if p == nil || p.scheduler == nil {
		return map[string]any{
			"queued": false,
			"reason": "notification_queue_unavailable",
		}
	}
	if req == nil {
		return map[string]any{
			"queued": false,
			"reason": "invalid_request",
		}
	}
	if !notificationRequired(req.Action) {
		return map[string]any{
			"queued": false,
			"reason": "no_notification_required",
		}
	}

	payload, err := json.Marshal(req)
	if err != nil {
		return map[string]any{
			"queued": false,
			"reason": "marshal_notification_job_payload_failed",
		}
	}

	enqueued, err := p.scheduler.Enqueue(ctx, &jobs.EnqueueRequest{
		Queue:       notificationJobQueue,
		JobName:     notificationJobName,
		Payload:     payload,
		MaxAttempts: intPtr(3),
	})
	if err != nil {
		return map[string]any{
			"queued": false,
			"reason": "enqueue_failed",
			"error":  err.Error(),
		}
	}

	return map[string]any{
		"queued":   true,
		"job_id":   enqueued.JobID.String(),
		"status":   string(enqueued.Status),
		"channels": normalizeNotificationChannels(req.Channels),
	}
}

func (p *NotificationQueueProcessor) HandleJob(ctx context.Context, job *jobs.Job) error {
	if p == nil || p.dispatcher == nil || p.resolver == nil {
		return fmt.Errorf("notification queue processor is not fully configured")
	}
	if job == nil {
		return fmt.Errorf("job is required")
	}

	var req BookingNotificationRequest
	if err := json.Unmarshal(job.Payload, &req); err != nil {
		return fmt.Errorf("unmarshal notification job payload: %w", err)
	}

	handlerCtx := withNotificationTenantContext(ctx, req)
	enrichedReq, err := p.resolver.Resolve(handlerCtx, &req)
	if err != nil {
		return err
	}

	result := p.dispatcher.DispatchBookingConfirmation(handlerCtx, enrichedReq)
	if reason, _ := result["reason"].(string); reason == "no_notification_required" {
		return nil
	}
	if dispatched, _ := result["dispatched"].(bool); dispatched {
		return nil
	}
	if reason, _ := result["reason"].(string); strings.TrimSpace(reason) != "" {
		return fmt.Errorf("notification dispatch failed: %s", reason)
	}
	return fmt.Errorf("notification dispatch failed")
}

func (r BackendNotificationRecipientResolver) Resolve(ctx context.Context, req *BookingNotificationRequest) (*BookingNotificationRequest, error) {
	if req == nil {
		return nil, fmt.Errorf("notification request is required")
	}

	enriched := *req
	if strings.TrimSpace(enriched.PatientID) == "" && strings.TrimSpace(enriched.AppointmentID) != "" {
		appointment, err := r.lookupAppointment(ctx, enriched.AppointmentID)
		if err == nil && appointment != nil {
			enriched.PatientID = appointment.PatientID.String()
			if enriched.ScheduledAt == nil {
				scheduledAt := appointment.ScheduledAt
				enriched.ScheduledAt = &scheduledAt
			}
		}
	}

	if patientID := strings.TrimSpace(enriched.PatientID); patientID != "" {
		if _, err := uuid.Parse(patientID); err == nil {
			patient, patientErr := r.lookupPatient(ctx, patientID)
			if patientErr == nil && patient != nil {
				if strings.TrimSpace(enriched.Phone) == "" {
					enriched.Phone = strings.TrimSpace(patient.Phone)
				}
				if strings.TrimSpace(enriched.Email) == "" && patient.Email != nil {
					enriched.Email = strings.TrimSpace(*patient.Email)
				}
			}
		}
	}

	return &enriched, nil
}

func (r BackendNotificationRecipientResolver) lookupAppointment(ctx context.Context, id string) (*appointments.Appointment, error) {
	if r.appointmentLookup != nil {
		return r.appointmentLookup(ctx, id)
	}
	return nil, fmt.Errorf("appointment lookup not configured")
}

func (r BackendNotificationRecipientResolver) lookupPatient(ctx context.Context, id string) (*patients.Patient, error) {
	if r.patientLookup != nil {
		return r.patientLookup(ctx, id)
	}
	return nil, fmt.Errorf("patient lookup not configured")
}

func withNotificationTenantContext(ctx context.Context, req BookingNotificationRequest) context.Context {
	tenantID := strings.TrimSpace(req.TenantID)
	if tenantID == "" {
		return ctx
	}

	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	userID := strings.TrimSpace(req.PatientID)
	if userID == "" {
		userID = "agent-notifier"
	}
	ctx = authctx.WithUserContext(ctx, &authctx.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     "patient",
	})
	return ctx
}

func intPtr(value int) *int {
	return &value
}

func timePtr(value time.Time) *time.Time {
	return &value
}
