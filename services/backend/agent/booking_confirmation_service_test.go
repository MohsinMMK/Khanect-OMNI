package agent

import (
	"context"
	"testing"
	"time"

	"backend/appointments"
	authctx "backend/auth"
	"backend/tenant"
	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

type fakeAgentStore struct {
	confirmations map[string]*BookingConfirmation
}

type noopNotificationDispatcher struct{}

func newFakeAgentStore() *fakeAgentStore {
	return &fakeAgentStore{
		confirmations: make(map[string]*BookingConfirmation),
	}
}

func (f *fakeAgentStore) CreateJob(context.Context, *AgentJob) error {
	return nil
}

func (f *fakeAgentStore) ListJobs(context.Context, uuid.UUID, int) ([]AgentJob, error) {
	return nil, nil
}

func (f *fakeAgentStore) GetJob(context.Context, uuid.UUID, uuid.UUID) (*AgentJob, error) {
	return nil, nil
}

func (f *fakeAgentStore) AppendStep(context.Context, *AgentJobStep) error {
	return nil
}

func (f *fakeAgentStore) GetSteps(context.Context, uuid.UUID, uuid.UUID) ([]AgentJobStep, error) {
	return nil, nil
}

func (f *fakeAgentStore) CreateBookingConfirmation(_ context.Context, confirmation *BookingConfirmation) error {
	copyConfirmation := *confirmation
	copyConfirmation.Payload = append([]byte(nil), confirmation.Payload...)
	f.confirmations[confirmation.Token] = &copyConfirmation
	return nil
}

func (f *fakeAgentStore) GetBookingConfirmationByToken(_ context.Context, tenantID uuid.UUID, token string) (*BookingConfirmation, error) {
	confirmation, ok := f.confirmations[token]
	if !ok || confirmation.TenantID != tenantID {
		return nil, nil
	}
	copyConfirmation := *confirmation
	copyConfirmation.Payload = append([]byte(nil), confirmation.Payload...)
	return &copyConfirmation, nil
}

// Voice session methods - not implemented for these tests
func (f *fakeAgentStore) CreateVoiceSession(_ context.Context, _ *VoiceSession) error {
	return nil
}

func (f *fakeAgentStore) GetVoiceSessionBySessionID(_ context.Context, _ uuid.UUID) (*VoiceSession, error) {
	return nil, nil
}

func (f *fakeAgentStore) UpdateVoiceSession(_ context.Context, _ uuid.UUID, _ map[string]any) error {
	return nil
}

func (f *fakeAgentStore) ExpireVoiceSessions(_ context.Context, _ time.Time) (int, error) {
	return 0, nil
}

func (f *fakeAgentStore) ListActiveVoiceSessions(_ context.Context, _ uuid.UUID, _ int) ([]VoiceSession, error) {
	return nil, nil
}

func (f *fakeAgentStore) ResolveBookingConfirmation(_ context.Context, tenantID uuid.UUID, token string, mutate BookingConfirmationMutator) (*BookingConfirmation, error) {
	confirmation, ok := f.confirmations[token]
	if !ok || confirmation.TenantID != tenantID {
		return nil, nil
	}

	nextStatus, persistStatus, err := mutate(confirmation)
	if persistStatus {
		now := time.Now().UTC()
		confirmation.Status = nextStatus
		confirmation.UpdatedAt = now
		if nextStatus == BookingConfirmationStatusPending {
			confirmation.ResolvedAt = nil
		} else {
			confirmation.ResolvedAt = &now
		}
	}
	return confirmation, err
}

func (noopNotificationDispatcher) DispatchBookingConfirmation(context.Context, *BookingNotificationRequest) map[string]any {
	return map[string]any{"dispatched": false, "reason": "test_noop"}
}

func newTestAgentService(store AgentStore, appointments AppointmentService) *Service {
	return &Service{
		repo:               store,
		toolCatalog:        NewToolCatalog(),
		triage:             NewTriageEngine(),
		appointmentAdapter: appointments,
		queryRuntime:       &DeterministicQueryRuntime{},
		notificationBridge: noopNotificationDispatcher{},
		startedAt:          time.Now().UTC(),
	}
}

func bookingTestContext(tenantID, userID, role string) context.Context {
	ctx := tenant.WithTenantContext(context.Background(), &tenant.TenantContext{
		TenantID:   tenantID,
		TenantName: "City Hospital",
	})
	return authctx.WithUserContext(ctx, &authctx.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     role,
	})
}

