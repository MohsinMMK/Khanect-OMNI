package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// ── 01 Home Care Bookings ─────────────────────────────────────────────

type HomeCareBooking struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	BookingType     string     `json:"booking_type"`
	ScheduledDate   time.Time  `json:"scheduled_date"`
	Status          string     `json:"status"`
	Address         string     `json:"address"`
	Notes           *string    `json:"notes,omitempty"`
	AssignedStaffID *uuid.UUID `json:"assigned_staff_id,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 02 Home Nurse Visits ──────────────────────────────────────────────

type HomeNurseVisit struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	BookingID        *uuid.UUID      `json:"booking_id,omitempty"`
	PatientID        uuid.UUID       `json:"patient_id"`
	NurseID          uuid.UUID       `json:"nurse_id"`
	VisitDate        time.Time       `json:"visit_date"`
	Status           string          `json:"status"`
	VitalsRecorded   json.RawMessage `json:"vitals_recorded,omitempty"`
	ProceduresDone   []string        `json:"procedures_done,omitempty"`
	Notes            *string         `json:"notes,omitempty"`
	PatientSignature *string         `json:"patient_signature,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
}

// ── 03 Home Medicine Delivery ─────────────────────────────────────────

type HomeMedicineDelivery struct {
	ID              uuid.UUID       `json:"id"`
	TenantID        uuid.UUID       `json:"tenant_id"`
	PatientID       uuid.UUID       `json:"patient_id"`
	PrescriptionID  *uuid.UUID      `json:"prescription_id,omitempty"`
	DeliveryDate    *time.Time      `json:"delivery_date,omitempty"`
	Status          string          `json:"status"`
	Items           json.RawMessage `json:"items,omitempty"`
	DeliveryAddress string          `json:"delivery_address"`
	DeliveryNotes   *string         `json:"delivery_notes,omitempty"`
	DeliveredBy     *uuid.UUID      `json:"delivered_by,omitempty"`
	CreatedAt       time.Time       `json:"created_at"`
	UpdatedAt       time.Time       `json:"updated_at"`
}

// ── 04 Home Device Rentals ────────────────────────────────────────────

type HomeDeviceRental struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	DeviceName      string     `json:"device_name"`
	DeviceType      string     `json:"device_type"`
	RentalStartDate time.Time  `json:"rental_start_date"`
	RentalEndDate   *time.Time `json:"rental_end_date,omitempty"`
	Status          string     `json:"status"`
	DailyRent       float64    `json:"daily_rent"`
	DepositAmount   float64    `json:"deposit_amount"`
	TotalPaid       float64    `json:"total_paid"`
	Notes           *string    `json:"notes,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 05 Home Recovery Tracking ─────────────────────────────────────────

type HomeRecoveryTracking struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	TrackingDate         time.Time  `json:"tracking_date"`
	RecoveryScore        *int       `json:"recovery_score,omitempty"`
	MobilityStatus       *string    `json:"mobility_status,omitempty"`
	PainLevel            *int       `json:"pain_level,omitempty"`
	WoundHealingStatus   *string    `json:"wound_healing_status,omitempty"`
	MedicationCompliance *bool      `json:"medication_compliance,omitempty"`
	FollowUpNeeded       bool       `json:"follow_up_needed"`
	Notes                *string    `json:"notes,omitempty"`
	RecordedBy           *uuid.UUID `json:"recorded_by,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

// ── 06 Home Readmission Alerts ────────────────────────────────────────

