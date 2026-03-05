package agent

import (
	"context"
	"crypto/sha1"
	"encoding/json"
	"encoding/hex"
	"fmt"
	"strings"
	"time"

	"backend/appointments"
	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

const bookingConfirmationTTL = 30 * time.Minute

type AppointmentService interface {
	GetSlots(ctx context.Context, req *SlotsRequest) ([]SlotInfo, error)
	Create(ctx context.Context, req *BookingRequest) (*appointments.Appointment, error)
	Cancel(ctx context.Context, appointmentID string) error
	Get(ctx context.Context, appointmentID string) (*appointments.Appointment, error)
	Reschedule(ctx context.Context, req *RescheduleRequest) (*appointments.Appointment, error)
	ListByPatient(ctx context.Context, patientID string, statuses []string) (*appointments.AppointmentListResponse, error)
}

type AppointmentAdapter struct{}

func NewAppointmentAdapter() *AppointmentAdapter {
	return &AppointmentAdapter{}
}

func (a *AppointmentAdapter) GetSlots(ctx context.Context, req *SlotsRequest) ([]SlotInfo, error) {
	date := strings.TrimSpace(req.Date)
	if date == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "date is required"}
	}
	if _, err := time.Parse("2006-01-02", date); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid date format. Use ISO format (YYYY-MM-DD)."}
	}

	duration := req.DurationMinutes
	if duration <= 0 {
		duration = 30
	}

	if strings.TrimSpace(req.DoctorID) == "" {
		return syntheticDepartmentSlots(req.Department, date, duration), nil
	}

	availability, err := appointments.GetProviderAvailability(ctx, req.DoctorID)
	if err != nil {
		return nil, err
	}
	availability.Date = date
	return mapAvailabilityToSlots(availability, req.Department, duration), nil
}

func (a *AppointmentAdapter) Create(ctx context.Context, req *BookingRequest) (*appointments.Appointment, error) {
	scheduledAt, err := time.Parse(time.RFC3339, req.Slot.StartTime)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "slot.start_time must be RFC3339"}
	}

	payload := &appointments.CreateAppointmentRequest{
		PatientID:       req.PatientID,
		ProviderID:      req.Slot.DoctorID,
		ScheduledAt:     scheduledAt,
		DurationMinutes: req.Slot.DurationMinutes,
		Reason:          stringPtr(req.Reason),
		Notes:           req.Notes,
		DepartmentID:    stringPtr(req.Slot.Department),
	}
	return appointments.CreateAppointment(ctx, payload)
}

func (a *AppointmentAdapter) Cancel(ctx context.Context, appointmentID string) error {
	return appointments.CancelAppointment(ctx, appointmentID)
}

func (a *AppointmentAdapter) Get(ctx context.Context, appointmentID string) (*appointments.Appointment, error) {
	return appointments.GetAppointment(ctx, appointmentID)
}

func (a *AppointmentAdapter) Reschedule(ctx context.Context, req *RescheduleRequest) (*appointments.Appointment, error) {
	scheduledAt, err := time.Parse(time.RFC3339, req.NewSlot.StartTime)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "new_slot.start_time must be RFC3339"}
	}
	duration := req.NewSlot.DurationMinutes
	providerID := req.NewSlot.DoctorID
	updateReq := &appointments.UpdateAppointmentRequest{
		ScheduledAt:     &scheduledAt,
		DurationMinutes: &duration,
		ProviderID:      &providerID,
	}
	return appointments.UpdateAppointment(ctx, req.AppointmentID, updateReq)
}

func (a *AppointmentAdapter) ListByPatient(ctx context.Context, patientID string, statuses []string) (*appointments.AppointmentListResponse, error) {
	criteria := &appointments.AppointmentListCriteria{
		PatientID: patientID,
		Status:    statuses,
		Page:      1,
		Limit:     50,
	}
	return appointments.ListAppointments(ctx, criteria)
}

