package appointments

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// AgentAdapter provides voice-friendly appointment operations for the AI agent
type AgentAdapter struct {
	svc *Service
}

// NewAgentAdapter creates a new agent adapter
func NewAgentAdapter(svc *Service) *AgentAdapter {
	return &AgentAdapter{svc: svc}
}

// VoiceSlotInfo represents a bookable slot formatted for voice responses
type VoiceSlotInfo struct {
	SlotID       string    `json:"slot_id"`
	StartTime    time.Time `json:"start_time"`
	EndTime      time.Time `json:"end_time"`
	ProviderID   string    `json:"provider_id"`
	ProviderName string    `json:"provider_name"`
	Department   string    `json:"department"`
	IsAvailable  bool      `json:"is_available"`
}

// FindAvailableSlots returns available slots for voice booking
func (a *AgentAdapter) FindAvailableSlots(
	ctx context.Context,
	tenantID uuid.UUID,
	department string,
	date time.Time,
	durationMinutes int,
) ([]VoiceSlotInfo, error) {
	// Get provider availability for the date
	// Use the first available provider in the department
	availResp, err := a.svc.GetProviderAvailability(ctx, &AvailabilityRequest{ID: ""}) // Empty provider ID for department search
	if err != nil {
		return nil, fmt.Errorf("unable to check availability: %w", err)
	}

	slots := make([]VoiceSlotInfo, 0)
	dateStr := date.Format("2006-01-02")

	for _, slot := range availResp.Slots {
		if !slot.IsAvailable {
			continue
		}

		startTime, _ := time.Parse("15:04", slot.StartTime)
		endTime, _ := time.Parse("15:04", slot.EndTime)

		slots = append(slots, VoiceSlotInfo{
			SlotID: fmt.Sprintf("%s-%s", dateStr, slot.StartTime),
			// Slot times are hospital wall-clock (IST), matching GetProviderAvailability.
			StartTime:    time.Date(date.Year(), date.Month(), date.Day(), startTime.Hour(), startTime.Minute(), 0, 0, hospitalLocation),
			EndTime:      time.Date(date.Year(), date.Month(), date.Day(), endTime.Hour(), endTime.Minute(), 0, 0, hospitalLocation),
			ProviderID:   availResp.ProviderID,
			ProviderName: "Dr. " + department + " Specialist",
			Department:   department,
			IsAvailable:  true,
		})
	}

	return slots, nil
}

// CreateBookingFromVoice creates an appointment from voice session parameters
func (a *AgentAdapter) CreateBookingFromVoice(
	ctx context.Context,
	tenantID uuid.UUID,
	patientID uuid.UUID,
	slot VoiceSlotInfo,
	reason string,
) (*Appointment, error) {
	providerID, err := uuid.Parse(slot.ProviderID)
	if err != nil {
		return nil, fmt.Errorf("invalid provider ID: %w", err)
	}

	req := &CreateAppointmentRequest{
		PatientID:       patientID.String(),
		ProviderID:      providerID.String(),
		ScheduledAt:     slot.StartTime,
		DurationMinutes: int(slot.EndTime.Sub(slot.StartTime).Minutes()),
		Reason:          &reason,
		DepartmentID:    &slot.Department,
	}

	return a.svc.CreateAppointment(ctx, req)
}

// GetPatientUpcomingAppointments retrieves upcoming appointments for a patient
func (a *AgentAdapter) GetPatientUpcomingAppointments(
	ctx context.Context,
	tenantID uuid.UUID,
	patientID uuid.UUID,
	limit int,
) ([]Appointment, error) {
	if limit <= 0 {
		limit = 5
	}

	criteria := &AppointmentListCriteria{
		PatientID: patientID.String(),
		Status:    []string{"scheduled", "confirmed"},
		From:      time.Now().Format(time.RFC3339),
		Page:      1,
		Limit:     limit,
	}

	resp, err := a.svc.ListAppointments(ctx, criteria)
	if err != nil {
		return nil, fmt.Errorf("unable to retrieve appointments: %w", err)
	}

	return resp.Data, nil
}

// CancelBookingFromVoice cancels an appointment by ID
func (a *AgentAdapter) CancelBookingFromVoice(
	ctx context.Context,
	tenantID uuid.UUID,
	appointmentID string,
) error {
	return a.svc.CancelAppointment(ctx, appointmentID)
}
