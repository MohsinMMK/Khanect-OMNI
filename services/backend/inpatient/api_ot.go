package inpatient

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// CreateOTSchedule creates a new operating theatre schedule slot.
//
//encore:api method=POST path=/inpatient/ot/schedules auth
func (s *Service) CreateOTSchedule(ctx context.Context, req *CreateOTScheduleRequest) (*OTScheduleResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleDate, err := time.Parse("2006-01-02", req.ScheduleDate)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule_date format"}
	}
	startTime, err := time.Parse("15:04", req.StartTime)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid start_time format"}
	}
	endTime, err := time.Parse("15:04", req.EndTime)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid end_time format"}
	}
	if !endTime.After(startTime) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "end_time must be after start_time"}
	}

	now := time.Now()
	scheduleID := uuid.New()

	_, err = s.db.Exec(ctx,
		`INSERT INTO ot_schedules (id, tenant_id, room_name, schedule_date, start_time, end_time, status, notes, created_by, updated_by, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
		scheduleID, tenantID, req.RoomName, scheduleDate, startTime, endTime, "scheduled", req.Notes, userID, userID, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create OT schedule"}
	}

	schedule := &OTSchedule{
		ID:           scheduleID,
		TenantID:     tenantID,
		RoomName:     req.RoomName,
		ScheduleDate: scheduleDate,
		StartTime:    startTime,
		EndTime:      endTime,
		Status:       "scheduled",
		Notes:        req.Notes,
		CreatedBy:    &userID,
		UpdatedBy:    &userID,
		CreatedAt:    now,
		UpdatedAt:    now,
	}

	s.auditLog(ctx, "OT_SCHEDULE_CREATED", "ot_schedule", scheduleID, nil, schedule)
	return &OTScheduleResponse{Data: schedule}, nil
}

// ListOTSchedules lists OT schedules for a date range.
//
//encore:api method=GET path=/inpatient/ot/schedules auth
func (s *Service) ListOTSchedules(ctx context.Context, criteria *ListOTSchedulesCriteria) (*OTScheduleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	var rows rowIterator
	if criteria != nil && criteria.From != "" && criteria.To != "" {
		rows, err = s.db.Query(ctx,
			`SELECT id, room_name, schedule_date, start_time, end_time, status, notes, created_by, updated_by, created_at, updated_at
			 FROM ot_schedules
			 WHERE tenant_id = $1 AND schedule_date BETWEEN $2 AND $3
			 ORDER BY schedule_date, start_time`,
			tenantID, criteria.From, criteria.To)
	} else {
		rows, err = s.db.Query(ctx,
			`SELECT id, room_name, schedule_date, start_time, end_time, status, notes, created_by, updated_by, created_at, updated_at
			 FROM ot_schedules
			 WHERE tenant_id = $1
			 ORDER BY schedule_date DESC, start_time`,
			tenantID)
	}
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list OT schedules"}
	}
	defer rows.Close()

	var schedules []OTSchedule
	for rows.Next() {
		var sch OTSchedule
		var notes sql.Null[string]
		var createdBy, updatedBy sql.Null[uuid.UUID]
		err := rows.Scan(&sch.ID, &sch.RoomName, &sch.ScheduleDate, &sch.StartTime, &sch.EndTime, &sch.Status, &notes, &createdBy, &updatedBy, &sch.CreatedAt, &sch.UpdatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan OT schedule"}
		}
		if notes.Valid {
			sch.Notes = &notes.V
		}
		if createdBy.Valid {
			sch.CreatedBy = &createdBy.V
		}
		if updatedBy.Valid {
			sch.UpdatedBy = &updatedBy.V
		}
		schedules = append(schedules, sch)
	}

	return &OTScheduleListResponse{Data: schedules}, nil
}

// ListOTSchedulesCriteria filters for listing OT schedules.
type ListOTSchedulesCriteria struct {
	From string `json:"from,omitempty"` // YYYY-MM-DD
	To   string `json:"to,omitempty"`   // YYYY-MM-DD
}

// UpdateOTSchedule updates an OT schedule.
//
//encore:api method=PATCH path=/inpatient/ot/schedules/:id auth
func (s *Service) UpdateOTSchedule(ctx context.Context, id string, req *UpdateOTScheduleRequest) (*OTScheduleResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule ID"}
	}

	var existingStatus string
	err = s.db.QueryRow(ctx,
		`SELECT status FROM ot_schedules WHERE id = $1 AND tenant_id = $2`,
		scheduleID, tenantID).Scan(&existingStatus)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "schedule not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get schedule"}
	}

	if existingStatus == "completed" || existingStatus == "cancelled" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "cannot modify completed or cancelled schedule"}
	}

	now := time.Now()
	updates := []any{}
	query := "UPDATE ot_schedules SET updated_at = $1"
	argIdx := 2

	if req.RoomName != nil {
		query += ", room_name = $" + string(rune('0'+argIdx))
		updates = append(updates, *req.RoomName)
		argIdx++
	}
	if req.ScheduleDate != nil {
		d, err := time.Parse("2006-01-02", *req.ScheduleDate)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule_date format"}
		}
		query += ", schedule_date = $" + string(rune('0'+argIdx))
		updates = append(updates, d)
		argIdx++
	}
	if req.StartTime != nil {
		t, err := time.Parse("15:04", *req.StartTime)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid start_time format"}
		}
		query += ", start_time = $" + string(rune('0'+argIdx))
		updates = append(updates, t)
		argIdx++
	}
	if req.EndTime != nil {
		t, err := time.Parse("15:04", *req.EndTime)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid end_time format"}
		}
		query += ", end_time = $" + string(rune('0'+argIdx))
		updates = append(updates, t)
		argIdx++
	}
	if req.Status != nil {
		query += ", status = $" + string(rune('0'+argIdx))
		updates = append(updates, *req.Status)
		argIdx++
	}
	if req.Notes != nil {
		query += ", notes = $" + string(rune('0'+argIdx))
		updates = append(updates, *req.Notes)
		argIdx++
	}

	query += ", updated_by = $" + string(rune('0'+argIdx))
	updates = append(updates, userID)
	argIdx++

	query += " WHERE id = $" + string(rune('0'+argIdx)) + " AND tenant_id = $" + string(rune('0'+argIdx+1))
	updates = append(updates, scheduleID, tenantID)

	_, err = s.db.Exec(ctx, query, append([]any{now}, updates...)...)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update OT schedule"}
	}

	// Fetch updated schedule
	var sch OTSchedule
	var notes sql.Null[string]
	var createdBy, updatedBy sql.Null[uuid.UUID]
	err = s.db.QueryRow(ctx,
		`SELECT id, room_name, schedule_date, start_time, end_time, status, notes, created_by, updated_by, created_at, updated_at
		 FROM ot_schedules WHERE id = $1 AND tenant_id = $2`,
		scheduleID, tenantID).Scan(&sch.ID, &sch.RoomName, &sch.ScheduleDate, &sch.StartTime, &sch.EndTime, &sch.Status, &notes, &createdBy, &updatedBy, &sch.CreatedAt, &sch.UpdatedAt)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to fetch updated schedule"}
	}
	if notes.Valid {
		sch.Notes = &notes.V
	}
	if createdBy.Valid {
		sch.CreatedBy = &createdBy.V
	}
	if updatedBy.Valid {
		sch.UpdatedBy = &updatedBy.V
	}

	s.auditLog(ctx, "OT_SCHEDULE_UPDATED", "ot_schedule", scheduleID, nil, &sch)
	return &OTScheduleResponse{Data: &sch}, nil
}

// CreateOTBooking creates a booking within an OT schedule.
//
//encore:api method=POST path=/inpatient/ot/schedules/:id/bookings auth
func (s *Service) CreateOTBooking(ctx context.Context, id string, req *OTBookingRequest) (*OTBookingResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule ID"}
	}

	startTime, err := time.Parse(time.RFC3339, req.StartTime)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid start_time format"}
	}
	endTime, err := time.Parse(time.RFC3339, req.EndTime)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid end_time format"}
	}

	now := time.Now()
	bookingID := uuid.New()

	_, err = s.db.Exec(ctx,
		`INSERT INTO ot_bookings (id, tenant_id, schedule_id, patient_id, procedure_name, surgeon_id, start_time, end_time, status, notes, created_by, updated_by, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
		bookingID, tenantID, scheduleID, req.PatientID, req.ProcedureName, req.SurgeonID, startTime, endTime, "scheduled", req.Notes, userID, userID, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create OT booking"}
	}

	booking := &OTBooking{
		ID:            bookingID,
		TenantID:      tenantID,
		ScheduleID:    scheduleID,
		PatientID:     req.PatientID,
		ProcedureName: req.ProcedureName,
		SurgeonID:     req.SurgeonID,
		StartTime:     startTime,
		EndTime:       endTime,
		Status:        "scheduled",
		Notes:         req.Notes,
		CreatedBy:     &userID,
		UpdatedBy:     &userID,
		CreatedAt:     now,
		UpdatedAt:     now,
	}

	s.auditLog(ctx, "OT_BOOKING_CREATED", "ot_booking", bookingID, nil, booking)
	return &OTBookingResponse{Data: booking}, nil
}