func mapAvailabilityToSlots(availability *appointments.AvailabilityResponse, department string, duration int) []SlotInfo {
	slots := make([]SlotInfo, 0, len(availability.Slots))
	for _, slot := range availability.Slots {
		if !slot.IsAvailable {
			continue
		}
		slots = append(slots, SlotInfo{
			SlotID:          slotIDFrom(availability.ProviderID, availability.Date, slot.StartTime, slot.EndTime),
			DoctorID:        availability.ProviderID,
			DoctorName:      doctorNameFrom(availability.ProviderID, department),
			Department:      department,
			StartTime:       toRFC3339(availability.Date, slot.StartTime),
			EndTime:         toRFC3339(availability.Date, slot.EndTime),
			DurationMinutes: duration,
			Date:            availability.Date,
		})
	}
	return slots
}

func syntheticDepartmentSlots(department, date string, duration int) []SlotInfo {
	doctorID := syntheticProviderID(department)
	doctorName := doctorNameFrom(doctorID, department)
	starts := []string{"09:00", "09:30", "10:00", "10:30"}
	slots := make([]SlotInfo, 0, len(starts))
	for _, start := range starts {
		end := timeFromClock(start).Add(time.Duration(duration) * time.Minute).Format("15:04")
		slots = append(slots, SlotInfo{
			SlotID:          slotIDFrom(doctorID, date, start, end),
			DoctorID:        doctorID,
			DoctorName:      doctorName,
			Department:      department,
			StartTime:       toRFC3339(date, start),
			EndTime:         toRFC3339(date, end),
			DurationMinutes: duration,
			Date:            date,
		})
	}
	return slots
}

func buildPendingBookingResponse(patientID string, slot SlotInfo, reason, token string) *BookingResponse {
	draft := map[string]any{
		"patient_id":       patientID,
		"doctor_id":        slot.DoctorID,
		"doctor_name":      slot.DoctorName,
		"department":       slot.Department,
		"scheduled_at":     slot.StartTime,
		"duration_minutes": slot.DurationMinutes,
		"reason":           reason,
		"status":           "draft",
	}

	return &BookingResponse{
		Status:            "pending_confirmation",
		ConfirmationToken: token,
		Draft:             draft,
		Message: fmt.Sprintf(
			"Please confirm your appointment with %s on %s for %s. Reply with CONFIRM and token %s to proceed.",
			slot.DoctorName,
			slot.StartTime,
			reason,
			token,
		),
	}
}

func buildCreateBookingConfirmation(identity *Identity, req *BookingRequest) (*BookingConfirmation, *BookingResponse, error) {
	tenantID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, nil, fmt.Errorf("tenant id must be a UUID")
	}

	payload, err := json.Marshal(req)
	if err != nil {
		return nil, nil, fmt.Errorf("marshal booking confirmation payload: %w", err)
	}

	now := time.Now().UTC()
	token := generateConfirmationToken()
	confirmation := &BookingConfirmation{
		ID:        uuid.New(),
		Token:     token,
		TenantID:  tenantID,
		UserID:    identity.UserID,
		Action:    BookingConfirmationActionCreate,
		Payload:   payload,
		Status:    BookingConfirmationStatusPending,
		ExpiresAt: now.Add(bookingConfirmationTTL),
		CreatedAt: now,
		UpdatedAt: now,
	}

	return confirmation, buildPendingBookingResponse(req.PatientID, req.Slot, req.Reason, token), nil
}

func buildRescheduleBookingConfirmation(identity *Identity, req *RescheduleRequest) (*BookingConfirmation, error) {
	tenantID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, fmt.Errorf("tenant id must be a UUID")
	}

	payload, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("marshal reschedule confirmation payload: %w", err)
	}

	now := time.Now().UTC()
	appointmentID := req.AppointmentID
	return &BookingConfirmation{
		ID:            uuid.New(),
		Token:         generateConfirmationToken(),
		TenantID:      tenantID,
		UserID:        identity.UserID,
		Action:        BookingConfirmationActionReschedule,
		AppointmentID: &appointmentID,
		Payload:       payload,
		Status:        BookingConfirmationStatusPending,
		ExpiresAt:     now.Add(bookingConfirmationTTL),
		CreatedAt:     now,
		UpdatedAt:     now,
	}, nil
}

