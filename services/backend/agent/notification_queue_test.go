package agent

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"backend/appointments"
	authctx "backend/auth"
	"backend/jobs"
	"backend/patients"
	"backend/tenant"
	"github.com/google/uuid"
)

type fakeNotificationScheduler struct {
	enqueueReq      *jobs.EnqueueRequest
	enqueueResp     *jobs.EnqueueResponse
	enqueueErr      error
	registerJobName string
	registerHandler jobs.HandlerFunc
	registerErr     error
}

func (f *fakeNotificationScheduler) Enqueue(_ context.Context, req *jobs.EnqueueRequest) (*jobs.EnqueueResponse, error) {
	f.enqueueReq = req
	if f.enqueueErr != nil {
		return nil, f.enqueueErr
	}
	if f.enqueueResp != nil {
		return f.enqueueResp, nil
	}
	return &jobs.EnqueueResponse{
		JobID:  uuid.New(),
		Status: jobs.JobStatusPending,
	}, nil
}

func (f *fakeNotificationScheduler) RegisterHandler(jobName string, handler jobs.HandlerFunc) error {
	f.registerJobName = jobName
	f.registerHandler = handler
	return f.registerErr
}

type fakeNotificationResolver struct {
	resolveCtx context.Context
	resolveReq *BookingNotificationRequest
	response   *BookingNotificationRequest
	err        error
}

func (f *fakeNotificationResolver) Resolve(ctx context.Context, req *BookingNotificationRequest) (*BookingNotificationRequest, error) {
	f.resolveCtx = ctx
	f.resolveReq = req
	if f.err != nil {
		return nil, f.err
	}
	if f.response != nil {
		return f.response, nil
	}
	return req, nil
}

type fakeNotificationDispatcher struct {
	dispatchCtx context.Context
	dispatchReq *BookingNotificationRequest
	result      map[string]any
}

func (f *fakeNotificationDispatcher) DispatchRetellBookingConfirmation(ctx context.Context, req *BookingNotificationRequest) map[string]any {
	f.dispatchCtx = ctx
	f.dispatchReq = req
	if f.result != nil {
		return f.result
	}
	return map[string]any{"dispatched": true}
}

type recordingNotificationQueue struct {
	ctx    context.Context
	req    *BookingNotificationRequest
	result map[string]any
}

func (f *recordingNotificationQueue) Enqueue(ctx context.Context, req *BookingNotificationRequest) map[string]any {
	f.ctx = ctx
	f.req = req
	if f.result != nil {
		return f.result
	}
	return map[string]any{"queued": true}
}

func TestNotificationQueueProcessorRegisterRegistersHandler(t *testing.T) {
	scheduler := &fakeNotificationScheduler{}
	processor := NewNotificationQueueProcessor(scheduler, &fakeNotificationResolver{}, &fakeNotificationDispatcher{})

	if err := processor.Register(); err != nil {
		t.Fatalf("Register() error = %v", err)
	}
	if scheduler.registerJobName != notificationJobName {
		t.Fatalf("registerJobName = %q, want %q", scheduler.registerJobName, notificationJobName)
	}
	if scheduler.registerHandler == nil {
		t.Fatal("expected handler registration")
	}
}

func TestNotificationQueueProcessorEnqueueQueuesJob(t *testing.T) {
	scheduler := &fakeNotificationScheduler{
		enqueueResp: &jobs.EnqueueResponse{
			JobID:  uuid.MustParse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
			Status: jobs.JobStatusPending,
		},
	}
	processor := NewNotificationQueueProcessor(scheduler, &fakeNotificationResolver{}, &fakeNotificationDispatcher{})

	result := processor.Enqueue(context.Background(), &BookingNotificationRequest{
		Action:    "book",
		TenantID:  uuid.NewString(),
		PatientID: uuid.NewString(),
		Channels:  []string{"whatsapp", "whatsapp"},
	})

	if queued, _ := result["queued"].(bool); !queued {
		t.Fatalf("result = %#v, want queued=true", result)
	}
	if scheduler.enqueueReq == nil {
		t.Fatal("expected job enqueue request")
	}
	if scheduler.enqueueReq.JobName != notificationJobName {
		t.Fatalf("JobName = %q, want %q", scheduler.enqueueReq.JobName, notificationJobName)
	}
	if scheduler.enqueueReq.Queue != notificationJobQueue {
		t.Fatalf("Queue = %q, want %q", scheduler.enqueueReq.Queue, notificationJobQueue)
	}
	if scheduler.enqueueReq.MaxAttempts == nil || *scheduler.enqueueReq.MaxAttempts != 3 {
		t.Fatalf("MaxAttempts = %v, want 3", scheduler.enqueueReq.MaxAttempts)
	}

	var payload BookingNotificationRequest
	if err := json.Unmarshal(scheduler.enqueueReq.Payload, &payload); err != nil {
		t.Fatalf("json.Unmarshal() error = %v", err)
	}
	if payload.Action != "book" {
		t.Fatalf("payload.Action = %q, want book", payload.Action)
	}
	if len(payload.Channels) != 2 {
		t.Fatalf("payload.Channels = %#v, want original payload preserved", payload.Channels)
	}
}

