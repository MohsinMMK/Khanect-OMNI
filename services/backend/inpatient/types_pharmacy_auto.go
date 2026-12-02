package inpatient

import (
	"time"

	"github.com/google/uuid"
)

// ── 01 Automated Dispensing ──────────────────────────────────────────

type PharmAutoDispensing struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	MachineID         string     `json:"machine_id"`
	MachineLocation   *string    `json:"machine_location,omitempty"`
	DrugName          string     `json:"drug_name"`
	GenericName       *string    `json:"generic_name,omitempty"`
	StockQuantity     int        `json:"stock_quantity"`
	DispensedQuantity int        `json:"dispensed_quantity"`
	PrescriptionID    *uuid.UUID `json:"prescription_id,omitempty"`
	PatientID         *uuid.UUID `json:"patient_id,omitempty"`
	PharmacistID      *uuid.UUID `json:"pharmacist_id,omitempty"`
	DispenseTime      *time.Time `json:"dispense_time,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// ── 02 Robot Integration ─────────────────────────────────────────────

type PharmAutoRobot struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	RobotName           string     `json:"robot_name"`
	RobotModel          *string    `json:"robot_model,omitempty"`
	SerialNumber        *string    `json:"serial_number,omitempty"`
	Location            *string    `json:"location,omitempty"`
	Capabilities        []byte     `json:"capabilities,omitempty"`
	LastMaintenanceDate *time.Time `json:"last_maintenance_date,omitempty"`
	NextMaintenanceDate *time.Time `json:"next_maintenance_date,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 03 Compounding ───────────────────────────────────────────────────

type PharmAutoCompounding struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	CompoundName       string     `json:"compound_name"`
	Formula            *string    `json:"formula,omitempty"`
	Ingredients        []byte     `json:"ingredients,omitempty"`
	BatchSize          int        `json:"batch_size"`
	PreparedBy         *uuid.UUID `json:"prepared_by,omitempty"`
	PreparationDate    *time.Time `json:"preparation_date,omitempty"`
	ExpiryDate         *time.Time `json:"expiry_date,omitempty"`
	QualityCheckPassed *bool      `json:"quality_check_passed,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// ── 04 IV Admixture ──────────────────────────────────────────────────

type PharmAutoIVAdmixture struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           *uuid.UUID `json:"patient_id,omitempty"`
	OrderID             *uuid.UUID `json:"order_id,omitempty"`
	DrugName            string     `json:"drug_name"`
	Concentration       *string    `json:"concentration,omitempty"`
	Diluent             *string    `json:"diluent,omitempty"`
	VolumeML            *int       `json:"volume_ml,omitempty"`
	PreparedBy          *uuid.UUID `json:"prepared_by,omitempty"`
	CheckedBy           *uuid.UUID `json:"checked_by,omitempty"`
	PreparationTime     *time.Time `json:"preparation_time,omitempty"`
	ExpiryTime          *time.Time `json:"expiry_time,omitempty"`
	AdministrationRoute *string    `json:"administration_route,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 05 Antimicrobial Stewardship ─────────────────────────────────────

type PharmAutoAntimicrobial struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               *uuid.UUID `json:"patient_id,omitempty"`
	DrugName                string     `json:"drug_name"`
	Indication              *string    `json:"indication,omitempty"`
	StartDate               time.Time  `json:"start_date"`
	EndDate                 *time.Time `json:"end_date,omitempty"`
	DaysOfTherapy           *int       `json:"days_of_therapy,omitempty"`
	MicrobiologyResults     *string    `json:"microbiology_results,omitempty"`
	DeEscalationRecommended *bool      `json:"de_escalation_recommended,omitempty"`
	PharmacistReview        *string    `json:"pharmacist_review,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

// ── 06 Narcotics Control ─────────────────────────────────────────────

type PharmAutoNarcotic struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	DrugName               string     `json:"drug_name"`
	Schedule               string     `json:"schedule"`
	StockQuantity          int        `json:"stock_quantity"`
	DispensedQuantity      int        `json:"dispensed_quantity"`
	RemainingBalance       int        `json:"remaining_balance"`
	PatientID              *uuid.UUID `json:"patient_id,omitempty"`
	PrescribingPhysicianID *uuid.UUID `json:"prescribing_physician_id,omitempty"`
	DispensingPharmacistID *uuid.UUID `json:"dispensing_pharmacist_id,omitempty"`
	WitnessID              *uuid.UUID `json:"witness_id,omitempty"`
	DispenseDate           *time.Time `json:"dispense_date,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

// ── 07 24/7 Operations ───────────────────────────────────────────────

