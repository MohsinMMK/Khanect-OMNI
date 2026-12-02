package mobile

import (
	"time"

	"github.com/google/uuid"
)

// TaskStatus represents the current state of a task.
type TaskStatus string

const (
	TaskStatusPending    TaskStatus = "pending"
	TaskStatusInProgress TaskStatus = "in_progress"
	TaskStatusCompleted  TaskStatus = "completed"
	TaskStatusCancelled  TaskStatus = "cancelled"
)

// TaskPriority represents the priority level of a task.
type TaskPriority string

const (
	TaskPriorityLow    TaskPriority = "low"
	TaskPriorityMedium TaskPriority = "medium"
	TaskPriorityHigh   TaskPriority = "high"
	TaskPriorityUrgent TaskPriority = "urgent"
)

// Task represents a staff task.
type Task struct {
	ID          uuid.UUID    `json:"id"`
	TenantID    uuid.UUID    `json:"tenant_id"`
	AssignedTo  uuid.UUID    `json:"assigned_to"`
	CreatedBy   uuid.UUID    `json:"created_by"`
	Title       string       `json:"title"`
	Description *string      `json:"description,omitempty"`
	Priority    TaskPriority `json:"priority"`
	Status      TaskStatus   `json:"status"`
	DueAt       *time.Time   `json:"due_at,omitempty"`
	CompletedAt *time.Time   `json:"completed_at,omitempty"`
	CompletedBy *uuid.UUID   `json:"completed_by,omitempty"`
	ClaimedBy   *uuid.UUID   `json:"claimed_by,omitempty"`
	ClaimedAt   *time.Time   `json:"claimed_at,omitempty"`
	LockVersion int          `json:"lock_version"`
	CreatedAt   time.Time    `json:"created_at"`
	UpdatedAt   time.Time    `json:"updated_at"`
}

// UpdateTaskRequest is the request to update a task.
type UpdateTaskRequest struct {
	Status      *TaskStatus   `json:"status,omitempty" validate:"omitempty,oneof=pending in_progress completed cancelled"`
	Priority    *TaskPriority `json:"priority,omitempty" validate:"omitempty,oneof=low medium high urgent"`
	LockVersion *int          `json:"lock_version,omitempty"`
}

// CompleteTaskRequest is the request to complete a task.
type CompleteTaskRequest struct {
	CompletedAt *time.Time `json:"completed_at,omitempty"`
}

// TaskResponse wraps a task for API responses.
type TaskResponse struct {
	Data *Task `json:"data"`
}