type HomeReadmissionAlert struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	PatientID   uuid.UUID  `json:"patient_id"`
	AlertType   string     `json:"alert_type"`
	Severity    string     `json:"severity"`
	Status      string     `json:"status"`
	Description string     `json:"description"`
	TriggeredAt time.Time  `json:"triggered_at"`
	ResolvedAt  *time.Time `json:"resolved_at,omitempty"`
	ResolvedBy  *uuid.UUID `json:"resolved_by,omitempty"`
	ActionTaken *string    `json:"action_taken,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

// ── 07 Home Caregivers ────────────────────────────────────────────────

type HomeCaregiver struct {
	ID                 uuid.UUID `json:"id"`
	TenantID           uuid.UUID `json:"tenant_id"`
	Name               string    `json:"name"`
	Phone              string    `json:"phone"`
	Email              *string   `json:"email,omitempty"`
	Relationship       string    `json:"relationship"`
	PatientID          uuid.UUID `json:"patient_id"`
	IsPrimary          bool      `json:"is_primary"`
	IsEmergencyContact bool      `json:"is_emergency_contact"`
	Address            *string   `json:"address,omitempty"`
	Notes              *string   `json:"notes,omitempty"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`
}

// ── 08 Home Care Plans ────────────────────────────────────────────────

type HomeCarePlan struct {
	ID            uuid.UUID       `json:"id"`
	TenantID      uuid.UUID       `json:"tenant_id"`
	PatientID     uuid.UUID       `json:"patient_id"`
	PlanName      string          `json:"plan_name"`
	PlanType      string          `json:"plan_type"`
	StartDate     time.Time       `json:"start_date"`
	EndDate       *time.Time      `json:"end_date,omitempty"`
	Goals         []string        `json:"goals,omitempty"`
	Interventions json.RawMessage `json:"interventions,omitempty"`
	Schedule      json.RawMessage `json:"schedule,omitempty"`
	Status        string          `json:"status"`
	CreatedBy     uuid.UUID       `json:"created_by"`
	CreatedAt     time.Time       `json:"created_at"`
	UpdatedAt     time.Time       `json:"updated_at"`
}

// ── 09 Home Vitals ────────────────────────────────────────────────────

type HomeVital struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	RecordedAt             time.Time  `json:"recorded_at"`
	BloodPressureSystolic  *int       `json:"blood_pressure_systolic,omitempty"`
	BloodPressureDiastolic *int       `json:"blood_pressure_diastolic,omitempty"`
	HeartRate              *int       `json:"heart_rate,omitempty"`
	RespiratoryRate        *int       `json:"respiratory_rate,omitempty"`
	Temperature            *float64   `json:"temperature,omitempty"`
	OxygenSaturation       *float64   `json:"oxygen_saturation,omitempty"`
	BloodGlucose           *float64   `json:"blood_glucose,omitempty"`
	Weight                 *float64   `json:"weight,omitempty"`
	Notes                  *string    `json:"notes,omitempty"`
	RecordedBy             *uuid.UUID `json:"recorded_by,omitempty"`
	DeviceID               *string    `json:"device_id,omitempty"`
	IsAlertTriggered       bool       `json:"is_alert_triggered"`
	CreatedAt              time.Time  `json:"created_at"`
}

// ── 10 Home Medication Adherence ──────────────────────────────────────

type HomeMedicationAdherence struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PatientID      uuid.UUID  `json:"patient_id"`
	MedicationName string     `json:"medication_name"`
	Dosage         string     `json:"dosage"`
	Schedule       string     `json:"schedule"`
	ScheduledTime  time.Time  `json:"scheduled_time"`
	TakenAt        *time.Time `json:"taken_at,omitempty"`
	Status         string     `json:"status"`
	Notes          *string    `json:"notes,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// ── 11 Home Incidents ─────────────────────────────────────────────────

type HomeIncident struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	IncidentType     string     `json:"incident_type"`
	Severity         string     `json:"severity"`
	Status           string     `json:"status"`
	Description      string     `json:"description"`
	OccurredAt       time.Time  `json:"occurred_at"`
	ReportedBy       *uuid.UUID `json:"reported_by,omitempty"`
	ActionTaken      *string    `json:"action_taken,omitempty"`
	FollowUpRequired bool       `json:"follow_up_required"`
	FollowUpNotes    *string    `json:"follow_up_notes,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// ── 12 Home Feedback ──────────────────────────────────────────────────

type HomeFeedback struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	PatientID    uuid.UUID  `json:"patient_id"`
	FeedbackType string     `json:"feedback_type"`
	Rating       *int       `json:"rating,omitempty"`
	Comment      *string    `json:"comment,omitempty"`
	IsAnonymous  bool       `json:"is_anonymous"`
	Status       string     `json:"status"`
	Response     *string    `json:"response,omitempty"`
	RespondedBy  *uuid.UUID `json:"responded_by,omitempty"`
	RespondedAt  *time.Time `json:"responded_at,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

// ── Response wrappers ─────────────────────────────────────────────────

type HomeCareBookingListResponse struct {
	Data []HomeCareBooking `json:"data"`
}
type HomeNurseVisitListResponse struct {
	Data []HomeNurseVisit `json:"data"`
}
type HomeMedicineDeliveryListResponse struct {
	Data []HomeMedicineDelivery `json:"data"`
}
type HomeDeviceRentalListResponse struct {
	Data []HomeDeviceRental `json:"data"`
}
type HomeRecoveryTrackingListResponse struct {
	Data []HomeRecoveryTracking `json:"data"`
}
type HomeReadmissionAlertListResponse struct {
	Data []HomeReadmissionAlert `json:"data"`
}
type HomeCaregiverListResponse struct {
	Data []HomeCaregiver `json:"data"`
}
type HomeCarePlanListResponse struct {
	Data []HomeCarePlan `json:"data"`
}
type HomeVitalListResponse struct {
	Data []HomeVital `json:"data"`
}
type HomeMedicationAdherenceListResponse struct {
	Data []HomeMedicationAdherence `json:"data"`
}
type HomeIncidentListResponse struct {
	Data []HomeIncident `json:"data"`
}
type HomeFeedbackListResponse struct {
	Data []HomeFeedback `json:"data"`
}
