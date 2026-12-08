package mobile

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"github.com/go-playground/validator/v10"
	"github.com/google/uuid"

	"backend/rbac"
)

// CreateShift creates a new shift with overlap and overtime validation.
//
//encore:api method=POST path=/mobile/shifts auth
func (s *Service) CreateShift(ctx context.Context, req *CreateShiftRequest) (*ShiftListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermShiftCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if err := validate.Struct(req); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: ValidationErrors(err.(validator.ValidationErrors))}
	}

	if req.StartsAt.After(req.EndsAt) || req.StartsAt.Equal(req.EndsAt) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "starts_at must be before ends_at"}
	}

	if req.EndsAt.Sub(req.StartsAt) > 24*time.Hour {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "shift duration exceeds 24 hours"}
	}

	// Overlap check
	var overlapExists int
	overlapErr := s.db.QueryRow(ctx,
		`SELECT 1 FROM shifts WHERE staff_id = $1 AND tenant_id = $2 AND status IN ('scheduled','confirmed','in_progress') AND starts_at < $4 AND ends_at > $3 LIMIT 1`,
		req.StaffID, tenantID, req.StartsAt, req.EndsAt,
	).Scan(&overlapExists)

	if overlapErr != nil && !errors.Is(overlapErr, sql.ErrNoRows) {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to check shift overlap"}
	}
	if overlapErr == nil {
		return nil, &errs.Error{Code: errs.AlreadyExists, Message: "shift overlaps with an existing shift"}
	}

	// Overtime check: sum hours for the week containing the new shift
	weekStart := startOfWeek(req.StartsAt)
	weekEnd := weekStart.AddDate(0, 0, 7)

	var currentWeekHours float64
	overtimeErr := s.db.QueryRow(ctx,
		`SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (LEAST(ends_at, $3) - GREATEST(starts_at, $2)))/3600), 0)
		 FROM shifts
		 WHERE staff_id = $1 AND tenant_id = $4 AND status IN ('scheduled','confirmed','in_progress')
		 AND starts_at < $3 AND ends_at > $2`,
		req.StaffID, weekStart, weekEnd, tenantID,
	).Scan(&currentWeekHours)

	if overtimeErr != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to check weekly hours"}
	}

	newShiftHours := req.EndsAt.Sub(req.StartsAt).Hours()
	if currentWeekHours+newShiftHours > 48 {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: fmt.Sprintf("weekly hours would exceed 48h limit (current: %.1fh, new: %.1fh)", currentWeekHours, newShiftHours),
		}
	}

	now := time.Now()
	shiftID := uuid.New()

	_, err = s.db.Exec(ctx,
		`INSERT INTO shifts (id, tenant_id, staff_id, department_id, shift_type, starts_at, ends_at, status, created_by, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
		shiftID, tenantID, req.StaffID, req.DepartmentID, string(req.ShiftType), req.StartsAt, req.EndsAt, string(ShiftStatusScheduled), userID, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create shift"}
	}

	shift := Shift{
		ID:           shiftID,
		TenantID:     tenantID,
		StaffID:      req.StaffID,
		DepartmentID: req.DepartmentID,
		ShiftType:    req.ShiftType,
		StartsAt:     req.StartsAt,
		EndsAt:       req.EndsAt,
		Status:       ShiftStatusScheduled,
		CreatedBy:    &userID,
		CreatedAt:    now,
		UpdatedAt:    now,
	}

	s.auditLog(ctx, "SHIFT_CREATED", "shift", shiftID, nil, shift)
	return &ShiftListResponse{Data: []Shift{shift}}, nil
}

// ListShiftsRequest is the request for listing shifts.
type ListShiftsRequest struct {
	From string `json:"from" qs:"from"`
	To   string `json:"to" qs:"to"`
}

// ListShifts returns shifts for the authenticated staff member within a date range.
//
//encore:api method=GET path=/mobile/shifts auth
func (s *Service) ListShifts(ctx context.Context, req *ListShiftsRequest) (*ShiftListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermShiftView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	fromTime, err := time.Parse(time.RFC3339, req.From)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid from date"}
	}
	toTime, err := time.Parse(time.RFC3339, req.To)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid to date"}
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, tenant_id, staff_id, department_id, shift_type, starts_at, ends_at, status, created_by, created_at, updated_at
		 FROM shifts
		 WHERE tenant_id = $1 AND staff_id = $2 AND starts_at >= $3 AND starts_at <= $4 AND status != 'cancelled'
		 ORDER BY starts_at ASC`,
		tenantID, userID, fromTime, toTime)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list shifts"}
	}
	defer rows.Close()

	var shifts []Shift
	for rows.Next() {
		var shift Shift
		var deptID, createdBy *uuid.UUID
		if err := rows.Scan(&shift.ID, &shift.TenantID, &shift.StaffID, &deptID, &shift.ShiftType, &shift.StartsAt, &shift.EndsAt, &shift.Status, &createdBy, &shift.CreatedAt, &shift.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan shift"}
		}
		shift.DepartmentID = deptID
		shift.CreatedBy = createdBy
		shifts = append(shifts, shift)
	}

	return &ShiftListResponse{Data: shifts}, nil
}