// ListOTBookings lists bookings for a schedule.
//
//encore:api method=GET path=/inpatient/ot/schedules/:id/bookings auth
func (s *Service) ListOTBookings(ctx context.Context, id string) (*OTBookingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule ID"}
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, tenant_id, schedule_id, patient_id, procedure_name, surgeon_id, start_time, end_time, status, notes, created_by, updated_by, created_at, updated_at
		 FROM ot_bookings
		 WHERE tenant_id = $1 AND schedule_id = $2
		 ORDER BY start_time`,
		tenantID, scheduleID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list OT bookings"}
	}
	defer rows.Close()

	var bookings []OTBooking
	for rows.Next() {
		var b OTBooking
		var notes sql.Null[string]
		var surgeonID sql.Null[uuid.UUID]
		var createdBy, updatedBy sql.Null[uuid.UUID]
		err := rows.Scan(&b.ID, &b.TenantID, &b.ScheduleID, &b.PatientID, &b.ProcedureName, &surgeonID, &b.StartTime, &b.EndTime, &b.Status, &notes, &createdBy, &updatedBy, &b.CreatedAt, &b.UpdatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan OT booking"}
		}
		if notes.Valid {
			b.Notes = &notes.V
		}
		if surgeonID.Valid {
			b.SurgeonID = &surgeonID.V
		}
		if createdBy.Valid {
			b.CreatedBy = &createdBy.V
		}
		if updatedBy.Valid {
			b.UpdatedBy = &updatedBy.V
		}
		bookings = append(bookings, b)
	}

	return &OTBookingListResponse{Data: bookings}, nil
}

// AssignStaff assigns staff to an OT schedule.
//
//encore:api method=POST path=/inpatient/ot/schedules/:id/staff auth
func (s *Service) AssignStaff(ctx context.Context, id string, req *OTAssignStaffRequest) (*OTStaffAssignmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule ID"}
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		`INSERT INTO ot_staff_assignments (tenant_id, schedule_id, staff_id, role, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6)
		 ON CONFLICT (schedule_id, staff_id, role) DO NOTHING`,
		tenantID, scheduleID, req.StaffID, req.Role, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to assign staff"}
	}

	return s.listStaffAssignments(ctx, tenantID, scheduleID)
}

// ListStaffAssignments lists staff assigned to a schedule.
//
//encore:api method=GET path=/inpatient/ot/schedules/:id/staff auth
func (s *Service) ListStaffAssignments(ctx context.Context, id string) (*OTStaffAssignmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule ID"}
	}

	return s.listStaffAssignments(ctx, tenantID, scheduleID)
}

func (s *Service) listStaffAssignments(ctx context.Context, tenantID, scheduleID uuid.UUID) (*OTStaffAssignmentListResponse, error) {
	rows, err := s.db.Query(ctx,
		`SELECT id, tenant_id, schedule_id, staff_id, role, created_at, updated_at
		 FROM ot_staff_assignments
		 WHERE tenant_id = $1 AND schedule_id = $2`,
		tenantID, scheduleID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list staff assignments"}
	}
	defer rows.Close()

	var assignments []OTStaffAssignment
	for rows.Next() {
		var a OTStaffAssignment
		if err := rows.Scan(&a.ID, &a.TenantID, &a.ScheduleID, &a.StaffID, &a.Role, &a.CreatedAt, &a.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan staff assignment"}
		}
		assignments = append(assignments, a)
	}

	return &OTStaffAssignmentListResponse{Data: assignments}, nil
}

// CreateOTEquipment creates surgical equipment.
//
//encore:api method=POST path=/inpatient/ot/equipment auth
func (s *Service) CreateOTEquipment(ctx context.Context, req *OTEquipmentRequest) (*OTEquipmentResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	var maintenanceDue *time.Time
	if req.MaintenanceDue != nil {
		d, err := time.Parse("2006-01-02", *req.MaintenanceDue)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid maintenance_due format"}
		}
		maintenanceDue = &d
	}

	now := time.Now()
	equipID := uuid.New()

	_, err = s.db.Exec(ctx,
		`INSERT INTO ot_equipment (id, tenant_id, name, equipment_type, status, maintenance_due, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
		equipID, tenantID, req.Name, req.EquipmentType, req.Status, maintenanceDue, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create equipment"}
	}

	equip := &OTEquipment{
		ID:             equipID,
		TenantID:       tenantID,
		Name:           req.Name,
		EquipmentType:  req.EquipmentType,
		Status:         req.Status,
		MaintenanceDue: maintenanceDue,
		CreatedAt:      now,
		UpdatedAt:      now,
	}

	s.auditLog(ctx, "OT_EQUIPMENT_CREATED", "ot_equipment", equipID, nil, equip)
	return &OTEquipmentResponse{Data: equip}, nil
}

