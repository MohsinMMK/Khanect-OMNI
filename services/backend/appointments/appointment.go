// Package appointments provides the appointment domain service.
package appointments

import (
	"fmt"
	"time"

	"github.com/google/uuid"
)

// AppointmentStatus represents the lifecycle state of an appointment.
type AppointmentStatus string

const (
	StatusScheduled AppointmentStatus = "scheduled"
	StatusConfirmed AppointmentStatus = "confirmed"
	StatusCompleted AppointmentStatus = "completed"
	StatusCancelled AppointmentStatus = "cancelled"
	StatusNoShow    AppointmentStatus = "no_show"
)

// validTransitions defines the allowed state machine transitions.
var validTransitions = map[AppointmentStatus][]AppointmentStatus{
	StatusScheduled: {StatusConfirmed, StatusCancelled, StatusNoShow},
	StatusConfirmed: {StatusCompleted, StatusCancelled, StatusNoShow},
	StatusCompleted: {},
	StatusCancelled: {},
	StatusNoShow:    {},
}

// IsValidTransition checks whether a status transition is allowed.
func IsValidTransition(from, to AppointmentStatus) bool {
	allowed, ok := validTransitions[from]
	if !ok {
		return false
	}
	for _, s := range allowed {
		if s == to {
			return true
		}
	}
	return false
}

// IsValidStatus checks if a status string is valid.
func IsValidStatus(s string) bool {
	switch AppointmentStatus(s) {
	case StatusScheduled, StatusConfirmed, StatusCompleted, StatusCancelled, StatusNoShow:
		return true
	}
	return false
}

// Appointment represents an appointment in the system.
type Appointment struct {
	ID              uuid.UUID         `json:"id"`
	TenantID        uuid.UUID         `json:"tenant_id"`
	PatientID       uuid.UUID         `json:"patient_id"`
	ProviderID      uuid.UUID         `json:"provider_id"`
	ScheduledAt     time.Time         `json:"scheduled_at"`
	DurationMinutes int               `json:"duration_minutes"`
	EndsAt          time.Time         `json:"ends_at"`
	Status          AppointmentStatus `json:"status"`
	Reason          *string           `json:"reason,omitempty"`
	Notes           *string           `json:"notes,omitempty"`
	IsRecurring     bool              `json:"is_recurring"`
	SeriesID        *uuid.UUID        `json:"series_id,omitempty"`
	CheckedInAt     *time.Time        `json:"checked_in_at,omitempty"`
	DepartmentID    *string           `json:"department_id,omitempty"`
	CreatedAt       time.Time         `json:"created_at"`
	UpdatedAt       time.Time         `json:"updated_at"`
	CreatedBy       uuid.UUID         `json:"created_by"`
	UpdatedBy       uuid.UUID         `json:"updated_by"`
	IdempotencyKey  *string           `json:"-"`
}

// Validate validates appointment data.
func (a *Appointment) Validate() error {
	if a.PatientID == uuid.Nil {
		return fmt.Errorf("patient_id is required")
	}
	if a.ProviderID == uuid.Nil {
		return fmt.Errorf("provider_id is required")
	}
	if a.ScheduledAt.IsZero() {
		return fmt.Errorf("scheduled_at is required")
	}
	if a.DurationMinutes < 5 || a.DurationMinutes > 480 {
		return fmt.Errorf("duration_minutes must be between 5 and 480")
	}
	if !IsValidStatus(string(a.Status)) {
		return fmt.Errorf("invalid status: %s", a.Status)
	}
	if a.Reason != nil && len(*a.Reason) > 500 {
		return fmt.Errorf("reason must be at most 500 characters")
	}
	if a.Notes != nil && len(*a.Notes) > 2000 {
		return fmt.Errorf("notes must be at most 2000 characters")
	}
	return nil
}

// ComputeEndsAt calculates the end time from scheduled_at + duration.
func (a *Appointment) ComputeEndsAt() {
	a.EndsAt = a.ScheduledAt.Add(time.Duration(a.DurationMinutes) * time.Minute)
}