// Vital represents a recorded patient vital.
type Vital struct {
	ID                  uuid.UUID `json:"id"`
	PatientID           uuid.UUID `json:"patient_id"`
	RecordedAt          time.Time `json:"recorded_at"`
	TemperatureC        *float64  `json:"temperature_c,omitempty"`
	PulseBpm            *int      `json:"pulse_bpm,omitempty"`
	SystolicBp          *int      `json:"systolic_bp,omitempty"`
	DiastolicBp         *int      `json:"diastolic_bp,omitempty"`
	OxygenSaturationPct *float64  `json:"oxygen_saturation_pct,omitempty"`
	RespiratoryRateBpm  *int      `json:"respiratory_rate_bpm,omitempty"`
	Notes               *string   `json:"notes,omitempty"`
	CVP                 *float64  `json:"cvp,omitempty"`
	EtCO2               *float64  `json:"etco2,omitempty"`
	FiO2                *float64  `json:"fio2,omitempty"`
	PEEP                *float64  `json:"peep,omitempty"`
	GCSTotal            *int      `json:"gcs_total,omitempty"`
	GCSEye              *int      `json:"gcs_eye,omitempty"`
	GCSVerbal           *int      `json:"gcs_verbal,omitempty"`
	GCSMotor            *int      `json:"gcs_motor,omitempty"`
	AdmissionID         *string   `json:"admission_id,omitempty"`
	BedID               *string   `json:"bed_id,omitempty"`
	Source              string    `json:"source,omitempty"`
	CreatedBy           uuid.UUID `json:"created_by"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

// RecordVitalRequest is the request to record a patient vital.
type RecordVitalRequest struct {
	PatientID           uuid.UUID `json:"patient_id"`
	TemperatureC        *float64  `json:"temperature_c,omitempty" validate:"omitempty,vital_temp"`
	PulseBpm            *int      `json:"pulse_bpm,omitempty" validate:"omitempty,vital_pulse"`
	SystolicBp          *int      `json:"systolic_bp,omitempty" validate:"omitempty,vital_bp"`
	DiastolicBp         *int      `json:"diastolic_bp,omitempty" validate:"omitempty,vital_bp"`
	OxygenSaturationPct *float64  `json:"oxygen_saturation_pct,omitempty" validate:"omitempty,vital_spo2"`
	RespiratoryRateBpm  *int      `json:"respiratory_rate_bpm,omitempty" validate:"omitempty,min=1,max=100"`
	Notes               *string   `json:"notes,omitempty"`

	// ICU-specific fields
	CVP         *float64 `json:"cvp,omitempty"`
	EtCO2       *float64 `json:"etco2,omitempty"`
	FiO2        *float64 `json:"fio2,omitempty"`
	PEEP        *float64 `json:"peep,omitempty"`
	GCSTotal    *int     `json:"gcs_total,omitempty"`
	GCSEye      *int     `json:"gcs_eye,omitempty"`
	GCSVerbal   *int     `json:"gcs_verbal,omitempty"`
	GCSMotor    *int     `json:"gcs_motor,omitempty"`
	AdmissionID *string  `json:"admission_id,omitempty"`
	BedID       *string  `json:"bed_id,omitempty"`
	Source      string   `json:"source,omitempty"`

	// Alias fields for backward compatibility
	Temperature     *float64 `json:"temperature,omitempty"`
	Pulse           *int     `json:"pulse,omitempty"`
	SpO2            *float64 `json:"spo2,omitempty"`
	RespiratoryRate *int     `json:"respiratory_rate,omitempty"`
	BloodPressure   string   `json:"blood_pressure,omitempty"`
}

// VitalResponse wraps a vital for API responses.
type VitalResponse struct {
	Data *Vital `json:"data"`
}

// ClinicalNote represents a patient clinical note.
type ClinicalNote struct {
	ID         uuid.UUID  `json:"id"`
	PatientID  uuid.UUID  `json:"patient_id"`
	RecordedAt time.Time  `json:"recorded_at"`
	AuthorID   *uuid.UUID `json:"author_id,omitempty"`
	AuthorName *string    `json:"author_name,omitempty"`
	NoteType   string     `json:"note_type"`
	Title      string     `json:"title"`
	Body       string     `json:"body"`
	CreatedAt  time.Time  `json:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at"`
}

// AddClinicalNoteRequest is the request to add a clinical note.
type AddClinicalNoteRequest struct {
	PatientID uuid.UUID `json:"patient_id"`
	NoteType  string    `json:"note_type" validate:"required,oneof=progress assessment plan consult discharge"`
	Title     string    `json:"title" validate:"required,min=1,max=200"`
	Body      string    `json:"body" validate:"required,min=1,max=10000"`
}

// UpdateClinicalNoteRequest is the request to update a clinical note.
type UpdateClinicalNoteRequest struct {
	Title string `json:"title" validate:"omitempty,min=1,max=200"`
	Body  string `json:"body" validate:"omitempty,min=1,max=10000"`
}

// ClinicalNoteResponse wraps a clinical note for API responses.
type ClinicalNoteResponse struct {
	Data *ClinicalNote `json:"data"`
}