func TestNotificationQueueProcessorEnqueueSkipsWhenNotificationNotRequired(t *testing.T) {
	scheduler := &fakeNotificationScheduler{}
	processor := NewNotificationQueueProcessor(scheduler, &fakeNotificationResolver{}, &fakeNotificationDispatcher{})

	result := processor.Enqueue(context.Background(), &BookingNotificationRequest{
		Action: "query",
	})

	if queued, _ := result["queued"].(bool); queued {
		t.Fatalf("result = %#v, want queued=false", result)
	}
	if reason, _ := result["reason"].(string); reason != "no_notification_required" {
		t.Fatalf("reason = %q, want no_notification_required", reason)
	}
	if scheduler.enqueueReq != nil {
		t.Fatal("expected scheduler not to receive enqueue request")
	}
}

func TestNotificationQueueProcessorHandleJobRestoresContextAndDispatches(t *testing.T) {
	tenantID := uuid.NewString()
	patientID := uuid.NewString()
	scheduledAt := time.Date(2026, 3, 20, 9, 0, 0, 0, time.UTC)

	resolver := &fakeNotificationResolver{
		response: &BookingNotificationRequest{
			TenantID:      tenantID,
			PatientID:     patientID,
			Phone:         "+919999999999",
			Email:         "patient@example.com",
			Channels:      []string{"whatsapp", "email"},
			Action:        "book",
			AppointmentID: "appt-123",
			ScheduledAt:   &scheduledAt,
		},
	}
	dispatcher := &fakeNotificationDispatcher{
		result: map[string]any{"dispatched": true},
	}
	processor := NewNotificationQueueProcessor(&fakeNotificationScheduler{}, resolver, dispatcher)

	payload, err := json.Marshal(&BookingNotificationRequest{
		TenantID:      tenantID,
		PatientID:     patientID,
		Action:        "book",
		AppointmentID: "appt-123",
	})
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	err = processor.HandleJob(context.Background(), &jobs.Job{Payload: payload})
	if err != nil {
		t.Fatalf("HandleJob() error = %v", err)
	}

	if got := tenant.GetTenantID(resolver.resolveCtx); got != tenantID {
		t.Fatalf("resolver tenant = %q, want %q", got, tenantID)
	}
	userCtx, ok := authctx.UserContextFrom(dispatcher.dispatchCtx)
	if !ok {
		t.Fatal("expected restored user context for dispatcher")
	}
	if userCtx.UserID != patientID {
		t.Fatalf("dispatcher user = %q, want %q", userCtx.UserID, patientID)
	}
	if dispatcher.dispatchReq == nil || dispatcher.dispatchReq.Phone != "+919999999999" {
		t.Fatalf("dispatchReq = %#v, want enriched phone", dispatcher.dispatchReq)
	}
}

func TestNotificationQueueProcessorHandleJobReturnsResolverError(t *testing.T) {
	expectedErr := errors.New("resolver failed")
	resolver := &fakeNotificationResolver{err: expectedErr}
	dispatcher := &fakeNotificationDispatcher{}
	processor := NewNotificationQueueProcessor(&fakeNotificationScheduler{}, resolver, dispatcher)

	payload, err := json.Marshal(&BookingNotificationRequest{Action: "book"})
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	err = processor.HandleJob(context.Background(), &jobs.Job{Payload: payload})
	if !errors.Is(err, expectedErr) {
		t.Fatalf("HandleJob() error = %v, want %v", err, expectedErr)
	}
	if dispatcher.dispatchReq != nil {
		t.Fatal("dispatcher should not be called when resolver fails")
	}
}

func TestNotificationQueueProcessorHandleJobReturnsDispatchFailureReason(t *testing.T) {
	processor := NewNotificationQueueProcessor(
		&fakeNotificationScheduler{},
		&fakeNotificationResolver{},
		&fakeNotificationDispatcher{
			result: map[string]any{
				"dispatched": false,
				"reason":     "missing_phone",
			},
		},
	)

	payload, err := json.Marshal(&BookingNotificationRequest{Action: "book"})
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	err = processor.HandleJob(context.Background(), &jobs.Job{Payload: payload})
	if err == nil {
		t.Fatal("expected dispatch failure")
	}
	if err.Error() != "notification dispatch failed: missing_phone" {
		t.Fatalf("error = %q, want dispatch failure reason", err.Error())
	}
}

