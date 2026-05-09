package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// ── 01 Ambulance Fleet ──────────────────────────────────────────────

type AmbulanceFleet struct {
	ID                       uuid.UUID       `json:"id"`
	TenantID                 uuid.UUID       `json:"tenant_id"`
	VehicleNumber            string          `json:"vehicle_number"`
	VehicleType              string          `json:"vehicle_type"`
	Make                     *string         `json:"make,omitempty"`
	Model                    *string         `json:"model,omitempty"`
	Year                     *int            `json:"year,omitempty"`
	RegistrationNumber       string          `json:"registration_number"`
	InsuranceExpiry          *time.Time      `json:"insurance_expiry,omitempty"`
	FitnessCertificateExpiry *time.Time      `json:"fitness_certificate_expiry,omitempty"`
	Status                   string          `json:"status"`
	CurrentLocation          *string         `json:"current_location,omitempty"`
	FuelCapacity             *float64        `json:"fuel_capacity,omitempty"`
	CreatedAt                time.Time       `json:"created_at"`
	UpdatedAt                time.Time       `json:"updated_at"`
}

// ── 02 Ambulance GPS Tracking ───────────────────────────────────────

type AmbulanceGPSTracking struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	AmbulanceID uuid.UUID  `json:"ambulance_id"`
	Latitude    float64    `json:"latitude"`
	Longitude   float64    `json:"longitude"`
	Speed       *float64   `json:"speed,omitempty"`
	Heading     *float64   `json:"heading,omitempty"`
	RecordedAt  time.Time  `json:"recorded_at"`
	CreatedAt   time.Time  `json:"created_at"`
}

// ── 03 Ambulance Dispatch ───────────────────────────────────────────

type AmbulanceDispatch struct {
	ID                     uuid.UUID       `json:"id"`
	TenantID               uuid.UUID       `json:"tenant_id"`
	DispatchCode           string          `json:"dispatch_code"`
	AmbulanceID            *uuid.UUID      `json:"ambulance_id,omitempty"`
	PatientID              *uuid.UUID      `json:"patient_id,omitempty"`
	PickupAddress          string          `json:"pickup_address"`
	PickupLatitude         *float64        `json:"pickup_latitude,omitempty"`
	PickupLongitude        *float64        `json:"pickup_longitude,omitempty"`
	DestinationAddress     *string         `json:"destination_address,omitempty"`
	DestinationLatitude    *float64        `json:"destination_latitude,omitempty"`
	DestinationLongitude   *float64        `json:"destination_longitude,omitempty"`
	Priority               string          `json:"priority"`
	Status                 string          `json:"status"`
	DispatchedAt           time.Time       `json:"dispatched_at"`
	ArrivedAt              *time.Time      `json:"arrived_at,omitempty"`
	CompletedAt            *time.Time      `json:"completed_at,omitempty"`
	DispatcherID           uuid.UUID       `json:"dispatcher_id"`
	CrewMembers            []uuid.UUID     `json:"crew_members,omitempty"`
	Remarks                *string         `json:"remarks,omitempty"`
	CreatedAt              time.Time       `json:"created_at"`
	UpdatedAt              time.Time       `json:"updated_at"`
}

// ── 04 Ambulance Patient Handoff ────────────────────────────────────

type AmbulancePatientHandoff struct {
	ID                      uuid.UUID       `json:"id"`
	TenantID                uuid.UUID       `json:"tenant_id"`
	DispatchID              uuid.UUID       `json:"dispatch_id"`
	PatientID               *uuid.UUID      `json:"patient_id,omitempty"`
	HandoffFrom             uuid.UUID       `json:"handoff_from"`
	HandoffTo               uuid.UUID       `json:"handoff_to"`
	VitalSigns              json.RawMessage `json:"vital_signs,omitempty"`
	TreatmentGiven          *string         `json:"treatment_given,omitempty"`
	MedicationsAdministered *string         `json:"medications_administered,omitempty"`
	HandoffTime             time.Time       `json:"handoff_time"`
	ReceivingFacility       *string         `json:"receiving_facility,omitempty"`
	ReceivingDepartment     *string         `json:"receiving_department,omitempty"`
	SignatureFrom           *string         `json:"signature_from,omitempty"`
	SignatureTo             *string         `json:"signature_to,omitempty"`
	CreatedAt               time.Time       `json:"created_at"`
}

// ── 05 Ambulance Maintenance ────────────────────────────────────────

type AmbulanceMaintenance struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	AmbulanceID      uuid.UUID  `json:"ambulance_id"`
	MaintenanceType  string     `json:"maintenance_type"`
	Description      *string    `json:"description,omitempty"`
	ScheduledDate    time.Time  `json:"scheduled_date"`
	CompletedDate    *time.Time `json:"completed_date,omitempty"`
	Cost             float64    `json:"cost"`
	ServiceProvider  *string    `json:"service_provider,omitempty"`
	Status           string     `json:"status"`
	NextDueDate      *time.Time `json:"next_due_date,omitempty"`
	CreatedBy        *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// ── 06 Ambulance Fuel Tracking ──────────────────────────────────────

