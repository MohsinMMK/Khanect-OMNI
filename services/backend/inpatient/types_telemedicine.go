package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// ── 01 Tele Consultations ──────────────────────────────────────────────

type TeleConsultation struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	DoctorID         uuid.UUID  `json:"doctor_id"`
	AppointmentID    *uuid.UUID `json:"appointment_id,omitempty"`
	ConsultationType string     `json:"consultation_type"`
	Status           string     `json:"status"`
	ScheduledAt      time.Time  `json:"scheduled_at"`
	StartedAt        *time.Time `json:"started_at,omitempty"`
	EndedAt          *time.Time `json:"ended_at,omitempty"`
	DurationMinutes  *int       `json:"duration_minutes,omitempty"`
	Notes            *string    `json:"notes,omitempty"`
	RecordingURL     *string    `json:"recording_url,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// ── 02 Tele Prescriptions ──────────────────────────────────────────────

type TelePrescription struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	ConsultationID uuid.UUID       `json:"consultation_id"`
	PatientID      uuid.UUID       `json:"patient_id"`
	DoctorID       uuid.UUID       `json:"doctor_id"`
	Medications    json.RawMessage `json:"medications,omitempty"`
	Diagnosis      *string         `json:"diagnosis,omitempty"`
	Instructions   *string         `json:"instructions,omitempty"`
	Status         string          `json:"status"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}

// ── 03 Tele Monitoring ─────────────────────────────────────────────────

type TeleMonitoring struct {
	ID                uuid.UUID `json:"id"`
	TenantID          uuid.UUID `json:"tenant_id"`
	PatientID         uuid.UUID `json:"patient_id"`
	DeviceID          *string   `json:"device_id,omitempty"`
	MetricType        string    `json:"metric_type"`
	MetricValue       float64   `json:"metric_value"`
	Unit              string    `json:"unit"`
	RecordedAt        time.Time `json:"recorded_at"`
	AlertThresholdMin *float64  `json:"alert_threshold_min,omitempty"`
	AlertThresholdMax *float64  `json:"alert_threshold_max,omitempty"`
	IsAlert           bool      `json:"is_alert"`
	CreatedAt         time.Time `json:"created_at"`
}

// ── 04 Tele SOAP Notes ─────────────────────────────────────────────────

type TeleSOAPNote struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	ConsultationID uuid.UUID `json:"consultation_id"`
	PatientID      uuid.UUID `json:"patient_id"`
	DoctorID       uuid.UUID `json:"doctor_id"`
	Subjective     *string   `json:"subjective,omitempty"`
	Objective      *string   `json:"objective,omitempty"`
	Assessment     *string   `json:"assessment,omitempty"`
	Plan           *string   `json:"plan,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

// ── 05 Virtual Wards ───────────────────────────────────────────────────

type VirtualWard struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	PatientID      uuid.UUID       `json:"patient_id"`
	WardName       string          `json:"ward_name"`
	AdmissionDate  time.Time       `json:"admission_date"`
	DischargeDate  *time.Time      `json:"discharge_date,omitempty"`
	CareTeam       json.RawMessage `json:"care_team,omitempty"`
	MonitoringPlan *string         `json:"monitoring_plan,omitempty"`
	Status         string          `json:"status"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}

// ── 06 Tele ICU Sessions ───────────────────────────────────────────────

type TeleICUSession struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	PatientID      uuid.UUID       `json:"patient_id"`
	BedID          *uuid.UUID      `json:"bed_id,omitempty"`
	SpecialistID   uuid.UUID       `json:"specialist_id"`
	SessionType    string          `json:"session_type"`
	Status         string          `json:"status"`
	StartedAt      time.Time       `json:"started_at"`
	EndedAt        *time.Time      `json:"ended_at,omitempty"`
	VitalsSnapshot json.RawMessage `json:"vitals_snapshot,omitempty"`
	Notes          *string         `json:"notes,omitempty"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}

// ── 07 Caregiver Connect ───────────────────────────────────────────────

type CaregiverConnect struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	PatientID      uuid.UUID `json:"patient_id"`
	CaregiverName  string    `json:"caregiver_name"`
	CaregiverPhone *string   `json:"caregiver_phone,omitempty"`
	CaregiverEmail *string   `json:"caregiver_email,omitempty"`
	Relationship   *string   `json:"relationship,omitempty"`
	AccessLevel    string    `json:"access_level"`
	IsActive       bool      `json:"is_active"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

