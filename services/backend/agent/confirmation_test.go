package agent

import (
	"context"
	"testing"
	"time"

	"backend/appointments"
	"github.com/google/uuid"
)

type fakeAppointmentService struct {
	slotsResp       []SlotInfo
	createReq       *BookingRequest
	rescheduleReq   *RescheduleRequest
	createResp      *appointments.Appointment
	rescheduleResp  *appointments.Appointment
	getResp         *appointments.Appointment
	createCalls     int
	rescheduleCalls int
}

func (f *fakeAppointmentService) GetSlots(context.Context, *SlotsRequest) ([]SlotInfo, error) {
	return f.slotsResp, nil
}

func (f *fakeAppointmentService) Create(_ context.Context, req *BookingRequest) (*appointments.Appointment, error) {
	f.createReq = req
	f.createCalls++
	return f.createResp, nil
}

func (f *fakeAppointmentService) Cancel(context.Context, string) error {
	return nil
}

func (f *fakeAppointmentService) Get(context.Context, string) (*appointments.Appointment, error) {
	return f.getResp, nil
}

func (f *fakeAppointmentService) Reschedule(_ context.Context, req *RescheduleRequest) (*appointments.Appointment, error) {
	f.rescheduleReq = req
	f.rescheduleCalls++
	return f.rescheduleResp, nil
}

func (f *fakeAppointmentService) ListByPatient(context.Context, string, []string) (*appointments.AppointmentListResponse, error) {
	return nil, nil
}

func TestBuildCreateBookingConfirmation(t *testing.T) {
	tenantID := uuid.New()
	slot := SlotInfo{
		SlotID:          "slot-1",
		DoctorID:        uuid.NewString(),
		DoctorName:      "Dr. Test",
		Department:      "cardiology",
		StartTime:       "2026-03-20T09:00:00Z",
		EndTime:         "2026-03-20T09:30:00Z",
		DurationMinutes: 30,
		Date:            "2026-03-20",
	}

	confirmation, response, err := buildCreateBookingConfirmation(&Identity{
		TenantID: tenantID.String(),
		UserID:   uuid.NewString(),
	}, &BookingRequest{
		PatientID: "patient-123",
		Slot:      slot,
		Reason:    "Annual review",
	})
	if err != nil {
		t.Fatalf("buildCreateBookingConfirmation() error = %v", err)
	}
	if confirmation.Action != BookingConfirmationActionCreate {
		t.Fatalf("Action = %q, want create", confirmation.Action)
	}
	if confirmation.Status != BookingConfirmationStatusPending {
		t.Fatalf("Status = %q, want pending", confirmation.Status)
	}
	if response.Status != "pending_confirmation" {
		t.Fatalf("response.Status = %q, want pending_confirmation", response.Status)
	}
}

func TestExecuteBookingConfirmationCreate(t *testing.T) {
	service := &fakeAppointmentService{
		createResp: &appointments.Appointment{
			ID:              uuid.New(),
			PatientID:       uuid.MustParse("00000000-0000-0000-0000-000000000010"),
			ProviderID:      uuid.New(),
			ScheduledAt:     time.Date(2026, 3, 20, 9, 0, 0, 0, time.UTC),
			DurationMinutes: 30,
			Status:          appointments.StatusScheduled,
		},
	}

	slot := SlotInfo{
		SlotID:          "slot-1",
		DoctorID:        uuid.NewString(),
		DoctorName:      "Dr. Test",
		Department:      "cardiology",
		StartTime:       "2026-03-20T09:00:00Z",
		EndTime:         "2026-03-20T09:30:00Z",
		DurationMinutes: 30,
		Date:            "2026-03-20",
	}
	confirmation, _, err := buildCreateBookingConfirmation(&Identity{
		TenantID: uuid.NewString(),
		UserID:   uuid.NewString(),
	}, &BookingRequest{
		PatientID: "00000000-0000-0000-0000-000000000010",
		Slot:      slot,
		Reason:    "Annual review",
	})
	if err != nil {
		t.Fatalf("buildCreateBookingConfirmation() error = %v", err)
	}

	response, err := executeBookingConfirmation(context.Background(), service, confirmation)
	if err != nil {
		t.Fatalf("executeBookingConfirmation() error = %v", err)
	}
	if service.createReq == nil {
		t.Fatal("expected create request to be executed")
	}
	if response.Status != "booked" {
		t.Fatalf("response.Status = %q, want booked", response.Status)
	}
}

func TestExecuteBookingConfirmationReschedule(t *testing.T) {
	service := &fakeAppointmentService{
		rescheduleResp: &appointments.Appointment{
			ID:              uuid.New(),
			PatientID:       uuid.New(),
			ProviderID:      uuid.New(),
			ScheduledAt:     time.Date(2026, 3, 22, 11, 0, 0, 0, time.UTC),
			DurationMinutes: 30,
			Status:          appointments.StatusScheduled,
		},
	}

	confirmation, err := buildRescheduleBookingConfirmation(&Identity{
		TenantID: uuid.NewString(),
		UserID:   uuid.NewString(),
	}, &RescheduleRequest{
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
		t.Fatalf("buildRescheduleBookingConfirmation() error = %v", err)
	}

	response, err := executeBookingConfirmation(context.Background(), service, confirmation)
	if err != nil {
		t.Fatalf("executeBookingConfirmation() error = %v", err)
	}
	if service.rescheduleReq == nil {
		t.Fatal("expected reschedule request to be executed")
	}
	if response.Status != "booked" {
		t.Fatalf("response.Status = %q, want booked", response.Status)
	}
}