type AmbulanceFuelTracking struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AmbulanceID     uuid.UUID  `json:"ambulance_id"`
	FuelDate        time.Time  `json:"fuel_date"`
	FuelType        string     `json:"fuel_type"`
	QuantityLiters  float64    `json:"quantity_liters"`
	CostPerLiter    float64    `json:"cost_per_liter"`
	TotalCost       float64    `json:"total_cost"`
	OdometerReading *float64   `json:"odometer_reading,omitempty"`
	FuelStation     *string    `json:"fuel_station,omitempty"`
	PaymentMethod   *string    `json:"payment_method,omitempty"`
	RecordedBy      *uuid.UUID `json:"recorded_by,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
}

// ── 07 Ambulance Response Analytics ─────────────────────────────────

type AmbulanceResponseAnalytics struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	DispatchID           *uuid.UUID `json:"dispatch_id,omitempty"`
	ResponseTimeSeconds  *int       `json:"response_time_seconds,omitempty"`
	SceneTimeSeconds     *int       `json:"scene_time_seconds,omitempty"`
	TransportTimeSeconds *int       `json:"transport_time_seconds,omitempty"`
	TotalTimeSeconds     *int       `json:"total_time_seconds,omitempty"`
	DistanceKm           *float64   `json:"distance_km,omitempty"`
	Priority             string     `json:"priority"`
	Outcome              *string    `json:"outcome,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
}

// ── 08 Ambulance Staff ──────────────────────────────────────────────

type AmbulanceStaff struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	StaffID            uuid.UUID  `json:"staff_id"`
	Role               string     `json:"role"`
	CertificationNumber *string   `json:"certification_number,omitempty"`
	CertificationExpiry *time.Time `json:"certification_expiry,omitempty"`
	ShiftPreference    *string    `json:"shift_preference,omitempty"`
	Status             string     `json:"status"`
	AssignedAmbulanceID *uuid.UUID `json:"assigned_ambulance_id,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// ── 09 Ambulance Equipment ──────────────────────────────────────────

type AmbulanceEquipment struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AmbulanceID     uuid.UUID  `json:"ambulance_id"`
	EquipmentName   string     `json:"equipment_name"`
	EquipmentType   string     `json:"equipment_type"`
	SerialNumber    *string    `json:"serial_number,omitempty"`
	Quantity        int        `json:"quantity"`
	Condition       string     `json:"condition"`
	ExpiryDate      *time.Time `json:"expiry_date,omitempty"`
	LastCheckedDate *time.Time `json:"last_checked_date,omitempty"`
	NextCheckDate   *time.Time `json:"next_check_date,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 10 Ambulance Routes ─────────────────────────────────────────────

type AmbulanceRoute struct {
	ID                      uuid.UUID   `json:"id"`
	TenantID                uuid.UUID   `json:"tenant_id"`
	RouteName               string      `json:"route_name"`
	StartLocation           string      `json:"start_location"`
	EndLocation             string      `json:"end_location"`
	Waypoints               []string    `json:"waypoints,omitempty"`
	EstimatedDistanceKm     *float64    `json:"estimated_distance_km,omitempty"`
	EstimatedDurationMinutes *int       `json:"estimated_duration_minutes,omitempty"`
	RouteType               string      `json:"route_type"`
	Status                  string      `json:"status"`
	CreatedAt               time.Time   `json:"created_at"`
	UpdatedAt               time.Time   `json:"updated_at"`
}

// ── 11 Ambulance Incidents ──────────────────────────────────────────

type AmbulanceIncident struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	IncidentNumber   string     `json:"incident_number"`
	AmbulanceID      *uuid.UUID `json:"ambulance_id,omitempty"`
	DispatchID       *uuid.UUID `json:"dispatch_id,omitempty"`
	IncidentType     string     `json:"incident_type"`
	Description      *string    `json:"description,omitempty"`
	Severity         string     `json:"severity"`
	OccurredAt       time.Time  `json:"occurred_at"`
	ReportedBy       *uuid.UUID `json:"reported_by,omitempty"`
	Status           string     `json:"status"`
	ResolutionNotes  *string    `json:"resolution_notes,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// ── 12 Ambulance Schedules ──────────────────────────────────────────

type AmbulanceSchedule struct {
	ID            uuid.UUID   `json:"id"`
	TenantID      uuid.UUID   `json:"tenant_id"`
	AmbulanceID   uuid.UUID   `json:"ambulance_id"`
	ScheduleDate  time.Time   `json:"schedule_date"`
	ShiftStart    time.Time   `json:"shift_start"`
	ShiftEnd      time.Time   `json:"shift_end"`
	CrewMembers   []uuid.UUID `json:"crew_members,omitempty"`
	RouteID       *uuid.UUID  `json:"route_id,omitempty"`
	Status        string      `json:"status"`
	Notes         *string     `json:"notes,omitempty"`
	CreatedAt     time.Time   `json:"created_at"`
	UpdatedAt     time.Time   `json:"updated_at"`
}

// ── Response wrappers ───────────────────────────────────────────────

type AmbulanceFleetListResponse struct{ Data []AmbulanceFleet `json:"data"` }
type AmbulanceGPSTrackingListResponse struct{ Data []AmbulanceGPSTracking `json:"data"` }
type AmbulanceDispatchListResponse struct{ Data []AmbulanceDispatch `json:"data"` }
type AmbulancePatientHandoffListResponse struct{ Data []AmbulancePatientHandoff `json:"data"` }
type AmbulanceMaintenanceListResponse struct{ Data []AmbulanceMaintenance `json:"data"` }
type AmbulanceFuelTrackingListResponse struct{ Data []AmbulanceFuelTracking `json:"data"` }
type AmbulanceResponseAnalyticsListResponse struct{ Data []AmbulanceResponseAnalytics `json:"data"` }
type AmbulanceStaffListResponse struct{ Data []AmbulanceStaff `json:"data"` }
type AmbulanceEquipmentListResponse struct{ Data []AmbulanceEquipment `json:"data"` }
type AmbulanceRouteListResponse struct{ Data []AmbulanceRoute `json:"data"` }
type AmbulanceIncidentListResponse struct{ Data []AmbulanceIncident `json:"data"` }
type AmbulanceScheduleListResponse struct{ Data []AmbulanceSchedule `json:"data"` }