// IsConflicting checks if two appointments overlap for the same provider.
func (a *Appointment) IsConflicting(other *Appointment) bool {
	if a.ProviderID != other.ProviderID {
		return false
	}
	// Overlap: a starts before other ends AND a ends after other starts
	return a.ScheduledAt.Before(other.EndsAt) && a.EndsAt.After(other.ScheduledAt)
}

// GetTenantID returns the tenant ID for tenant scoping.
func (a *Appointment) GetTenantID() string {
	return a.TenantID.String()
}

// SetTenantID sets the tenant ID.
func (a *Appointment) SetTenantID(tenantID string) {
	a.TenantID = uuid.MustParse(tenantID)
}

// RecurrencePattern defines how a recurring appointment repeats.
type RecurrencePattern struct {
	Pattern     string  `json:"pattern"` // daily, weekly, monthly
	Interval    int     `json:"interval"`
	DaysOfWeek  []int   `json:"days_of_week,omitempty"`
	DayOfMonth  *int    `json:"day_of_month,omitempty"`
	EndDate     *string `json:"end_date,omitempty"`
	Occurrences *int    `json:"occurrences,omitempty"`
}

// Validate validates recurrence pattern.
func (r *RecurrencePattern) Validate() error {
	switch r.Pattern {
	case "daily", "weekly", "monthly":
	default:
		return fmt.Errorf("invalid recurrence pattern: %s", r.Pattern)
	}
	if r.Interval < 1 || r.Interval > 52 {
		return fmt.Errorf("interval must be between 1 and 52")
	}
	for _, d := range r.DaysOfWeek {
		if d < 0 || d > 6 {
			return fmt.Errorf("days_of_week values must be 0-6")
		}
	}
	if r.DayOfMonth != nil && (*r.DayOfMonth < 1 || *r.DayOfMonth > 31) {
		return fmt.Errorf("day_of_month must be between 1 and 31")
	}
	if r.Occurrences != nil && (*r.Occurrences < 1 || *r.Occurrences > 100) {
		return fmt.Errorf("occurrences must be between 1 and 100")
	}
	return nil
}

// TimeSlot represents an availability slot.
type TimeSlot struct {
	StartTime   string `json:"start_time"`
	EndTime     string `json:"end_time"`
	IsAvailable bool   `json:"is_available"`
	Reason      string `json:"reason,omitempty"` // AVAILABLE, BOOKED, BLOCKED, OUTSIDE_HOURS
}

// AvailabilityResponse contains provider availability for a date.
type AvailabilityResponse struct {
	ProviderID   string     `json:"provider_id"`
	Date         string     `json:"date"`
	Slots        []TimeSlot `json:"slots"`
	WorkingHours *struct {
		Start string `json:"start"`
		End   string `json:"end"`
	} `json:"working_hours,omitempty"`
}

// MultiProviderAvailabilityResponse wraps availability results for Encore APIs.
type MultiProviderAvailabilityResponse struct {
	Data  []AvailabilityResponse `json:"data"`
	Total int                    `json:"total"`
}

// CreateAppointmentRequest represents a create request.
type CreateAppointmentRequest struct {
	PatientID       string             `json:"patient_id"`
	ProviderID      string             `json:"provider_id"`
	ScheduledAt     time.Time          `json:"scheduled_at"`
	DurationMinutes int                `json:"duration_minutes"`
	Reason          *string            `json:"reason,omitempty"`
	Notes           *string            `json:"notes,omitempty"`
	Status          *string            `json:"status,omitempty"`
	DepartmentID    *string            `json:"department_id,omitempty"`
	Recurrence      *RecurrencePattern `json:"recurrence,omitempty"`
}

// UpdateAppointmentRequest represents an update request.
type UpdateAppointmentRequest struct {
	ScheduledAt     *time.Time `json:"scheduled_at,omitempty"`
	DurationMinutes *int       `json:"duration_minutes,omitempty"`
	ProviderID      *string    `json:"provider_id,omitempty"`
	Notes           *string    `json:"notes,omitempty"`
	Reason          *string    `json:"reason,omitempty"`
}

