package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type FacilitiesHousekeepingRoster struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	StaffID        *uuid.UUID `json:"staff_id,omitempty"`
	StaffName      string     `json:"staff_name"`
	Designation    string     `json:"designation"`
	Shift          string     `json:"shift"`
	AssignedFloor  *string    `json:"assigned_floor,omitempty"`
	AssignedWards  []string   `json:"assigned_wards"`
	ContactNumber  *string    `json:"contact_number,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type FacilitiesRoomCleaning struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	RoomNumber      string     `json:"room_number"`
	Ward            *string    `json:"ward,omitempty"`
	CleaningType    string     `json:"cleaning_type"`
	CleanedBy       *uuid.UUID `json:"cleaned_by,omitempty"`
	CleaningStart   *time.Time `json:"cleaning_start,omitempty"`
	CleaningEnd     *time.Time `json:"cleaning_end,omitempty"`
	ChecklistItems  []byte     `json:"checklist_items,omitempty"`
	SupervisorID    *uuid.UUID `json:"supervisor_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type FacilitiesInfectionControl struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	RoomNumber      string     `json:"room_number"`
	IsolationType   string     `json:"isolation_type"`
	CleaningAgent   *string    `json:"cleaning_agent,omitempty"`
	CleanedBy       *uuid.UUID `json:"cleaned_by,omitempty"`
	CleaningDate    *time.Time `json:"cleaning_date,omitempty"`
	SwabResult      *string    `json:"swab_result,omitempty"`
	SwabDate        *time.Time `json:"swab_date,omitempty"`
	SupervisorID    *uuid.UUID `json:"supervisor_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type FacilitiesLinenManagement struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	LinenType       string     `json:"linen_type"`
	Quantity        int        `json:"quantity"`
	Ward            *string    `json:"ward,omitempty"`
	RoomNumber      *string    `json:"room_number,omitempty"`
	ChangeDate      *time.Time `json:"change_date,omitempty"`
	ChangedBy       *uuid.UUID `json:"changed_by,omitempty"`
	CollectedBy     *uuid.UUID `json:"collected_by,omitempty"`
	LaundryStatus   string     `json:"laundry_status"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type FacilitiesHvacMonitoring struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	ZoneName          string     `json:"zone_name"`
	Temperature       *float64   `json:"temperature,omitempty"`
	Humidity          *float64   `json:"humidity,omitempty"`
	AirQualityIndex   *int       `json:"air_quality_index,omitempty"`
	FilterStatus      *string    `json:"filter_status,omitempty"`
	LastServiced      *time.Time `json:"last_serviced,omitempty"`
	NextServiceDue    *time.Time `json:"next_service_due,omitempty"`
	TechnicianID      *uuid.UUID `json:"technician_id,omitempty"`
	AlertThreshold    *float64   `json:"alert_threshold,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type FacilitiesFireSafety struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	EquipmentType       string     `json:"equipment_type"`
	Location            string     `json:"location"`
	InstallationDate    *time.Time `json:"installation_date,omitempty"`
	LastInspection      *time.Time `json:"last_inspection,omitempty"`
	NextInspection      *time.Time `json:"next_inspection,omitempty"`
	InspectedBy         *uuid.UUID `json:"inspected_by,omitempty"`
	ExpiryDate          *time.Time `json:"expiry_date,omitempty"`
	MaintenanceHistory  []byte     `json:"maintenance_history,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type FacilitiesVisitorManagement struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	VisitorName     string     `json:"visitor_name"`
	VisitorPhone    *string    `json:"visitor_phone,omitempty"`
	VisitorIDType   *string    `json:"visitor_id_type,omitempty"`
	VisitorIDNumber *string    `json:"visitor_id_number,omitempty"`
	PatientID       *uuid.UUID `json:"patient_id,omitempty"`
	VisitPurpose    *string    `json:"visit_purpose,omitempty"`
	CheckIn         *time.Time `json:"check_in,omitempty"`
	CheckOut        *time.Time `json:"check_out,omitempty"`
	AccompaniedBy   *uuid.UUID `json:"accompanied_by,omitempty"`
	Ward            *string    `json:"ward,omitempty"`
	RoomNumber      *string    `json:"room_number,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type FacilitiesPestControl struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	Area                string     `json:"area"`
	PestType            *string    `json:"pest_type,omitempty"`
	TreatmentDate       *time.Time `json:"treatment_date,omitempty"`
	TreatedBy           *uuid.UUID `json:"treated_by,omitempty"`
	ChemicalsUsed       []string   `json:"chemicals_used"`
	FollowUpDate        *time.Time `json:"follow_up_date,omitempty"`
	EffectivenessRating *int       `json:"effectiveness_rating,omitempty"`
	SupervisorID        *uuid.UUID `json:"supervisor_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type FacilitiesLandscaping struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AreaName        string     `json:"area_name"`
	TaskType        string     `json:"task_type"`
	ScheduledDate   *time.Time `json:"scheduled_date,omitempty"`
	CompletedDate   *time.Time `json:"completed_date,omitempty"`
	AssignedStaff   *uuid.UUID `json:"assigned_staff,omitempty"`
	MaterialsUsed   []string   `json:"materials_used"`
	SupervisorID    *uuid.UUID `json:"supervisor_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type FacilitiesEquipmentMaintenance struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	EquipmentName       string     `json:"equipment_name"`
	EquipmentType       string     `json:"equipment_type"`
	SerialNumber        *string    `json:"serial_number,omitempty"`
	Location            *string    `json:"location,omitempty"`
	PurchaseDate        *time.Time `json:"purchase_date,omitempty"`
	WarrantyExpiry      *time.Time `json:"warranty_expiry,omitempty"`
	LastMaintenance     *time.Time `json:"last_maintenance,omitempty"`
	NextMaintenance     *time.Time `json:"next_maintenance,omitempty"`
	MaintenanceType     *string    `json:"maintenance_type,omitempty"`
	MaintainedBy        *uuid.UUID `json:"maintained_by,omitempty"`
	Cost                *float64   `json:"cost,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type FacilitiesSafetyInspections struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	InspectionType      string     `json:"inspection_type"`
	Area                string     `json:"area"`
	InspectionDate      *time.Time `json:"inspection_date,omitempty"`
	InspectedBy         *uuid.UUID `json:"inspected_by,omitempty"`
	Findings            []string   `json:"findings"`
	Recommendations     []string   `json:"recommendations"`
	CorrectiveActions   []byte     `json:"corrective_actions,omitempty"`
	Score               *float64   `json:"score,omitempty"`
	NextInspection      *time.Time `json:"next_inspection,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type FacilitiesStaffSchedules struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	StaffID             uuid.UUID  `json:"staff_id"`
	StaffName           string     `json:"staff_name"`
	ShiftDate           time.Time  `json:"shift_date"`
	ShiftStart          *time.Time `json:"shift_start,omitempty"`
	ShiftEnd            *time.Time `json:"shift_end,omitempty"`
	Role                string     `json:"role"`
	AssignedArea        *string    `json:"assigned_area,omitempty"`
	SupervisorID        *uuid.UUID `json:"supervisor_id,omitempty"`
	AttendanceStatus    string     `json:"attendance_status"`
	Notes               *string    `json:"notes,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// Response wrappers