func TestBookingCreatePersistsConfirmation(t *testing.T) {
	store := newFakeAgentStore()
	service := newTestAgentService(store, &fakeAppointmentService{})

	tenantID := uuid.NewString()
	userID := uuid.NewString()
	response, err := service.BookingCreate(bookingTestContext(tenantID, userID, "patient"), &BookingRequest{
		PatientID: userID,
		Slot: SlotInfo{
			SlotID:          "slot-1",
			DoctorID:        uuid.NewString(),
			DoctorName:      "Dr. Test",
			Department:      "cardiology",
			StartTime:       "2026-03-20T09:00:00Z",
			EndTime:         "2026-03-20T09:30:00Z",
			DurationMinutes: 30,
			Date:            "2026-03-20",
		},
		Reason: "Annual review",
	})
	if err != nil {
		t.Fatalf("BookingCreate() error = %v", err)
	}
	if response.Status != "pending_confirmation" {
		t.Fatalf("response.Status = %q, want pending_confirmation", response.Status)
	}
	stored := store.confirmations[response.ConfirmationToken]
	if stored == nil {
		t.Fatal("expected persisted booking confirmation")
	}
	if stored.Action != BookingConfirmationActionCreate {
		t.Fatalf("stored.Action = %q, want create", stored.Action)
	}
}

func TestBookingConfirmExecutesStoredCreate(t *testing.T) {
	store := newFakeAgentStore()
	appointmentService := &fakeAppointmentService{
		createResp: &appointments.Appointment{
			ID:              uuid.New(),
			PatientID:       uuid.MustParse("00000000-0000-0000-0000-000000000010"),
			ProviderID:      uuid.New(),
			ScheduledAt:     time.Date(2026, 3, 20, 9, 0, 0, 0, time.UTC),
			DurationMinutes: 30,
			Status:          appointments.StatusScheduled,
		},
	}
	service := newTestAgentService(store, appointmentService)

	tenantID := uuid.NewString()
	userID := uuid.NewString()
	confirmation, _, err := buildCreateBookingConfirmation(&Identity{
		TenantID: tenantID,
		UserID:   userID,
	}, &BookingRequest{
		PatientID: "00000000-0000-0000-0000-000000000010",
		Slot: SlotInfo{
			SlotID:          "slot-1",
			DoctorID:        uuid.NewString(),
			DoctorName:      "Dr. Test",
			Department:      "cardiology",
			StartTime:       "2026-03-20T09:00:00Z",
			EndTime:         "2026-03-20T09:30:00Z",
			DurationMinutes: 30,
			Date:            "2026-03-20",
		},
		Reason: "Annual review",
	})
	if err != nil {
		t.Fatalf("buildCreateBookingConfirmation() error = %v", err)
	}
	if err := store.CreateBookingConfirmation(context.Background(), confirmation); err != nil {
		t.Fatalf("CreateBookingConfirmation() error = %v", err)
	}

	response, err := service.BookingConfirm(bookingTestContext(tenantID, userID, "patient"), &ConfirmationRequest{
		ConfirmationToken: confirmation.Token,
		Confirmed:         boolPtr(true),
	})
	if err != nil {
		t.Fatalf("BookingConfirm() error = %v", err)
	}
	if response.Status != "booked" {
		t.Fatalf("response.Status = %q, want booked", response.Status)
	}
	if appointmentService.createReq == nil {
		t.Fatal("expected appointment create to execute")
	}
	if store.confirmations[confirmation.Token].Status != BookingConfirmationStatusConfirmed {
		t.Fatalf("stored.Status = %q, want confirmed", store.confirmations[confirmation.Token].Status)
	}
}

func TestBookingConfirmCancelsDraftWhenRejected(t *testing.T) {
	store := newFakeAgentStore()
	appointmentService := &fakeAppointmentService{}
	service := newTestAgentService(store, appointmentService)

	tenantID := uuid.NewString()
	userID := uuid.NewString()
	confirmation, _, err := buildCreateBookingConfirmation(&Identity{
		TenantID: tenantID,
		UserID:   userID,
	}, &BookingRequest{
		PatientID: userID,
		Slot: SlotInfo{
			SlotID:          "slot-1",
			DoctorID:        uuid.NewString(),
			DoctorName:      "Dr. Test",
			Department:      "cardiology",
			StartTime:       "2026-03-20T09:00:00Z",
			EndTime:         "2026-03-20T09:30:00Z",
			DurationMinutes: 30,
			Date:            "2026-03-20",
		},
		Reason: "Annual review",
	})
	if err != nil {
		t.Fatalf("buildCreateBookingConfirmation() error = %v", err)
	}
	if err := store.CreateBookingConfirmation(context.Background(), confirmation); err != nil {
		t.Fatalf("CreateBookingConfirmation() error = %v", err)
	}

	response, err := service.BookingConfirm(bookingTestContext(tenantID, userID, "patient"), &ConfirmationRequest{
		ConfirmationToken: confirmation.Token,
		Confirmed:         boolPtr(false),
	})
	if err != nil {
		t.Fatalf("BookingConfirm() error = %v", err)
	}
	if response.Status != "cancelled" {
		t.Fatalf("response.Status = %q, want cancelled", response.Status)
	}
	if appointmentService.createReq != nil {
		t.Fatal("expected appointment create not to execute")
	}
	if store.confirmations[confirmation.Token].Status != BookingConfirmationStatusCancelled {
		t.Fatalf("stored.Status = %q, want cancelled", store.confirmations[confirmation.Token].Status)
	}
}