// ListOTEquipment lists surgical equipment.
//
//encore:api method=GET path=/inpatient/ot/equipment auth
func (s *Service) ListOTEquipment(ctx context.Context) (*OTEquipmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, tenant_id, name, equipment_type, status, maintenance_due, last_maintenance_at, created_at, updated_at
		 FROM ot_equipment
		 WHERE tenant_id = $1
		 ORDER BY name`,
		tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list equipment"}
	}
	defer rows.Close()

	var equipment []OTEquipment
	for rows.Next() {
		var e OTEquipment
		var maintenanceDue, lastMaint sql.Null[time.Time]
		err := rows.Scan(&e.ID, &e.TenantID, &e.Name, &e.EquipmentType, &e.Status, &maintenanceDue, &lastMaint, &e.CreatedAt, &e.UpdatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan equipment"}
		}
		if maintenanceDue.Valid {
			e.MaintenanceDue = &maintenanceDue.V
		}
		if lastMaint.Valid {
			e.LastMaintenance = &lastMaint.V
		}
		equipment = append(equipment, e)
	}

	return &OTEquipmentListResponse{Data: equipment}, nil
}

// BookEquipment books equipment for an OT schedule.
//
//encore:api method=POST path=/inpatient/ot/schedules/:id/equipment auth
func (s *Service) BookEquipment(ctx context.Context, id string, req *OTBookEquipmentRequest) (*OTEquipmentBookingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule ID"}
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		`INSERT INTO ot_equipment_bookings (tenant_id, schedule_id, equipment_id, created_at)
		 VALUES ($1, $2, $3, $4)
		 ON CONFLICT (schedule_id, equipment_id) DO NOTHING`,
		tenantID, scheduleID, req.EquipmentID, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to book equipment"}
	}

	return s.listEquipmentBookings(ctx, tenantID, scheduleID)
}

// ListEquipmentBookings lists equipment booked for a schedule.
//
//encore:api method=GET path=/inpatient/ot/schedules/:id/equipment auth
func (s *Service) ListEquipmentBookings(ctx context.Context, id string) (*OTEquipmentBookingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	scheduleID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid schedule ID"}
	}

	return s.listEquipmentBookings(ctx, tenantID, scheduleID)
}

func (s *Service) listEquipmentBookings(ctx context.Context, tenantID, scheduleID uuid.UUID) (*OTEquipmentBookingListResponse, error) {
	rows, err := s.db.Query(ctx,
		`SELECT id, tenant_id, schedule_id, equipment_id, created_at
		 FROM ot_equipment_bookings
		 WHERE tenant_id = $1 AND schedule_id = $2`,
		tenantID, scheduleID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list equipment bookings"}
	}
	defer rows.Close()

	var bookings []OTEquipmentBooking
	for rows.Next() {
		var b OTEquipmentBooking
		if err := rows.Scan(&b.ID, &b.TenantID, &b.ScheduleID, &b.EquipmentID, &b.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan equipment booking"}
		}
		bookings = append(bookings, b)
	}

	return &OTEquipmentBookingListResponse{Data: bookings}, nil
}
