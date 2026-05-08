// Package appointments provides the appointment service implementation.
package appointments

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	"backend/rbac"
	"backend/tenant"

	bauth "backend/auth"
)

// Service provides appointment operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbAppointments = sqldb.NewDatabase("appointments", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the appointments service with its database.
func initService() (*Service, error) {
	return &Service{
		db:     dbAppointments,
		logger: auditlog.NewLogger(dbAppointments),
	}, nil
}

// CreateAppointment creates a new appointment with conflict detection.
//
//encore:api method=POST path=/appointments
func (s *Service) CreateAppointment(ctx context.Context, req *CreateAppointmentRequest) (*Appointment, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patientID, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}
	providerID, err := uuid.Parse(req.ProviderID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid provider_id"}
	}

	status := StatusScheduled
	if req.Status != nil && *req.Status == "confirmed" {
		status = StatusConfirmed
	}

	appt := &Appointment{
		ID:              uuid.New(),
		TenantID:        tenantID,
		PatientID:       patientID,
		ProviderID:      providerID,
		ScheduledAt:     req.ScheduledAt,
		DurationMinutes: req.DurationMinutes,
		Status:          status,
		Reason:          req.Reason,
		Notes:           req.Notes,
		DepartmentID:    req.DepartmentID,
		IsRecurring:     req.Recurrence != nil,
		CreatedAt:       time.Now(),
		UpdatedAt:       time.Now(),
		CreatedBy:       getUserID(ctx),
		UpdatedBy:       getUserID(ctx),
	}
	appt.ComputeEndsAt()

	if err := appt.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	if req.Recurrence != nil {
		if err := req.Recurrence.Validate(); err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
		}
		seriesID := uuid.New()
		appt.SeriesID = &seriesID
	}

	// Check for conflicts using SELECT FOR UPDATE within a transaction
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	// Lock the provider's overlapping time range to prevent double-booking
	var conflictID uuid.UUID
	conflictQuery := `
		SELECT id FROM appointments
		WHERE tenant_id = $1
			AND provider_id = $2
			AND status NOT IN ('cancelled')
			AND scheduled_at < $4
			AND ends_at > $3
		LIMIT 1
		FOR UPDATE
	`
	err = tx.QueryRow(ctx, conflictQuery, tenantID, providerID, appt.ScheduledAt, appt.EndsAt).Scan(&conflictID)
	if err == nil {
		return nil, &errs.Error{
			Code:    errs.AlreadyExists,
			Message: fmt.Sprintf("scheduling conflict with appointment %s", conflictID),
		}
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("failed to check conflicts: %w", err)
	}

	// Insert appointment
	insertQuery := `
		INSERT INTO appointments (
			id, tenant_id, patient_id, provider_id, scheduled_at, duration_minutes,
			ends_at, status, reason, notes, is_recurring, series_id, department_id,
			created_at, updated_at, created_by, updated_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
	`
	_, err = tx.Exec(ctx, insertQuery,
		appt.ID, appt.TenantID, appt.PatientID, appt.ProviderID,
		appt.ScheduledAt, appt.DurationMinutes, appt.EndsAt, appt.Status,
		appt.Reason, appt.Notes, appt.IsRecurring, appt.SeriesID,
		appt.DepartmentID, appt.CreatedAt, appt.UpdatedAt,
		appt.CreatedBy, appt.UpdatedBy,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create appointment: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit: %w", err)
	}

	s.auditLog(ctx, "APPOINTMENT_CREATED", "appointment", appt.ID, nil, appt)
	return appt, nil
}

// GetAppointment retrieves an appointment by ID.
//
//encore:api method=GET path=/appointments/:id
func (s *Service) GetAppointment(ctx context.Context, id string) (*Appointment, error) {
	apptID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid appointment ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	appt, err := s.getByID(ctx, tenantID, apptID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "appointment not found"}
		}
		return nil, err
	}

	uc, ok := bauth.UserContextFrom(ctx)
	if ok {
		role := rbac.ParseRole(uc.Role)
		if role == rbac.RolePatient && appt.PatientID != getUserID(ctx) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "appointment not found"}
		}
	}

	return appt, nil
}