func TestBookingConfirmRejectsDifferentUser(t *testing.T) {
	store := newFakeAgentStore()
	service := newTestAgentService(store, &fakeAppointmentService{})

	tenantID := uuid.NewString()
	confirmation, _, err := buildCreateBookingConfirmation(&Identity{
		TenantID: tenantID,
		UserID:   uuid.NewString(),
	}, &BookingRequest{
		PatientID: uuid.NewString(),
		Slot: SlotInfo{
			SlotID:          "slot-1",
			DoctorID:        uuid.NewString(),
			DoctorName:      "Dr. Test",
			Department:      "cardiology",
			StartTime:       "2026-03-20T09:00:00Z",
			EndTime:         "2026-03-20T09:30:00Z",
			DurationMinutes: 30,
			Date:            "2026-03-20",
		},
		Reason: "Annual review",
	})
	if err != nil {
		t.Fatalf("buildCreateBookingConfirmation() error = %v", err)
	}
	if err := store.CreateBookingConfirmation(context.Background(), confirmation); err != nil {
		t.Fatalf("CreateBookingConfirmation() error = %v", err)
	}

	_, err = service.BookingConfirm(bookingTestContext(tenantID, uuid.NewString(), "patient"), &ConfirmationRequest{
		ConfirmationToken: confirmation.Token,
		Confirmed:         boolPtr(true),
	})
	if err == nil {
		t.Fatal("expected BookingConfirm() to fail")
	}
	typedErr, ok := err.(*errs.Error)
	if !ok {
		t.Fatalf("err type = %T, want *errs.Error", err)
	}
	if typedErr.Code != errs.PermissionDenied {
		t.Fatalf("err.Code = %v, want PermissionDenied", typedErr.Code)
	}
	if store.confirmations[confirmation.Token].Status != BookingConfirmationStatusPending {
		t.Fatalf("stored.Status = %q, want pending", store.confirmations[confirmation.Token].Status)
	}
}

func TestBookingReschedulePersistsConfirmation(t *testing.T) {
	store := newFakeAgentStore()
	userID := uuid.NewString()
	appointmentService := &fakeAppointmentService{
		getResp: &appointments.Appointment{
			ID:              uuid.New(),
			PatientID:       uuid.MustParse(userID),
			ProviderID:      uuid.New(),
			ScheduledAt:     time.Date(2026, 3, 19, 9, 0, 0, 0, time.UTC),
			DurationMinutes: 30,
			Status:          appointments.StatusScheduled,
		},
	}
	service := newTestAgentService(store, appointmentService)

	tenantID := uuid.NewString()
	response, err := service.BookingReschedule(bookingTestContext(tenantID, userID, "patient"), &RescheduleRequest{
		AppointmentID: "appt-123",
		NewSlot: SlotInfo{
			SlotID:          "slot-2",
			DoctorID:        uuid.NewString(),
			DoctorName:      "Dr. Test",
			Department:      "cardiology",
			StartTime:       "2026-03-22T11:00:00Z",
			EndTime:         "2026-03-22T11:30:00Z",
			DurationMinutes: 30,
			Date:            "2026-03-22",
		},
	})
	if err != nil {
		t.Fatalf("BookingReschedule() error = %v", err)
	}
	if response.Status != "pending_confirmation" {
		t.Fatalf("response.Status = %q, want pending_confirmation", response.Status)
	}
	stored := store.confirmations[response.ConfirmationToken]
	if stored == nil {
		t.Fatal("expected persisted reschedule confirmation")
	}
	if stored.Action != BookingConfirmationActionReschedule {
		t.Fatalf("stored.Action = %q, want reschedule", stored.Action)
	}
}