// ── 08 Remote Vitals ───────────────────────────────────────────────────

type RemoteVitals struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	PatientID  uuid.UUID `json:"patient_id"`
	VitalType  string    `json:"vital_type"`
	VitalValue float64   `json:"vital_value"`
	Unit       string    `json:"unit"`
	RecordedAt time.Time `json:"recorded_at"`
	DeviceID   *string   `json:"device_id,omitempty"`
	IsSynced   bool      `json:"is_synced"`
	CreatedAt  time.Time `json:"created_at"`
}

// ── 09 Digital Referrals ───────────────────────────────────────────────

type DigitalReferral struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	PatientID    uuid.UUID  `json:"patient_id"`
	FromDoctorID uuid.UUID  `json:"from_doctor_id"`
	ToDoctorID   *uuid.UUID `json:"to_doctor_id,omitempty"`
	ToFacilityID *uuid.UUID `json:"to_facility_id,omitempty"`
	ReferralType string     `json:"referral_type"`
	Reason       string     `json:"reason"`
	Priority     string     `json:"priority"`
	Status       string     `json:"status"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

// ── 10 Tele Schedules ──────────────────────────────────────────────────

type TeleSchedule struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	DoctorID            uuid.UUID `json:"doctor_id"`
	DayOfWeek           int       `json:"day_of_week"`
	StartTime           time.Time `json:"start_time"`
	EndTime             time.Time `json:"end_time"`
	SlotDurationMinutes int       `json:"slot_duration_minutes"`
	IsAvailable         bool      `json:"is_available"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

// ── 11 Tele Recordings ─────────────────────────────────────────────────

type TeleRecording struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	ConsultationID  uuid.UUID  `json:"consultation_id"`
	RecordingURL    string     `json:"recording_url"`
	DurationSeconds *int       `json:"duration_seconds,omitempty"`
	FileSizeBytes   *int64     `json:"file_size_bytes,omitempty"`
	Format          string     `json:"format"`
	StorageProvider *string    `json:"storage_provider,omitempty"`
	RetentionUntil  *time.Time `json:"retention_until,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
}

// ── 12 Tele Billing ────────────────────────────────────────────────────

type TeleBilling struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	ConsultationID uuid.UUID `json:"consultation_id"`
	PatientID      uuid.UUID `json:"patient_id"`
	BillingCode    string    `json:"billing_code"`
	Description    *string   `json:"description,omitempty"`
	Amount         float64   `json:"amount"`
	TaxAmount      float64   `json:"tax_amount"`
	TotalAmount    float64   `json:"total_amount"`
	Status         string    `json:"status"`
	PaymentMethod  *string   `json:"payment_method,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

// ── Response wrappers ──────────────────────────────────────────────────

type TeleConsultationListResponse struct {
	Data []TeleConsultation `json:"data"`
}
type TelePrescriptionListResponse struct {
	Data []TelePrescription `json:"data"`
}
type TeleMonitoringListResponse struct {
	Data []TeleMonitoring `json:"data"`
}
type TeleSOAPNoteListResponse struct {
	Data []TeleSOAPNote `json:"data"`
}
type VirtualWardListResponse struct {
	Data []VirtualWard `json:"data"`
}
type TeleICUSessionListResponse struct {
	Data []TeleICUSession `json:"data"`
}
type CaregiverConnectListResponse struct {
	Data []CaregiverConnect `json:"data"`
}
type RemoteVitalsListResponse struct {
	Data []RemoteVitals `json:"data"`
}
type DigitalReferralListResponse struct {
	Data []DigitalReferral `json:"data"`
}
type TeleScheduleListResponse struct {
	Data []TeleSchedule `json:"data"`
}
type TeleRecordingListResponse struct {
	Data []TeleRecording `json:"data"`
}
type TeleBillingListResponse struct {
	Data []TeleBilling `json:"data"`
}