// UpdateStatusRequest represents a status change request.
type UpdateStatusRequest struct {
	Status string  `json:"status"`
	Reason *string `json:"reason,omitempty"`
	Notes  *string `json:"notes,omitempty"`
}

// CheckInRequest represents a check-in request.
type CheckInRequest struct {
	CheckedInAt *time.Time `json:"checked_in_at,omitempty"`
	CheckedInBy *string    `json:"checked_in_by,omitempty"`
}

// AppointmentListCriteria defines query filters for listing appointments.
type AppointmentListCriteria struct {
	PatientID    string   `json:"patient_id,omitempty"`
	ProviderID   string   `json:"provider_id,omitempty"`
	Status       []string `json:"status,omitempty"`
	From         string   `json:"from,omitempty"`
	To           string   `json:"to,omitempty"`
	DepartmentID string   `json:"department_id,omitempty"`
	Page         int      `json:"page"`
	Limit        int      `json:"limit"`
}

// AppointmentListResponse represents a paginated list response.
type AppointmentListResponse struct {
	Data       []Appointment `json:"data"`
	Total      int           `json:"total"`
	Page       int           `json:"page"`
	Limit      int           `json:"limit"`
	TotalPages int           `json:"total_pages"`
}

// AvailabilityRequest represents a request for provider availability.
type AvailabilityRequest struct {
	ID   string `json:"id"`
	Date string `json:"date"`
}

// MultiProviderAvailabilityRequest for querying multiple providers.
type MultiProviderAvailabilityRequest struct {
	ProviderIDs  []string `json:"provider_ids,omitempty"`
	DepartmentID *string  `json:"department_id,omitempty"`
	Date         string   `json:"date"`
	Duration     int      `json:"duration,omitempty"`
}

// ScheduleTimelineCriteria defines query filters for timeline.
type ScheduleTimelineCriteria struct {
	From       string   `json:"from"`
	To         string   `json:"to"`
	ProviderID string   `json:"provider_id,omitempty"`
	PatientID  string   `json:"patient_id,omitempty"`
	Status     []string `json:"status,omitempty"`
	Limit      int      `json:"limit"`
	Offset     int      `json:"offset"`
}

// ScheduleTimelineEvent represents a timeline entry.
type ScheduleTimelineEvent struct {
	ID         string    `json:"id"`
	Kind       string    `json:"kind"` // appointment, task
	TenantID   string    `json:"tenant_id"`
	StartsAt   time.Time `json:"starts_at"`
	EndsAt     time.Time `json:"ends_at"`
	Status     string    `json:"status"`
	Title      string    `json:"title"`
	Notes      *string   `json:"notes,omitempty"`
	PatientID  *string   `json:"patient_id,omitempty"`
	ProviderID *string   `json:"provider_id,omitempty"`
	AssigneeID *string   `json:"assignee_id,omitempty"`
}

// ScheduleTimelineResponse wraps timeline events with pagination.
type ScheduleTimelineResponse struct {
	Data   []ScheduleTimelineEvent `json:"data"`
	Total  int                     `json:"total"`
	From   string                  `json:"from"`
	To     string                  `json:"to"`
	Limit  int                     `json:"limit"`
	Offset int                     `json:"offset"`
}

// RecurringSeriesResponse returns all appointments in a series.
type RecurringSeriesResponse struct {
	SeriesID          string            `json:"series_id"`
	Recurrence        RecurrencePattern `json:"recurrence"`
	Appointments      []Appointment     `json:"appointments"`
	TotalAppointments int               `json:"total_appointments"`
}

// CancelSeriesRequest for cancelling recurring series.
type CancelSeriesRequest struct {
	CancelOption string  `json:"cancel_option"` // this_only, this_and_following, all
	Reason       *string `json:"reason,omitempty"`
}

// StatusChange records a status transition for audit.
type StatusChange struct {
	Status         string    `json:"status"`
	PreviousStatus string    `json:"previous_status,omitempty"`
	ChangedAt      time.Time `json:"changed_at"`
	ChangedBy      string    `json:"changed_by"`
	Reason         *string   `json:"reason,omitempty"`
}