// UpdateAppointment updates an appointment (reschedule, update notes, etc.).
//
//encore:api method=PATCH path=/appointments/:id
func (s *Service) UpdateAppointment(ctx context.Context, id string, req *UpdateAppointmentRequest) (*Appointment, error) {
	apptID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid appointment ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.getByID(ctx, tenantID, apptID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "appointment not found"}
		}
		return nil, err
	}

	updated := *old
	if req.ScheduledAt != nil {
		updated.ScheduledAt = *req.ScheduledAt
	}
	if req.DurationMinutes != nil {
		updated.DurationMinutes = *req.DurationMinutes
	}
	if req.ProviderID != nil {
		pid, err := uuid.Parse(*req.ProviderID)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid provider_id"}
		}
		updated.ProviderID = pid
	}
	if req.Notes != nil {
		updated.Notes = req.Notes
	}
	if req.Reason != nil {
		updated.Reason = req.Reason
	}
	updated.UpdatedAt = time.Now()
	updated.UpdatedBy = getUserID(ctx)
	updated.ComputeEndsAt()

	if err := updated.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	// If time or provider changed, re-check conflicts
	if req.ScheduledAt != nil || req.DurationMinutes != nil || req.ProviderID != nil {
		tx, err := s.db.Begin(ctx)
		if err != nil {
			return nil, fmt.Errorf("failed to begin transaction: %w", err)
		}
		defer tx.Rollback()

		var conflictID uuid.UUID
		conflictQuery := `
			SELECT id FROM appointments
			WHERE tenant_id = $1
				AND provider_id = $2
				AND id != $3
				AND status NOT IN ('cancelled')
				AND scheduled_at < $5
				AND ends_at > $4
			LIMIT 1
			FOR UPDATE
		`
		err = tx.QueryRow(ctx, conflictQuery, tenantID, updated.ProviderID, apptID, updated.ScheduledAt, updated.EndsAt).Scan(&conflictID)
		if err == nil {
			return nil, &errs.Error{
				Code:    errs.AlreadyExists,
				Message: fmt.Sprintf("scheduling conflict with appointment %s", conflictID),
			}
		}
		if !errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("failed to check conflicts: %w", err)
		}

		updateQuery := `
			UPDATE appointments SET
				scheduled_at=$1, duration_minutes=$2, ends_at=$3, provider_id=$4,
				reason=$5, notes=$6, updated_at=$7, updated_by=$8
			WHERE id=$9 AND tenant_id=$10
		`
		_, err = tx.Exec(ctx, updateQuery,
			updated.ScheduledAt, updated.DurationMinutes, updated.EndsAt, updated.ProviderID,
			updated.Reason, updated.Notes, updated.UpdatedAt, updated.UpdatedBy,
			apptID, tenantID,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to update appointment: %w", err)
		}

		if err := tx.Commit(); err != nil {
			return nil, fmt.Errorf("failed to commit: %w", err)
		}
	} else {
		updateQuery := `
			UPDATE appointments SET
				reason=$1, notes=$2, updated_at=$3, updated_by=$4
			WHERE id=$5 AND tenant_id=$6
		`
		_, err = s.db.Exec(ctx, updateQuery,
			updated.Reason, updated.Notes, updated.UpdatedAt, updated.UpdatedBy,
			apptID, tenantID,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to update appointment: %w", err)
		}
	}

	s.auditLog(ctx, "APPOINTMENT_UPDATED", "appointment", apptID, old, &updated)
	return &updated, nil
}