type FacilitiesHousekeepingRosterListResponse struct{ Data []FacilitiesHousekeepingRoster `json:"data"` }
type FacilitiesRoomCleaningListResponse struct{ Data []FacilitiesRoomCleaning `json:"data"` }
type FacilitiesInfectionControlListResponse struct{ Data []FacilitiesInfectionControl `json:"data"` }
type FacilitiesLinenManagementListResponse struct{ Data []FacilitiesLinenManagement `json:"data"` }
type FacilitiesHvacMonitoringListResponse struct{ Data []FacilitiesHvacMonitoring `json:"data"` }
type FacilitiesFireSafetyListResponse struct{ Data []FacilitiesFireSafety `json:"data"` }
type FacilitiesVisitorManagementListResponse struct{ Data []FacilitiesVisitorManagement `json:"data"` }
type FacilitiesPestControlListResponse struct{ Data []FacilitiesPestControl `json:"data"` }
type FacilitiesLandscapingListResponse struct{ Data []FacilitiesLandscaping `json:"data"` }
type FacilitiesEquipmentMaintenanceListResponse struct{ Data []FacilitiesEquipmentMaintenance `json:"data"` }
type FacilitiesSafetyInspectionsListResponse struct{ Data []FacilitiesSafetyInspections `json:"data"` }
type FacilitiesStaffSchedulesListResponse struct{ Data []FacilitiesStaffSchedules `json:"data"` }