func executeBookingConfirmation(ctx context.Context, service AppointmentService, confirmation *BookingConfirmation) (*BookingResponse, error) {
	switch confirmation.Action {
	case BookingConfirmationActionCreate:
		var req BookingRequest
		if err := json.Unmarshal(confirmation.Payload, &req); err != nil {
			return nil, fmt.Errorf("decode create confirmation payload: %w", err)
		}
		appt, err := service.Create(ctx, &req)
		if err != nil {
			return nil, err
		}
		return buildBookedResponse(appt), nil
	case BookingConfirmationActionReschedule:
		var req RescheduleRequest
		if err := json.Unmarshal(confirmation.Payload, &req); err != nil {
			return nil, fmt.Errorf("decode reschedule confirmation payload: %w", err)
		}
		appt, err := service.Reschedule(ctx, &req)
		if err != nil {
			return nil, err
		}
		return &BookingResponse{
			Status:        "booked",
			AppointmentID: appt.ID.String(),
			Message:       "Appointment rescheduled successfully.",
			Details: map[string]any{
				"scheduled_at":     appt.ScheduledAt.Format(time.RFC3339),
				"duration_minutes": appt.DurationMinutes,
				"provider_id":      appt.ProviderID.String(),
			},
		}, nil
	default:
		return nil, fmt.Errorf("unsupported booking confirmation action: %s", confirmation.Action)
	}
}

func buildBookedResponse(appt *appointments.Appointment) *BookingResponse {
	details := map[string]any{
		"status":           string(appt.Status),
		"scheduled_at":     appt.ScheduledAt.Format(time.RFC3339),
		"duration_minutes": appt.DurationMinutes,
		"provider_id":      appt.ProviderID.String(),
	}
	if appt.DepartmentID != nil {
		details["department_id"] = *appt.DepartmentID
	}

	return &BookingResponse{
		Status:        "booked",
		AppointmentID: appt.ID.String(),
		Message:       "Appointment booked successfully.",
		Details:       details,
	}
}

func buildCancelledResponse(appointmentID string) map[string]any {
	return map[string]any{
		"status":         "cancelled",
		"appointment_id": appointmentID,
	}
}

func mapAppointmentsForList(appts []appointments.Appointment) []map[string]any {
	result := make([]map[string]any, 0, len(appts))
	for _, appt := range appts {
		item := map[string]any{
			"id":               appt.ID.String(),
			"patient_id":       appt.PatientID.String(),
			"provider_id":      appt.ProviderID.String(),
			"scheduled_at":     appt.ScheduledAt.Format(time.RFC3339),
			"duration_minutes": appt.DurationMinutes,
			"status":           string(appt.Status),
		}
		if appt.Reason != nil {
			item["reason"] = *appt.Reason
		}
		if appt.Notes != nil {
			item["notes"] = *appt.Notes
		}
		if appt.DepartmentID != nil {
			item["department_id"] = *appt.DepartmentID
		}
		result = append(result, item)
	}
	return result
}

func syntheticProviderID(department string) string {
	hash := sha1.Sum([]byte(strings.ToLower(strings.TrimSpace(department))))
	var id [16]byte
	copy(id[:], hash[:16])
	return uuid.UUID(id).String()
}

func generateConfirmationToken() string {
	return uuid.NewString()
}

func boolValue(value *bool, fallback bool) bool {
	if value == nil {
		return fallback
	}
	return *value
}

func stringPtr(value string) *string {
	if strings.TrimSpace(value) == "" {
		return nil
	}
	return &value
}

func slotIDFrom(providerID, date, start, end string) string {
	raw := sha1.Sum([]byte(providerID + "|" + date + "|" + start + "|" + end))
	return hex.EncodeToString(raw[:8])
}

func doctorNameFrom(providerID, department string) string {
	if strings.TrimSpace(department) != "" {
		return "Dr. " + strings.Title(strings.ReplaceAll(strings.TrimSpace(department), "_", " ")) + " Specialist"
	}
	return "Dr. " + providerID
}

func toRFC3339(date, clock string) string {
	if date == "" {
		date = time.Now().UTC().Format("2006-01-02")
	}
	return fmt.Sprintf("%sT%s:00Z", date, clock)
}

func timeFromClock(clock string) time.Time {
	parsed, err := time.Parse("15:04", clock)
	if err != nil {
		return time.Date(2000, 1, 1, 9, 0, 0, 0, time.UTC)
	}
	return parsed
}