// CancelAppointment soft-cancels an appointment.
//
//encore:api method=DELETE path=/appointments/:id
func (s *Service) CancelAppointment(ctx context.Context, id string) error {
	apptID, err := uuid.Parse(id)
	if err != nil {
		return &errs.Error{Code: errs.InvalidArgument, Message: "invalid appointment ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return err
	}

	old, err := s.getByID(ctx, tenantID, apptID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &errs.Error{Code: errs.NotFound, Message: "appointment not found"}
		}
		return err
	}

	uc, ok := bauth.UserContextFrom(ctx)
	if ok {
		role := rbac.ParseRole(uc.Role)
		if role == rbac.RolePatient {
			if time.Until(old.ScheduledAt) < 2*time.Hour {
				return &errs.Error{
					Code:    errs.FailedPrecondition,
					Message: "Cancellation window closed. Appointments can only be cancelled more than 2 hours in advance.",
				}
			}
		}
	}

	query := `
		UPDATE appointments SET status=$1, updated_at=$2, updated_by=$3
		WHERE id=$4 AND tenant_id=$5
	`
	_, err = s.db.Exec(ctx, query,
		StatusCancelled, time.Now(), getUserID(ctx), apptID, tenantID,
	)
	if err != nil {
		return fmt.Errorf("failed to cancel appointment: %w", err)
	}

	s.auditLog(ctx, "APPOINTMENT_CANCELLED", "appointment", apptID, old, nil)
	return nil
}

// UpdateStatus changes appointment status with state machine validation.
//
//encore:api method=PATCH path=/appointments/:id/status
func (s *Service) UpdateStatus(ctx context.Context, id string, req *UpdateStatusRequest) (*Appointment, error) {
	apptID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid appointment ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if !IsValidStatus(req.Status) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid status"}
	}

	old, err := s.getByID(ctx, tenantID, apptID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "appointment not found"}
		}
		return nil, err
	}

	newStatus := AppointmentStatus(req.Status)
	if !IsValidTransition(old.Status, newStatus) {
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: fmt.Sprintf("invalid status transition from %s to %s", old.Status, newStatus),
		}
	}

	now := time.Now()
	query := `
		UPDATE appointments SET status=$1, updated_at=$2, updated_by=$3
		WHERE id=$4 AND tenant_id=$5
	`
	_, err = s.db.Exec(ctx, query, newStatus, now, getUserID(ctx), apptID, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to update status: %w", err)
	}

	updated := *old
	updated.Status = newStatus
	updated.UpdatedAt = now
	updated.UpdatedBy = getUserID(ctx)

	s.auditLog(ctx, "APPOINTMENT_STATUS_CHANGED", "appointment", apptID, old, &updated)
	return &updated, nil
}

// CheckIn records patient check-in for an appointment.
//
//encore:api method=POST path=/appointments/:id/check-in
func (s *Service) CheckIn(ctx context.Context, id string, req *CheckInRequest) (*Appointment, error) {
	apptID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid appointment ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.getByID(ctx, tenantID, apptID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "appointment not found"}
		}
		return nil, err
	}

	checkedInAt := time.Now()
	if req != nil && req.CheckedInAt != nil {
		checkedInAt = *req.CheckedInAt
	}

	query := `
		UPDATE appointments SET checked_in_at=$1, updated_at=$2, updated_by=$3
		WHERE id=$4 AND tenant_id=$5
	`
	now := time.Now()
	_, err = s.db.Exec(ctx, query, checkedInAt, now, getUserID(ctx), apptID, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to check in: %w", err)
	}

	updated := *old
	updated.CheckedInAt = &checkedInAt
	updated.UpdatedAt = now
	updated.UpdatedBy = getUserID(ctx)

	s.auditLog(ctx, "APPOINTMENT_CHECKED_IN", "appointment", apptID, old, &updated)
	return &updated, nil
}

