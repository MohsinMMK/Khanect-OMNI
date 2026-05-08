package agent

import (
	"context"
	"crypto/sha1"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"backend/appointments"
	"encore.dev/beta/errs"
	"github.com/google/uuid"
	"golang.org/x/text/cases"
	"golang.org/x/text/language"
)

const bookingConfirmationTTL = 30 * time.Minute

// AppointmentService defines the interface for appointment operations
type AppointmentService interface {
	GetSlots(ctx context.Context, req *SlotsRequest) ([]SlotInfo, error)
	Create(ctx context.Context, req *BookingRequest) (*appointments.Appointment, error)
	Cancel(ctx context.Context, appointmentID string) error
	Get(ctx context.Context, appointmentID string) (*appointments.Appointment, error)
	Reschedule(ctx context.Context, req *RescheduleRequest) (*appointments.Appointment, error)
	ListByPatient(ctx context.Context, patientID string, statuses []string) (*appointments.AppointmentListResponse, error)
	// Internal methods used by adapter implementations
	GetProviderAvailability(ctx context.Context, req *appointments.AvailabilityRequest) (*appointments.AvailabilityResponse, error)
	CreateAppointment(ctx context.Context, req *appointments.CreateAppointmentRequest) (*appointments.Appointment, error)
	CancelAppointment(ctx context.Context, appointmentID string) error
	GetAppointment(ctx context.Context, appointmentID string) (*appointments.Appointment, error)
	UpdateAppointment(ctx context.Context, appointmentID string, req *appointments.UpdateAppointmentRequest) (*appointments.Appointment, error)
	ListAppointments(ctx context.Context, criteria *appointments.AppointmentListCriteria) (*appointments.AppointmentListResponse, error)
}

// AppointmentAdapter wraps the appointments service for agent use
type AppointmentAdapter struct {
	svc AppointmentService
}

// NewAppointmentAdapter creates a new appointment adapter with the given service
// If svc is nil, methods will return an error indicating the service is not configured
func NewAppointmentAdapter(svc AppointmentService) *AppointmentAdapter {
	return &AppointmentAdapter{svc: svc}
}

func (a *AppointmentAdapter) GetSlots(ctx context.Context, req *SlotsRequest) ([]SlotInfo, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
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

	availability, err := a.svc.GetProviderAvailability(ctx, &appointments.AvailabilityRequest{ID: req.DoctorID, Date: date})
	if err != nil {
		return nil, err
	}
	availability.Date = date
	return mapAvailabilityToSlots(availability, req.Department, duration), nil
}

func (a *AppointmentAdapter) Create(ctx context.Context, req *BookingRequest) (*appointments.Appointment, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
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
	return a.svc.CreateAppointment(ctx, payload)
}

func (a *AppointmentAdapter) Cancel(ctx context.Context, appointmentID string) error {
	if a.svc == nil {
		return fmt.Errorf("appointment service not configured")
	}
	return a.svc.CancelAppointment(ctx, appointmentID)
}

func (a *AppointmentAdapter) Get(ctx context.Context, appointmentID string) (*appointments.Appointment, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
	return a.svc.GetAppointment(ctx, appointmentID)
}

func (a *AppointmentAdapter) Reschedule(ctx context.Context, req *RescheduleRequest) (*appointments.Appointment, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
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
	return a.svc.UpdateAppointment(ctx, req.AppointmentID, updateReq)
}

func (a *AppointmentAdapter) ListByPatient(ctx context.Context, patientID string, statuses []string) (*appointments.AppointmentListResponse, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
	criteria := &appointments.AppointmentListCriteria{
		PatientID: patientID,
		Status:    statuses,
		Page:      1,
		Limit:     50,
	}
	return a.svc.ListAppointments(ctx, criteria)
}

// Raw service methods for interface compliance

func (a *AppointmentAdapter) GetProviderAvailability(ctx context.Context, req *appointments.AvailabilityRequest) (*appointments.AvailabilityResponse, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
	return a.svc.GetProviderAvailability(ctx, req)
}

func (a *AppointmentAdapter) CreateAppointment(ctx context.Context, req *appointments.CreateAppointmentRequest) (*appointments.Appointment, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
	return a.svc.CreateAppointment(ctx, req)
}

func (a *AppointmentAdapter) CancelAppointment(ctx context.Context, appointmentID string) error {
	if a.svc == nil {
		return fmt.Errorf("appointment service not configured")
	}
	return a.svc.CancelAppointment(ctx, appointmentID)
}

func (a *AppointmentAdapter) GetAppointment(ctx context.Context, appointmentID string) (*appointments.Appointment, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
	return a.svc.GetAppointment(ctx, appointmentID)
}

func (a *AppointmentAdapter) UpdateAppointment(ctx context.Context, appointmentID string, req *appointments.UpdateAppointmentRequest) (*appointments.Appointment, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
	return a.svc.UpdateAppointment(ctx, appointmentID, req)
}

func (a *AppointmentAdapter) ListAppointments(ctx context.Context, criteria *appointments.AppointmentListCriteria) (*appointments.AppointmentListResponse, error) {
	if a.svc == nil {
		return nil, fmt.Errorf("appointment service not configured")
	}
	return a.svc.ListAppointments(ctx, criteria)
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
	return &BookingResponse{
		Status:            "pending_confirmation",
		ConfirmationToken: token,
		Draft: &BookingDraft{
			PatientID:       patientID,
			DoctorID:        slot.DoctorID,
			DoctorName:      slot.DoctorName,
			Department:      slot.Department,
			ScheduledAt:     slot.StartTime,
			DurationMinutes: slot.DurationMinutes,
			Reason:          reason,
			Status:          "draft",
		},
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
			Details: &BookingDetails{
				ScheduledAt:     appt.ScheduledAt.Format(time.RFC3339),
				DurationMinutes: appt.DurationMinutes,
				ProviderID:      appt.ProviderID.String(),
			},
		}, nil
	default:
		return nil, fmt.Errorf("unsupported booking confirmation action: %s", confirmation.Action)
	}
}

func buildBookedResponse(appt *appointments.Appointment) *BookingResponse {
	details := &BookingDetails{
		Status:          string(appt.Status),
		ScheduledAt:     appt.ScheduledAt.Format(time.RFC3339),
		DurationMinutes: appt.DurationMinutes,
		ProviderID:      appt.ProviderID.String(),
	}
	if appt.DepartmentID != nil {
		details.DepartmentID = *appt.DepartmentID
	}

	return &BookingResponse{
		Status:        "booked",
		AppointmentID: appt.ID.String(),
		Message:       "Appointment booked successfully.",
		Details:       details,
	}
}

func buildCancelledResponse(appointmentID string) *BookingResponse {
	return &BookingResponse{
		Status:        "cancelled",
		AppointmentID: appointmentID,
		Message:       "Appointment cancelled successfully.",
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
		return "Dr. " + cases.Title(language.English).String(strings.ReplaceAll(strings.TrimSpace(department), "_", " ")) + " Specialist"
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