func TestBackendNotificationRecipientResolverUsesAppointmentFallbackForPatientAndScheduledAt(t *testing.T) {
	appointmentID := uuid.NewString()
	patientID := uuid.NewString()
	scheduledAt := time.Date(2026, 3, 25, 15, 0, 0, 0, time.UTC)
	resolver := BackendNotificationRecipientResolver{
		appointmentLookup: func(context.Context, string) (*appointments.Appointment, error) {
			return &appointments.Appointment{
				ID:          uuid.MustParse(appointmentID),
				PatientID:   uuid.MustParse(patientID),
				ScheduledAt: scheduledAt,
			}, nil
		},
		patientLookup: func(context.Context, string) (*patients.Patient, error) {
			return nil, nil
		},
	}

	resolved, err := resolver.Resolve(context.Background(), &BookingNotificationRequest{
		Action:        "book",
		AppointmentID: appointmentID,
	})
	if err != nil {
		t.Fatalf("Resolve() error = %v", err)
	}
	if resolved.PatientID != patientID {
		t.Fatalf("resolved.PatientID = %q, want %q", resolved.PatientID, patientID)
	}
	if resolved.ScheduledAt == nil || !resolved.ScheduledAt.Equal(scheduledAt) {
		t.Fatalf("resolved.ScheduledAt = %v, want %v", resolved.ScheduledAt, scheduledAt)
	}
}

func TestBackendNotificationRecipientResolverUsesPatientLookupForMissingContactWithoutOverwritingExistingValues(t *testing.T) {
	patientID := uuid.NewString()
	patientEmail := "record@example.com"
	resolver := BackendNotificationRecipientResolver{
		patientLookup: func(context.Context, string) (*patients.Patient, error) {
			return &patients.Patient{
				ID:    uuid.MustParse(patientID),
				Phone: "+918888888888",
				Email: &patientEmail,
			}, nil
		},
	}

	resolved, err := resolver.Resolve(context.Background(), &BookingNotificationRequest{
		Action:    "book",
		PatientID: patientID,
		Email:     "existing@example.com",
	})
	if err != nil {
		t.Fatalf("Resolve() error = %v", err)
	}
	if resolved.Phone != "+918888888888" {
		t.Fatalf("resolved.Phone = %q, want patient phone", resolved.Phone)
	}
	if resolved.Email != "existing@example.com" {
		t.Fatalf("resolved.Email = %q, want existing email preserved", resolved.Email)
	}
}

func TestBookingRetellWebhookQueuesNotification(t *testing.T) {
	tenantID := uuid.NewString()
	patientID := uuid.NewString()
	scheduledAt := time.Date(2026, 3, 20, 9, 0, 0, 0, time.UTC)
	queue := &recordingNotificationQueue{
		result: map[string]any{
			"queued": true,
			"job_id": "job-123",
		},
	}
	service := &Service{
		appointmentAdapter: &fakeAppointmentService{
			createResp: &appointments.Appointment{
				ID:              uuid.New(),
				PatientID:       uuid.MustParse(patientID),
				ProviderID:      uuid.New(),
				ScheduledAt:     scheduledAt,
				DurationMinutes: 30,
				Status:          appointments.StatusScheduled,
			},
			slotsResp: []SlotInfo{{
				SlotID:          "slot-1",
				DoctorID:        uuid.NewString(),
				DoctorName:      "Dr. Test",
				Department:      "cardiology",
				StartTime:       scheduledAt.Format(time.RFC3339),
				EndTime:         scheduledAt.Add(30 * time.Minute).Format(time.RFC3339),
				DurationMinutes: 30,
				Date:            "2026-03-20",
			}},
		},
		notificationQueue:  queue,
		retellDeduplicator: NewRetellEventDeduplicator(),
	}

	body := `{"event_id":"evt-1","tenant_id":"` + tenantID + `","intent":"book","data":{"patient_id":"` + patientID + `","department":"cardiology","date":"2026-03-20","language":"en"}}`
	req := httptest.NewRequest(http.MethodPost, "/api/ai/booking/retell-webhook", strings.NewReader(body))
	res := httptest.NewRecorder()

	service.BookingRetellWebhook(context.Background(), res, req)

	if res.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200, body=%s", res.Code, res.Body.String())
	}
	if queue.req == nil {
		t.Fatal("expected notification queue request")
	}
	if queue.req.Action != "book" {
		t.Fatalf("queue action = %q, want book", queue.req.Action)
	}
	if got := tenant.GetTenantID(queue.ctx); got != tenantID {
		t.Fatalf("queue tenant = %q, want %q", got, tenantID)
	}
	userCtx, ok := authctx.UserContextFrom(queue.ctx)
	if !ok {
		t.Fatal("expected queue auth context")
	}
	if userCtx.UserID != patientID {
		t.Fatalf("queue user = %q, want %q", userCtx.UserID, patientID)
	}

	var response map[string]any
	if err := json.Unmarshal(res.Body.Bytes(), &response); err != nil {
		t.Fatalf("json.Unmarshal() error = %v", err)
	}
	bridge, ok := response["bridge"].(map[string]any)
	if !ok {
		t.Fatalf("bridge = %#v, want object", response["bridge"])
	}
	if queued, _ := bridge["queued"].(bool); !queued {
		t.Fatalf("bridge = %#v, want queued=true", bridge)
	}
}