func TestBookingConfirmRejectsExpiredConfirmation(t *testing.T) {
	store := newFakeAgentStore()
	service := newTestAgentService(store, &fakeAppointmentService{})

	tenantID := uuid.NewString()
	userID := uuid.NewString()
	confirmation, _, err := buildCreateBookingConfirmation(&Identity{
		TenantID: tenantID,
		UserID:   userID,
	}, &BookingRequest{
		PatientID: userID,
		Slot: SlotInfo{
			SlotID:          "slot-1",
			DoctorID:        uuid.NewString(),
			DoctorName:      "Dr. Test",
			Department:      "cardiology",
			StartTime:       "2026-03-20T09:00:00Z",
			EndTime:         "2026-03-20T09:30:00Z",
			DurationMinutes: 30,
			Date:            "2026-03-20",
		},
		Reason: "Annual review",
	})
	if err != nil {
		t.Fatalf("buildCreateBookingConfirmation() error = %v", err)
	}
	confirmation.ExpiresAt = time.Now().UTC().Add(-1 * time.Minute)
	if err := store.CreateBookingConfirmation(context.Background(), confirmation); err != nil {
		t.Fatalf("CreateBookingConfirmation() error = %v", err)
	}

	_, err = service.BookingConfirm(bookingTestContext(tenantID, userID, "patient"), &ConfirmationRequest{
		ConfirmationToken: confirmation.Token,
		Confirmed:         boolPtr(true),
	})
	if err == nil {
		t.Fatal("expected BookingConfirm() to fail")
	}
	typedErr, ok := err.(*errs.Error)
	if !ok {
		t.Fatalf("err type = %T, want *errs.Error", err)
	}
	if typedErr.Code != errs.FailedPrecondition {
		t.Fatalf("err.Code = %v, want FailedPrecondition", typedErr.Code)
	}
	if store.confirmations[confirmation.Token].Status != BookingConfirmationStatusExpired {
		t.Fatalf("stored.Status = %q, want expired", store.confirmations[confirmation.Token].Status)
	}
}

func TestBookingConfirmRejectsReusedConfirmation(t *testing.T) {
	store := newFakeAgentStore()
	appointmentService := &fakeAppointmentService{
		createResp: &appointments.Appointment{
			ID:              uuid.New(),
			PatientID:       uuid.MustParse("00000000-0000-0000-0000-000000000010"),
			ProviderID:      uuid.New(),
			ScheduledAt:     time.Date(2026, 3, 20, 9, 0, 0, 0, time.UTC),
			DurationMinutes: 30,
			Status:          appointments.StatusScheduled,
		},
	}
	service := newTestAgentService(store, appointmentService)

	tenantID := uuid.NewString()
	userID := uuid.NewString()
	confirmation, _, err := buildCreateBookingConfirmation(&Identity{
		TenantID: tenantID,
		UserID:   userID,
	}, &BookingRequest{
		PatientID: "00000000-0000-0000-0000-000000000010",
		Slot: SlotInfo{
			SlotID:          "slot-1",
			DoctorID:        uuid.NewString(),
			DoctorName:      "Dr. Test",
			Department:      "cardiology",
			StartTime:       "2026-03-20T09:00:00Z",
			EndTime:         "2026-03-20T09:30:00Z",
			DurationMinutes: 30,
			Date:            "2026-03-20",
		},
		Reason: "Annual review",
	})
	if err != nil {
		t.Fatalf("buildCreateBookingConfirmation() error = %v", err)
	}
	if err := store.CreateBookingConfirmation(context.Background(), confirmation); err != nil {
		t.Fatalf("CreateBookingConfirmation() error = %v", err)
	}

	_, err = service.BookingConfirm(bookingTestContext(tenantID, userID, "patient"), &ConfirmationRequest{
		ConfirmationToken: confirmation.Token,
		Confirmed:         boolPtr(true),
	})
	if err != nil {
		t.Fatalf("first BookingConfirm() error = %v", err)
	}

	_, err = service.BookingConfirm(bookingTestContext(tenantID, userID, "patient"), &ConfirmationRequest{
		ConfirmationToken: confirmation.Token,
		Confirmed:         boolPtr(true),
	})
	if err == nil {
		t.Fatal("expected second BookingConfirm() to fail")
	}
	typedErr, ok := err.(*errs.Error)
	if !ok {
		t.Fatalf("err type = %T, want *errs.Error", err)
	}
	if typedErr.Code != errs.FailedPrecondition {
		t.Fatalf("err.Code = %v, want FailedPrecondition", typedErr.Code)
	}
	if appointmentService.createCalls != 1 {
		t.Fatalf("appointmentService.createCalls = %d, want 1", appointmentService.createCalls)
	}
}