// ListAppointments returns a filtered, paginated list of appointments.
//
//encore:api method=GET path=/appointments
func (s *Service) ListAppointments(ctx context.Context, criteria *AppointmentListCriteria) (*AppointmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	uc, ok := bauth.UserContextFrom(ctx)
	if ok {
		role := rbac.ParseRole(uc.Role)
		if role == rbac.RolePatient && criteria.PatientID == "" {
			return nil, &errs.Error{Code: errs.PermissionDenied, Message: "patient must filter by their own patient_id"}
		}
	}

	if criteria == nil {
		criteria = &AppointmentListCriteria{Page: 1, Limit: 50}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, patient_id, provider_id, scheduled_at, duration_minutes,
			ends_at, status, reason, notes, is_recurring, series_id, department_id,
			checked_in_at, created_at, updated_at, created_by, updated_by
		FROM appointments
		WHERE tenant_id = $1
	`
	args := []any{tenantID}
	argN := 1

	if criteria.PatientID != "" {
		argN++
		query += fmt.Sprintf(" AND patient_id = $%d", argN)
		args = append(args, criteria.PatientID)
	}
	if criteria.ProviderID != "" {
		argN++
		query += fmt.Sprintf(" AND provider_id = $%d", argN)
		args = append(args, criteria.ProviderID)
	}
	if criteria.DepartmentID != "" {
		argN++
		query += fmt.Sprintf(" AND department_id = $%d", argN)
		args = append(args, criteria.DepartmentID)
	}
	if len(criteria.Status) > 0 {
		argN++
		query += fmt.Sprintf(" AND status = ANY($%d)", argN)
		args = append(args, criteria.Status)
	}
	if criteria.From != "" {
		argN++
		query += fmt.Sprintf(" AND scheduled_at >= $%d", argN)
		args = append(args, criteria.From)
	}
	if criteria.To != "" {
		argN++
		query += fmt.Sprintf(" AND scheduled_at <= $%d", argN)
		args = append(args, criteria.To)
	}

	query += fmt.Sprintf(" ORDER BY scheduled_at ASC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list appointments: %w", err)
	}
	defer rows.Close()

	var appointments []Appointment
	for rows.Next() {
		var a Appointment
		err := rows.Scan(
			&a.ID, &a.TenantID, &a.PatientID, &a.ProviderID, &a.ScheduledAt,
			&a.DurationMinutes, &a.EndsAt, &a.Status, &a.Reason, &a.Notes,
			&a.IsRecurring, &a.SeriesID, &a.DepartmentID, &a.CheckedInAt,
			&a.CreatedAt, &a.UpdatedAt, &a.CreatedBy, &a.UpdatedBy,
		)
		if err != nil {
			return nil, err
		}
		appointments = append(appointments, a)
	}

	// Count total with same filters
	countQuery := "SELECT COUNT(*) FROM appointments WHERE tenant_id = $1"
	countArgs := []any{tenantID}
	countArgN := 1

	if criteria.PatientID != "" {
		countArgN++
		countQuery += fmt.Sprintf(" AND patient_id = $%d", countArgN)
		countArgs = append(countArgs, criteria.PatientID)
	}
	if criteria.ProviderID != "" {
		countArgN++
		countQuery += fmt.Sprintf(" AND provider_id = $%d", countArgN)
		countArgs = append(countArgs, criteria.ProviderID)
	}
	if criteria.DepartmentID != "" {
		countArgN++
		countQuery += fmt.Sprintf(" AND department_id = $%d", countArgN)
		countArgs = append(countArgs, criteria.DepartmentID)
	}
	if len(criteria.Status) > 0 {
		countArgN++
		countQuery += fmt.Sprintf(" AND status = ANY($%d)", countArgN)
		countArgs = append(countArgs, criteria.Status)
	}
	if criteria.From != "" {
		countArgN++
		countQuery += fmt.Sprintf(" AND scheduled_at >= $%d", countArgN)
		countArgs = append(countArgs, criteria.From)
	}
	if criteria.To != "" {
		countArgN++
		countQuery += fmt.Sprintf(" AND scheduled_at <= $%d", countArgN)
		countArgs = append(countArgs, criteria.To)
	}

	var total int
	err = s.db.QueryRow(ctx, countQuery, countArgs...).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &AppointmentListResponse{
		Data:       appointments,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// GetProviderAvailability returns available time slots for a provider on a date.
//
//encore:api method=GET path=/availability/providers
func (s *Service) GetProviderAvailability(ctx context.Context, req *AvailabilityRequest) (*AvailabilityResponse, error) {
	providerID, err := uuid.Parse(req.ID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid provider ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Default working hours: 09:00-17:00, slot duration: 30 min
	// In production, these would come from provider configuration
	workStart := 9
	workEnd := 17
	slotDuration := 30

	// Parse date from query; default to today if not provided
	date := time.Now().Truncate(24 * time.Hour)
	if req.Date != "" {
		parsedDate, err := time.Parse("2006-01-02", req.Date)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid date format, expected YYYY-MM-DD"}
		}
		date = parsedDate
	}

	// Get booked appointments for this provider on this date
	dayStart := time.Date(date.Year(), date.Month(), date.Day(), workStart, 0, 0, 0, time.UTC)
	dayEnd := time.Date(date.Year(), date.Month(), date.Day(), workEnd, 0, 0, 0, time.UTC)

	query := `
		SELECT scheduled_at, ends_at FROM appointments
		WHERE tenant_id = $1 AND provider_id = $2
			AND status NOT IN ('cancelled')
			AND scheduled_at >= $3 AND scheduled_at < $4
		ORDER BY scheduled_at
	`
	rows, err := s.db.Query(ctx, query, tenantID, providerID, dayStart, dayEnd)
	if err != nil {
		return nil, fmt.Errorf("failed to query booked slots: %w", err)
	}
	defer rows.Close()

	type bookedSlot struct{ start, end time.Time }
	var booked []bookedSlot
	for rows.Next() {
		var b bookedSlot
		if err := rows.Scan(&b.start, &b.end); err != nil {
			return nil, err
		}
		booked = append(booked, b)
	}

	// Generate slots
	var slots []TimeSlot
	for t := dayStart; t.Before(dayEnd); t = t.Add(time.Duration(slotDuration) * time.Minute) {
		slotEnd := t.Add(time.Duration(slotDuration) * time.Minute)
		available := true
		reason := "AVAILABLE"

		for _, b := range booked {
			if t.Before(b.end) && slotEnd.After(b.start) {
				available = false
				reason = "BOOKED"
				break
			}
		}

		slots = append(slots, TimeSlot{
			StartTime:   t.Format("15:04"),
			EndTime:     slotEnd.Format("15:04"),
			IsAvailable: available,
			Reason:      reason,
		})
	}

	return &AvailabilityResponse{
		ProviderID: req.ID,
		Date:       date.Format("2006-01-02"),
		Slots:      slots,
		WorkingHours: &struct {
			Start string `json:"start"`
			End   string `json:"end"`
		}{
			Start: fmt.Sprintf("%02d:00", workStart),
			End:   fmt.Sprintf("%02d:00", workEnd),
		},
	}, nil
}

// CheckMultiProviderAvailability finds available slots across multiple providers.
//
//encore:api method=POST path=/availability/providers
func (s *Service) CheckMultiProviderAvailability(ctx context.Context, req *MultiProviderAvailabilityRequest) (*MultiProviderAvailabilityResponse, error) {
	_, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	var results []AvailabilityResponse
	for _, pid := range req.ProviderIDs {
		avail, err := s.GetProviderAvailability(ctx, &AvailabilityRequest{ID: pid, Date: req.Date})
		if err != nil {
			continue // Skip providers that error
		}
		results = append(results, *avail)
	}

	return &MultiProviderAvailabilityResponse{
		Data:  results,
		Total: len(results),
	}, nil
}

// GetScheduleTimeline returns a unified timeline of appointments.
//
//encore:api method=GET path=/schedule/timeline
func (s *Service) GetScheduleTimeline(ctx context.Context, criteria *ScheduleTimelineCriteria) (*ScheduleTimelineResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "from and to are required"}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}

	query := `
		SELECT id, tenant_id, patient_id, provider_id, scheduled_at, ends_at,
			status, reason, notes
		FROM appointments
		WHERE tenant_id = $1 AND scheduled_at >= $2 AND ends_at <= $3
	`
	args := []any{tenantID, criteria.From, criteria.To}
	argN := 3

	if criteria.ProviderID != "" {
		argN++
		query += fmt.Sprintf(" AND provider_id = $%d", argN)
		args = append(args, criteria.ProviderID)
	}
	if criteria.PatientID != "" {
		argN++
		query += fmt.Sprintf(" AND patient_id = $%d", argN)
		args = append(args, criteria.PatientID)
	}
	if len(criteria.Status) > 0 {
		argN++
		query += fmt.Sprintf(" AND status = ANY($%d)", argN)
		args = append(args, criteria.Status)
	}

	query += fmt.Sprintf(" ORDER BY scheduled_at ASC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, criteria.Offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to query timeline: %w", err)
	}
	defer rows.Close()

	var events []ScheduleTimelineEvent
	for rows.Next() {
		var (
			id, tid, pid, provID uuid.UUID
			scheduledAt, endsAt  time.Time
			status               string
			reason, notes        *string
		)
		if err := rows.Scan(&id, &tid, &pid, &provID, &scheduledAt, &endsAt, &status, &reason, &notes); err != nil {
			return nil, err
		}

		title := "Appointment"
		if reason != nil {
			title = *reason
		}

		pidStr := pid.String()
		provIDStr := provID.String()
		events = append(events, ScheduleTimelineEvent{
			ID:         id.String(),
			Kind:       "appointment",
			TenantID:   tid.String(),
			StartsAt:   scheduledAt,
			EndsAt:     endsAt,
			Status:     status,
			Title:      title,
			Notes:      notes,
			PatientID:  &pidStr,
			ProviderID: &provIDStr,
		})
	}

	// Count total
	countQuery := "SELECT COUNT(*) FROM appointments WHERE tenant_id = $1 AND scheduled_at >= $2 AND ends_at <= $3"
	var total int
	err = s.db.QueryRow(ctx, countQuery, tenantID, criteria.From, criteria.To).Scan(&total)
	if err != nil {
		return nil, err
	}

	return &ScheduleTimelineResponse{
		Data:   events,
		Total:  total,
		From:   criteria.From,
		To:     criteria.To,
		Limit:  criteria.Limit,
		Offset: criteria.Offset,
	}, nil
}

// Helper functions

func (s *Service) getByID(ctx context.Context, tenantID uuid.UUID, apptID uuid.UUID) (*Appointment, error) {
	query := `
		SELECT id, tenant_id, patient_id, provider_id, scheduled_at, duration_minutes,
			ends_at, status, reason, notes, is_recurring, series_id, department_id,
			checked_in_at, created_at, updated_at, created_by, updated_by
		FROM appointments
		WHERE id = $1 AND tenant_id = $2
	`

	var a Appointment
	err := s.db.QueryRow(ctx, query, apptID, tenantID).Scan(
		&a.ID, &a.TenantID, &a.PatientID, &a.ProviderID, &a.ScheduledAt,
		&a.DurationMinutes, &a.EndsAt, &a.Status, &a.Reason, &a.Notes,
		&a.IsRecurring, &a.SeriesID, &a.DepartmentID, &a.CheckedInAt,
		&a.CreatedAt, &a.UpdatedAt, &a.CreatedBy, &a.UpdatedBy,
	)
	if err != nil {
		return nil, err
	}
	return &a, nil
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal any) {
	if s.logger == nil {
		return
	}

	// Determine the type of audit log based on old/new values
	if oldVal == nil && newVal != nil {
		// Create operation
		s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
	} else if oldVal != nil && newVal == nil {
		// Delete operation
		s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
	} else {
		// Update operation
		s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
	}
}

func (s *Service) auditLogRead(ctx context.Context, action string, resourceType string, entityID uuid.UUID) {
	if s.logger == nil {
		return
	}
	s.logger.LogRead(ctx, action, resourceType, entityID)
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}