type PharmAutoOperation struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ShiftDate          time.Time  `json:"shift_date"`
	ShiftType          string     `json:"shift_type"`
	PharmacistID       *uuid.UUID `json:"pharmacist_id,omitempty"`
	TechnicianID       *uuid.UUID `json:"technician_id,omitempty"`
	OrdersProcessed    int        `json:"orders_processed"`
	OrdersVerified     int        `json:"orders_verified"`
	EmergenciesHandled int        `json:"emergencies_handled"`
	Stockouts          int        `json:"stockouts"`
	Notes              *string    `json:"notes,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// ── 08 Inventory Tracking ────────────────────────────────────────────

type PharmAutoInventory struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	DrugName        string     `json:"drug_name"`
	GenericName     *string    `json:"generic_name,omitempty"`
	SKU             *string    `json:"sku,omitempty"`
	BatchNumber     *string    `json:"batch_number,omitempty"`
	StockQuantity   int        `json:"stock_quantity"`
	ReorderLevel    *int       `json:"reorder_level,omitempty"`
	ReorderQuantity *int       `json:"reorder_quantity,omitempty"`
	SupplierID      *uuid.UUID `json:"supplier_id,omitempty"`
	CostPerUnit     *float64   `json:"cost_per_unit,omitempty"`
	ExpiryDate      *time.Time `json:"expiry_date,omitempty"`
	Location        *string    `json:"location,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 09 Prescription Validation ───────────────────────────────────────

type PharmAutoValidation struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PrescriptionID           *uuid.UUID `json:"prescription_id,omitempty"`
	PatientID                *uuid.UUID `json:"patient_id,omitempty"`
	DrugName                 string     `json:"drug_name"`
	Dose                     *string    `json:"dose,omitempty"`
	Frequency                *string    `json:"frequency,omitempty"`
	DurationDays             *int       `json:"duration_days,omitempty"`
	AllergiesChecked         *bool      `json:"allergies_checked,omitempty"`
	DrugInteractionsChecked  *bool      `json:"drug_interactions_checked,omitempty"`
	ContraindicationsChecked *bool      `json:"contraindications_checked,omitempty"`
	PharmacistID             *uuid.UUID `json:"pharmacist_id,omitempty"`
	ValidationResult         *string    `json:"validation_result,omitempty"`
	RejectionReason          *string    `json:"rejection_reason,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

// ── 10 Batch Processing ──────────────────────────────────────────────

type PharmAutoBatch struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	BatchName            string     `json:"batch_name"`
	BatchType            string     `json:"batch_type"`
	DrugName             string     `json:"drug_name"`
	BatchSize            int        `json:"batch_size"`
	PreparedBy           *uuid.UUID `json:"prepared_by,omitempty"`
	PreparationDate      *time.Time `json:"preparation_date,omitempty"`
	ExpiryDate           *time.Time `json:"expiry_date,omitempty"`
	QualityControlResult *string    `json:"quality_control_result,omitempty"`
	ReleasedBy           *uuid.UUID `json:"released_by,omitempty"`
	ReleaseDate          *time.Time `json:"release_date,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

// ── 11 Quality Control ───────────────────────────────────────────────

type PharmAutoQuality struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	BatchID            *uuid.UUID `json:"batch_id,omitempty"`
	DrugName           string     `json:"drug_name"`
	TestType           string     `json:"test_type"`
	TestResult         *string    `json:"test_result,omitempty"`
	TestDate           *time.Time `json:"test_date,omitempty"`
	TestedBy           *uuid.UUID `json:"tested_by,omitempty"`
	ApprovedBy         *uuid.UUID `json:"approved_by,omitempty"`
	SpecificationRange *string    `json:"specification_range,omitempty"`
	DeviationNotes     *string    `json:"deviation_notes,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// ── 12 Compliance Reporting ──────────────────────────────────────────

type PharmAutoCompliance struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ReportName         string     `json:"report_name"`
	ReportPeriod       string     `json:"report_period"`
	ReportType         string     `json:"report_type"`
	DrugSchedule       *string    `json:"drug_schedule,omitempty"`
	TotalTransactions  int        `json:"total_transactions"`
	DiscrepanciesFound int        `json:"discrepancies_found"`
	ComplianceScore    *float64   `json:"compliance_score,omitempty"`
	ReviewedBy         *uuid.UUID `json:"reviewed_by,omitempty"`
	ReviewDate         *time.Time `json:"review_date,omitempty"`
	ActionItems        []byte     `json:"action_items,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// Response wrappers
type PharmAutoDispensingListResponse struct {
	Data []PharmAutoDispensing `json:"data"`
}
type PharmAutoRobotListResponse struct {
	Data []PharmAutoRobot `json:"data"`
}
type PharmAutoCompoundingListResponse struct {
	Data []PharmAutoCompounding `json:"data"`
}
type PharmAutoIVAdmixtureListResponse struct {
	Data []PharmAutoIVAdmixture `json:"data"`
}
type PharmAutoAntimicrobialListResponse struct {
	Data []PharmAutoAntimicrobial `json:"data"`
}
type PharmAutoNarcoticListResponse struct {
	Data []PharmAutoNarcotic `json:"data"`
}
type PharmAutoOperationListResponse struct {
	Data []PharmAutoOperation `json:"data"`
}
type PharmAutoInventoryListResponse struct {
	Data []PharmAutoInventory `json:"data"`
}
type PharmAutoValidationListResponse struct {
	Data []PharmAutoValidation `json:"data"`
}
type PharmAutoBatchListResponse struct {
	Data []PharmAutoBatch `json:"data"`
}
type PharmAutoQualityListResponse struct {
	Data []PharmAutoQuality `json:"data"`
}
type PharmAutoComplianceListResponse struct {
	Data []PharmAutoCompliance `json:"data"`
}