// ClockIn marks a shift as in_progress and records attendance.
// Idempotent: returns 200 if already in_progress.
//
//encore:api method=PATCH path=/mobile/shifts/:id/clock-in auth
func (s *Service) ClockIn(ctx context.Context, id string) (*ClockInResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermShiftClock); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	shiftID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid shift ID"}
	}

	shift, err := s.getShiftByID(ctx, tenantID, shiftID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "shift not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get shift"}
	}

	if shift.StaffID != userID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "shift not assigned to you"}
	}

	// Idempotent
	if shift.Status == ShiftStatusInProgress {
		return &ClockInResponse{Data: *shift}, nil
	}

	if shift.Status != ShiftStatusScheduled && shift.Status != ShiftStatusConfirmed {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "shift cannot be clocked in"}
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		`UPDATE shifts SET status = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
		string(ShiftStatusInProgress), now, shiftID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to clock in"}
	}

	_, err = s.db.Exec(ctx,
		`INSERT INTO shift_attendance (id, shift_id, staff_id, clock_in_at, source)
		 SELECT $1, $2, $3, $4, 'mobile'
		 FROM shifts
		 WHERE id = $2 AND tenant_id = $5 AND staff_id = $3
		 ON CONFLICT (shift_id) DO UPDATE SET clock_in_at = EXCLUDED.clock_in_at, source = EXCLUDED.source`,
		uuid.New(), shiftID, userID, now, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to record attendance"}
	}

	shift.Status = ShiftStatusInProgress
	shift.UpdatedAt = now

	s.auditLog(ctx, "SHIFT_CLOCKED_IN", "shift", shiftID, nil, shift)
	return &ClockInResponse{Data: *shift}, nil
}

// ClockOut marks a shift as completed and records clock-out time.
// Idempotent: returns 200 if already completed.
//
//encore:api method=PATCH path=/mobile/shifts/:id/clock-out auth
func (s *Service) ClockOut(ctx context.Context, id string) (*ClockOutResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermShiftClock); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	shiftID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid shift ID"}
	}

	shift, err := s.getShiftByID(ctx, tenantID, shiftID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "shift not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get shift"}
	}

	if shift.StaffID != userID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "shift not assigned to you"}
	}

	// Idempotent
	if shift.Status == ShiftStatusCompleted {
		return &ClockOutResponse{Data: *shift}, nil
	}

	if shift.Status != ShiftStatusInProgress {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "shift must be in progress to clock out"}
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		`UPDATE shifts SET status = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
		string(ShiftStatusCompleted), now, shiftID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to clock out"}
	}

	_, err = s.db.Exec(ctx,
		`UPDATE shift_attendance AS attendance
		 SET clock_out_at = $1
		 FROM shifts AS shift
		 WHERE attendance.shift_id = $2
			AND shift.id = attendance.shift_id
			AND shift.tenant_id = $3
			AND shift.staff_id = $4`,
		now, shiftID, tenantID, userID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to record clock-out"}
	}

	shift.Status = ShiftStatusCompleted
	shift.UpdatedAt = now

	s.auditLog(ctx, "SHIFT_CLOCKED_OUT", "shift", shiftID, nil, shift)
	return &ClockOutResponse{Data: *shift}, nil
}

func (s *Service) getShiftByID(ctx context.Context, tenantID, shiftID uuid.UUID) (*Shift, error) {
	query := `
		SELECT id, tenant_id, staff_id, department_id, shift_type, starts_at, ends_at, status, created_by, created_at, updated_at
		FROM shifts
		WHERE id = $1 AND tenant_id = $2
	`
	var shift Shift
	var deptID, createdBy *uuid.UUID
	err := s.db.QueryRow(ctx, query, shiftID, tenantID).Scan(
		&shift.ID, &shift.TenantID, &shift.StaffID, &deptID, &shift.ShiftType, &shift.StartsAt, &shift.EndsAt, &shift.Status, &createdBy, &shift.CreatedAt, &shift.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	shift.DepartmentID = deptID
	shift.CreatedBy = createdBy
	return &shift, nil
}

func startOfWeek(t time.Time) time.Time {
	// Monday-start week
	wd := int(t.Weekday())
	if wd == 0 {
		wd = 7
	}
	return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, t.Location()).AddDate(0, 0, -(wd - 1))
}
