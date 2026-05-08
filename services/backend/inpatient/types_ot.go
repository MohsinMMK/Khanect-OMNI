package inpatient

import (
	"time"

	"github.com/google/uuid"
)

// OTSchedule represents an operating theatre time slot.
type OTSchedule struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	RoomName     string     `json:"room_name"`
	ScheduleDate time.Time  `json:"schedule_date"`
	StartTime    time.Time  `json:"start_time"`
	EndTime      time.Time  `json:"end_time"`
	Status       string     `json:"status"`
	Notes        *string    `json:"notes,omitempty"`
	CreatedBy    *uuid.UUID `json:"created_by,omitempty"`
	UpdatedBy    *uuid.UUID `json:"updated_by,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

// OTBooking represents a surgical booking within an OT schedule.
type OTBooking struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	ScheduleID    uuid.UUID  `json:"schedule_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	ProcedureName string     `json:"procedure_name"`
	SurgeonID     *uuid.UUID `json:"surgeon_id,omitempty"`
	StartTime     time.Time  `json:"start_time"`
	EndTime       time.Time  `json:"end_time"`
	Status        string     `json:"status"`
	Notes         *string    `json:"notes,omitempty"`
	CreatedBy     *uuid.UUID `json:"created_by,omitempty"`
	UpdatedBy     *uuid.UUID `json:"updated_by,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// OTStaffAssignment represents staff assigned to an OT schedule.
type OTStaffAssignment struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	ScheduleID uuid.UUID `json:"schedule_id"`
	StaffID    uuid.UUID `json:"staff_id"`
	Role       string    `json:"role"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

// OTEquipment represents surgical equipment.
type OTEquipment struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	Name             string     `json:"name"`
	EquipmentType    string     `json:"equipment_type"`
	Status           string     `json:"status"`
	MaintenanceDue   *time.Time `json:"maintenance_due,omitempty"`
	LastMaintenance  *time.Time `json:"last_maintenance_at,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// OTEquipmentBooking represents equipment reserved for an OT schedule.
type OTEquipmentBooking struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	ScheduleID   uuid.UUID `json:"schedule_id"`
	EquipmentID  uuid.UUID `json:"equipment_id"`
	CreatedAt    time.Time `json:"created_at"`
}

// CreateOTScheduleRequest creates a new OT schedule slot.
type CreateOTScheduleRequest struct {
	RoomName     string     `json:"room_name" validate:"required"`
	ScheduleDate string     `json:"schedule_date" validate:"required"` // YYYY-MM-DD
	StartTime    string     `json:"start_time" validate:"required"`    // HH:MM
	EndTime      string     `json:"end_time" validate:"required"`      // HH:MM
	Notes        *string    `json:"notes,omitempty"`
}

// UpdateOTScheduleRequest updates an OT schedule.
type UpdateOTScheduleRequest struct {
	RoomName     *string `json:"room_name,omitempty"`
	ScheduleDate *string `json:"schedule_date,omitempty"`
	StartTime    *string `json:"start_time,omitempty"`
	EndTime      *string `json:"end_time,omitempty"`
	Status       *string `json:"status,omitempty" validate:"omitempty,oneof=scheduled in_progress completed cancelled"`
	Notes        *string `json:"notes,omitempty"`
}

// OTBookingRequest creates a booking within a schedule.
type OTBookingRequest struct {
	PatientID     uuid.UUID  `json:"patient_id" validate:"required"`
	ProcedureName string     `json:"procedure_name" validate:"required"`
	SurgeonID     *uuid.UUID `json:"surgeon_id,omitempty"`
	StartTime     string     `json:"start_time" validate:"required"` // ISO8601
	EndTime       string     `json:"end_time" validate:"required"`   // ISO8601
	Notes         *string    `json:"notes,omitempty"`
}

// OTAssignStaffRequest assigns staff to a schedule.
type OTAssignStaffRequest struct {
	StaffID uuid.UUID `json:"staff_id" validate:"required"`
	Role    string    `json:"role" validate:"required,oneof=surgeon anesthetist nurse technician"`
}

// OTEquipmentRequest creates or updates equipment.
type OTEquipmentRequest struct {
	Name          string     `json:"name" validate:"required"`
	EquipmentType string     `json:"equipment_type" validate:"required"`
	Status        string     `json:"status" validate:"omitempty,oneof=available in_use maintenance out_of_order"`
	MaintenanceDue *string   `json:"maintenance_due,omitempty"` // YYYY-MM-DD
}

// OTBookEquipmentRequest books equipment for a schedule.
type OTBookEquipmentRequest struct {
	EquipmentID uuid.UUID `json:"equipment_id" validate:"required"`
}

// OTScheduleResponse wraps a schedule.
type OTScheduleResponse struct {
	Data *OTSchedule `json:"data"`
}

// OTScheduleListResponse wraps a list of schedules.
type OTScheduleListResponse struct {
	Data []OTSchedule `json:"data"`
}

// OTBookingResponse wraps a booking.
type OTBookingResponse struct {
	Data *OTBooking `json:"data"`
}

// OTBookingListResponse wraps a list of bookings.
type OTBookingListResponse struct {
	Data []OTBooking `json:"data"`
}

// OTStaffAssignmentListResponse wraps staff assignments.
type OTStaffAssignmentListResponse struct {
	Data []OTStaffAssignment `json:"data"`
}

// OTEquipmentResponse wraps equipment.
type OTEquipmentResponse struct {
	Data *OTEquipment `json:"data"`
}

// OTEquipmentListResponse wraps a list of equipment.
type OTEquipmentListResponse struct {
	Data []OTEquipment `json:"data"`
}

// OTEquipmentBookingListResponse wraps equipment bookings.
type OTEquipmentBookingListResponse struct {
	Data []OTEquipmentBooking `json:"data"`
}