// Diagnosis represents a patient diagnosis.
type Diagnosis struct {
	ID         uuid.UUID `json:"id"`
	PatientID  uuid.UUID `json:"patient_id"`
	RecordedAt time.Time `json:"recorded_at"`
	Code       *string   `json:"code,omitempty"`
	System     *string   `json:"system,omitempty"`
	Label      string    `json:"label"`
	Status     string    `json:"status"`
	Notes      *string   `json:"notes,omitempty"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

// ListDiagnosesResponse wraps a list of diagnoses for API responses.
type ListDiagnosesResponse struct {
	Data []Diagnosis `json:"data"`
}

// Medication represents a patient medication.
type Medication struct {
	ID             uuid.UUID  `json:"id"`
	PatientID      uuid.UUID  `json:"patient_id"`
	PrescribedAt   time.Time  `json:"prescribed_at"`
	Name           string     `json:"name"`
	GenericName    *string    `json:"generic_name,omitempty"`
	Dosage         *string    `json:"dosage,omitempty"`
	Frequency      *string    `json:"frequency,omitempty"`
	Route          *string    `json:"route,omitempty"`
	DurationDays   *int       `json:"duration_days,omitempty"`
	Status         string     `json:"status"`
	Instructions   *string    `json:"instructions,omitempty"`
	PrescribedBy   *uuid.UUID `json:"prescribed_by,omitempty"`
	PrescriberName *string    `json:"prescriber_name,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// ListMedicationsResponse wraps a list of medications for API responses.
type ListMedicationsResponse struct {
	Data []Medication `json:"data"`
}

// AdministerMedicationRequest is the request to mark a medication as administered.
type AdministerMedicationRequest struct {
	AdministeredAt *time.Time `json:"administered_at,omitempty"`
}

// MedicationResponse wraps a medication for API responses.
type MedicationResponse struct {
	Data *Medication `json:"data"`
}

// LabResult represents a patient-facing lab result.
type LabResult struct {
	ID                uuid.UUID `json:"id"`
	PatientID         uuid.UUID `json:"patient_id"`
	ResultedAt        time.Time `json:"resulted_at"`
	TestName          string    `json:"test_name"`
	Status            string    `json:"status"`
	ResultValue       *string   `json:"result_value,omitempty"`
	ReferenceRange    *string   `json:"reference_range,omitempty"`
	ReferenceRangeMin *float64  `json:"reference_range_min,omitempty"`
	ReferenceRangeMax *float64  `json:"reference_range_max,omitempty"`
	Unit              string    `json:"unit,omitempty"`
	Interpretation    *string   `json:"interpretation,omitempty"`
	Notes             *string   `json:"notes,omitempty"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

// ListVitalsResponse wraps a list of vitals for API responses.
type ListVitalsResponse struct {
	Data []Vital `json:"data"`
}

// ListLabResultsResponse wraps a list of lab results for API responses.
type ListLabResultsResponse struct {
	Data []LabResult `json:"data"`
}

// TimelineEvent represents a single event in the patient health timeline.
type TimelineEvent struct {
	Kind       string    `json:"kind"` // "appointment", "vital", "lab"
	OccurredAt time.Time `json:"occurred_at"`
	Title      string    `json:"title"`
	Subtitle   *string   `json:"subtitle,omitempty"`
	EntityID   uuid.UUID `json:"entity_id"`
}

// TimelineResponse wraps a chronological list of patient events.
type TimelineResponse struct {
	Data []TimelineEvent `json:"data"`
}

// ShiftStatus represents the current state of a shift.
type ShiftStatus string

const (
	ShiftStatusScheduled  ShiftStatus = "scheduled"
	ShiftStatusConfirmed  ShiftStatus = "confirmed"
	ShiftStatusInProgress ShiftStatus = "in_progress"
	ShiftStatusCompleted  ShiftStatus = "completed"
	ShiftStatusCancelled  ShiftStatus = "cancelled"
)

// ShiftType represents the type of shift.
type ShiftType string

const (
	ShiftTypeDay    ShiftType = "day"
	ShiftTypeNight  ShiftType = "night"
	ShiftTypeOnCall ShiftType = "on_call"
)

// Shift represents a staff shift.
type Shift struct {
	ID           uuid.UUID   `json:"id"`
	TenantID     uuid.UUID   `json:"tenant_id"`
	StaffID      uuid.UUID   `json:"staff_id"`
	DepartmentID *uuid.UUID  `json:"department_id,omitempty"`
	ShiftType    ShiftType   `json:"shift_type"`
	StartsAt     time.Time   `json:"starts_at"`
	EndsAt       time.Time   `json:"ends_at"`
	Status       ShiftStatus `json:"status"`
	CreatedBy    *uuid.UUID  `json:"created_by,omitempty"`
	CreatedAt    time.Time   `json:"created_at"`
	UpdatedAt    time.Time   `json:"updated_at"`
}

// CreateShiftRequest is the request to create a shift.
type CreateShiftRequest struct {
	StaffID      uuid.UUID  `json:"staff_id"`
	DepartmentID *uuid.UUID `json:"department_id,omitempty"`
	ShiftType    ShiftType  `json:"shift_type" validate:"required,oneof=day night on_call"`
	StartsAt     time.Time  `json:"starts_at" validate:"required"`
	EndsAt       time.Time  `json:"ends_at" validate:"required,gtfield=StartsAt"`
}

// ShiftListResponse wraps a list of shifts for API responses.
type ShiftListResponse struct {
	Data []Shift `json:"data"`
}

// ClockInResponse wraps a shift after clock-in.
type ClockInResponse struct {
	Data Shift `json:"data"`
}

// ClockOutResponse wraps a shift after clock-out.
type ClockOutResponse struct {
	Data Shift `json:"data"`
}
