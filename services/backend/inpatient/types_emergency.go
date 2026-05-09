package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// ── 01 ER Triage ────────────────────────────────────────────────────

type ERTriage struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	PatientID      uuid.UUID       `json:"patient_id"`
	TriageLevel    int             `json:"triage_level"`
	ChiefComplaint string          `json:"chief_complaint"`
	Vitals         json.RawMessage `json:"vitals,omitempty"`
	NurseID        *uuid.UUID      `json:"nurse_id,omitempty"`
	Status         string          `json:"status"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}

// ── 02 Trauma Workflows ─────────────────────────────────────────────

type ERTraumaWorkflow struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	TraumaType    string     `json:"trauma_type"`
	Severity      string     `json:"severity"`
	TeamLeaderID  *uuid.UUID `json:"team_leader_id,omitempty"`
	Status        string     `json:"status"`
	StartedAt     time.Time  `json:"started_at"`
	CompletedAt   *time.Time `json:"completed_at,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// ── 03 Mass Casualty ────────────────────────────────────────────────

type ERMassCasualty struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	IncidentName   string     `json:"incident_name"`
	IncidentType   string     `json:"incident_type"`
	Location       *string    `json:"location,omitempty"`
	TotalPatients  int        `json:"total_patients"`
	CriticalCount  int        `json:"critical_count"`
	Status         string     `json:"status"`
	DeclaredAt     time.Time  `json:"declared_at"`
	ResolvedAt     *time.Time `json:"resolved_at,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// ── 04 Bed Allocation ───────────────────────────────────────────────

type ERBedAllocation struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	BedNumber         string     `json:"bed_number"`
	WardType          string     `json:"ward_type"`
	Status            string     `json:"status"`
	CurrentPatientID  *uuid.UUID `json:"current_patient_id,omitempty"`
	AllocatedAt       *time.Time `json:"allocated_at,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// ── 05 Blood Emergency ──────────────────────────────────────────────

type ERBloodEmergency struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	BloodGroup      string     `json:"blood_group"`
	UnitsRequired   int        `json:"units_required"`
	UnitsAvailable  int        `json:"units_available"`
	Urgency         string     `json:"urgency"`
	Status          string     `json:"status"`
	RequestedBy     *uuid.UUID `json:"requested_by,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 06 Medico-Legal ─────────────────────────────────────────────────

type ERMedicoLegal struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	CaseNumber         string     `json:"case_number"`
	IncidentType       string     `json:"incident_type"`
	PoliceStation      *string    `json:"police_station,omitempty"`
	FIRNumber          *string    `json:"fir_number,omitempty"`
	ExaminingDoctorID  *uuid.UUID `json:"examining_doctor_id,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// ── 07 Ambulance Handoff ────────────────────────────────────────────

type ERAmbulanceHandoff struct {
	ID                uuid.UUID       `json:"id"`
	TenantID          uuid.UUID       `json:"tenant_id"`
	PatientID         uuid.UUID       `json:"patient_id"`
	AmbulanceID       string          `json:"ambulance_id"`
	ParamedicName     *string         `json:"paramedic_name,omitempty"`
	HandoffTime       time.Time       `json:"handoff_time"`
	VitalSigns        json.RawMessage `json:"vital_signs,omitempty"`
	TreatmentGiven    *string         `json:"treatment_given,omitempty"`
	ReceivingNurseID  *uuid.UUID      `json:"receiving_nurse_id,omitempty"`
	CreatedAt         time.Time       `json:"created_at"`
	UpdatedAt         time.Time       `json:"updated_at"`
}

// ── 08 Patient Tracking ─────────────────────────────────────────────

type ERPatientTracking struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	CurrentLocation string     `json:"current_location"`
	Status          string     `json:"status"`
	EnteredAt       time.Time  `json:"entered_at"`
	ExitedAt        *time.Time `json:"exited_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 09 Staff Roster ─────────────────────────────────────────────────

type ERStaffRoster struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	StaffID     uuid.UUID  `json:"staff_id"`
	Role        string     `json:"role"`
	ShiftStart  time.Time  `json:"shift_start"`
	ShiftEnd    time.Time  `json:"shift_end"`
	IsOnCall    bool       `json:"is_on_call"`
	Status      string     `json:"status"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

// ── 10 Equipment ────────────────────────────────────────────────────

type EREquipment struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	EquipmentName     string     `json:"equipment_name"`
	EquipmentType     string     `json:"equipment_type"`
	SerialNumber      *string    `json:"serial_number,omitempty"`
	Location          *string    `json:"location,omitempty"`
	Status            string     `json:"status"`
	LastMaintenance   *time.Time `json:"last_maintenance,omitempty"`
	NextMaintenance   *time.Time `json:"next_maintenance,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// ── 11 Protocols ────────────────────────────────────────────────────

type ERProtocol struct {
	ID            uuid.UUID       `json:"id"`
	TenantID      uuid.UUID       `json:"tenant_id"`
	ProtocolName  string          `json:"protocol_name"`
	ProtocolType  string          `json:"protocol_type"`
	Description   *string         `json:"description,omitempty"`
	Steps         json.RawMessage `json:"steps,omitempty"`
	Status        string          `json:"status"`
	CreatedBy     *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt     time.Time       `json:"created_at"`
	UpdatedAt     time.Time       `json:"updated_at"`
}

// ── 12 Statistics ───────────────────────────────────────────────────

type ERStatistic struct {
	ID                   uuid.UUID `json:"id"`
	TenantID             uuid.UUID `json:"tenant_id"`
	Period               string    `json:"period"`
	TotalVisits          int       `json:"total_visits"`
	AvgWaitTimeMinutes   *int      `json:"avg_wait_time_minutes,omitempty"`
	AdmissionRate        *float64  `json:"admission_rate,omitempty"`
	MortalityRate        *float64  `json:"mortality_rate,omitempty"`
	AmbulanceArrivals    int       `json:"ambulance_arrivals"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

// ── Response wrappers ───────────────────────────────────────────────

type ERTriageListResponse struct{ Data []ERTriage `json:"data"` }
type ERTraumaWorkflowListResponse struct{ Data []ERTraumaWorkflow `json:"data"` }
type ERMassCasualtyListResponse struct{ Data []ERMassCasualty `json:"data"` }
type ERBedAllocationListResponse struct{ Data []ERBedAllocation `json:"data"` }
type ERBloodEmergencyListResponse struct{ Data []ERBloodEmergency `json:"data"` }
type ERMedicoLegalListResponse struct{ Data []ERMedicoLegal `json:"data"` }
type ERAmbulanceHandoffListResponse struct{ Data []ERAmbulanceHandoff `json:"data"` }
type ERPatientTrackingListResponse struct{ Data []ERPatientTracking `json:"data"` }
type ERStaffRosterListResponse struct{ Data []ERStaffRoster `json:"data"` }
type EREquipmentListResponse struct{ Data []EREquipment `json:"data"` }
type ERProtocolListResponse struct{ Data []ERProtocol `json:"data"` }
type ERStatisticListResponse struct{ Data []ERStatistic `json:"data"` }
