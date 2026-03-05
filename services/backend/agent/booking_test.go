package agent

import (
	"testing"

	"backend/appointments"
)

func TestMapAvailabilityToSlots(t *testing.T) {
	availability := &appointments.AvailabilityResponse{
		ProviderID: "provider-123",
		Date:       "2026-03-20",
		Slots: []appointments.TimeSlot{
			{StartTime: "09:00", EndTime: "09:30", IsAvailable: true},
			{StartTime: "09:30", EndTime: "10:00", IsAvailable: false},
		},
	}

	slots := mapAvailabilityToSlots(availability, "cardiology", 30)
	if len(slots) != 1 {
		t.Fatalf("len(slots) = %d, want 1", len(slots))
	}
	if slots[0].DoctorID != "provider-123" {
		t.Fatalf("DoctorID = %q, want provider-123", slots[0].DoctorID)
	}
	if slots[0].Department != "cardiology" {
		t.Fatalf("Department = %q, want cardiology", slots[0].Department)
	}
}

func TestBuildPendingBookingResponse(t *testing.T) {
	slot := SlotInfo{
		SlotID:          "slot-1",
		DoctorID:        "provider-123",
		DoctorName:      "Dr. Test",
		Department:      "cardiology",
		StartTime:       "2026-03-20T09:00:00Z",
		EndTime:         "2026-03-20T09:30:00Z",
		DurationMinutes: 30,
		Date:            "2026-03-20",
	}

	response := buildPendingBookingResponse("patient-123", slot, "Annual review", "token-123")
	if response.Status != "pending_confirmation" {
		t.Fatalf("Status = %q, want pending_confirmation", response.Status)
	}
	if response.ConfirmationToken != "token-123" {
		t.Fatalf("ConfirmationToken = %q, want token-123", response.ConfirmationToken)
	}
	if response.Draft == nil {
		t.Fatal("expected draft booking details")
	}
}
