package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type WasteBioWaste struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	WasteCategory      string     `json:"waste_category"`
	WasteType          string     `json:"waste_type"`
	QuantityKg         *float64   `json:"quantity_kg,omitempty"`
	GeneratingDept     *string    `json:"generating_department,omitempty"`
	RoomNumber         *string    `json:"room_number,omitempty"`
	CollectionTime     *time.Time `json:"collection_time,omitempty"`
	CollectedBy        *string    `json:"collected_by,omitempty"`
	SegregationCorrect *bool      `json:"segregation_correct,omitempty"`
	ColorCode          *string    `json:"color_code,omitempty"`
	DisposalMethod     *string    `json:"disposal_method,omitempty"`
	ManifestNumber     *string    `json:"manifest_number,omitempty"`
	DisposalVendor     *string    `json:"disposal_vendor,omitempty"`
	DisposalDate       *time.Time `json:"disposal_date,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type WasteCssdWorkflow struct {
	ID                        uuid.UUID  `json:"id"`
	TenantID                  uuid.UUID  `json:"tenant_id"`
	InstrumentSet             string     `json:"instrument_set"`
	BatchNumber               string     `json:"batch_number"`
	ReceivedFrom              *string    `json:"received_from,omitempty"`
	ReceivedBy                *uuid.UUID `json:"received_by,omitempty"`
	ReceivedTime              *time.Time `json:"received_time,omitempty"`
	CleaningStart             *time.Time `json:"cleaning_start,omitempty"`
	CleaningEnd               *time.Time `json:"cleaning_end,omitempty"`
	SterilizationStart        *time.Time `json:"sterilization_start,omitempty"`
	SterilizationEnd          *time.Time `json:"sterilization_end,omitempty"`
	SterilizationMethod       *string    `json:"sterilization_method,omitempty"`
	CycleNumber               *string    `json:"cycle_number,omitempty"`
	BiologicalIndicatorPassed *bool      `json:"biological_indicator_passed,omitempty"`
	ChemicalIndicatorPassed   *bool      `json:"chemical_indicator_passed,omitempty"`
	DispatchedTo              *string    `json:"dispatched_to,omitempty"`
	DispatchTime              *time.Time `json:"dispatch_time,omitempty"`
	Status                    string     `json:"status"`
	CreatedAt                 time.Time  `json:"created_at"`
	UpdatedAt                 time.Time  `json:"updated_at"`
}

type WasteSterilization struct {
	ID                        uuid.UUID  `json:"id"`
	TenantID                  uuid.UUID  `json:"tenant_id"`
	AutoclaveID               string     `json:"autoclave_id"`
	CycleNumber               string     `json:"cycle_number"`
	SterilizationMethod       string     `json:"sterilization_method"`
	TemperatureC              *float64   `json:"temperature_c,omitempty"`
	PressureKpa               *float64   `json:"pressure_kpa,omitempty"`
	DurationMinutes           *int       `json:"duration_minutes,omitempty"`
	LoadDescription           *string    `json:"load_description,omitempty"`
	OperatorID                *uuid.UUID `json:"operator_id,omitempty"`
	StartTime                 *time.Time `json:"start_time,omitempty"`
	EndTime                   *time.Time `json:"end_time,omitempty"`
	BiologicalIndicatorResult *string    `json:"biological_indicator_result,omitempty"`
	ChemicalIndicatorResult   *string    `json:"chemical_indicator_result,omitempty"`
	Status                    string     `json:"status"`
	CreatedAt                 time.Time  `json:"created_at"`
	UpdatedAt                 time.Time  `json:"updated_at"`
}

type WasteInstrumentTrace struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	InstrumentName       string     `json:"instrument_name"`
	InstrumentCode       *string    `json:"instrument_code,omitempty"`
	SerialNumber         *string    `json:"serial_number,omitempty"`
	CssdBatchID          *uuid.UUID `json:"cssd_batch_id,omitempty"`
	SterilizationCycleID *uuid.UUID `json:"sterilization_cycle_id,omitempty"`
	LastUsedPatientID    *uuid.UUID `json:"last_used_patient_id,omitempty"`
	LastUsedProcedure    *string    `json:"last_used_procedure,omitempty"`
	LastUsedTime         *time.Time `json:"last_used_time,omitempty"`
	CurrentLocation      *string    `json:"current_location,omitempty"`
	NextMaintenance      *time.Time `json:"next_maintenance,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type WasteAutoclaveMonitoring struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AutoclaveName   string     `json:"autoclave_name"`
	AutoclaveModel  *string    `json:"autoclave_model,omitempty"`
	Location        *string    `json:"location,omitempty"`
	LastCalibration *time.Time `json:"last_calibration,omitempty"`
	NextCalibration *time.Time `json:"next_calibration,omitempty"`
	TotalCycles     *int       `json:"total_cycles,omitempty"`
	FailedCycles    *int       `json:"failed_cycles,omitempty"`
	MaintenanceDue  *time.Time `json:"maintenance_due,omitempty"`
	TechnicianID    *uuid.UUID `json:"technician_id,omitempty"`
	AlertThreshold  *int       `json:"alert_threshold,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type WasteSterilityIndicators struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	IndicatorType        string     `json:"indicator_type"`
	BatchNumber          string     `json:"batch_number"`
	SterilizationCycleID *uuid.UUID `json:"sterilization_cycle_id,omitempty"`
	TestResult           *string    `json:"test_result,omitempty"`
	TestTime             *time.Time `json:"test_time,omitempty"`
	TestedBy             *uuid.UUID `json:"tested_by,omitempty"`
	ExpiryDate           *time.Time `json:"expiry_date,omitempty"`
	Supplier             *string    `json:"supplier,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type WasteSegregationAudit struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	AuditDate          *time.Time `json:"audit_date,omitempty"`
	Auditor            *string    `json:"auditor,omitempty"`
	Department         *string    `json:"department,omitempty"`
	ColorCode          *string    `json:"color_code,omitempty"`
	WasteCategory      *string    `json:"waste_category,omitempty"`
	SegregationCorrect *bool      `json:"segregation_correct,omitempty"`
	LabelingCorrect    *bool      `json:"labeling_correct,omitempty"`
	ContainerCondition *string    `json:"container_condition,omitempty"`
	IssuesFound        []string   `json:"issues_found"`
	CorrectiveActions  []string   `json:"corrective_actions"`
	Score              *float64   `json:"score,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type WasteCssdQuality struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	BatchID          *uuid.UUID `json:"batch_id,omitempty"`
	TestType         string     `json:"test_type"`
	TestDate         *time.Time `json:"test_date,omitempty"`
	TestedBy         *uuid.UUID `json:"tested_by,omitempty"`
	Result           *string    `json:"result,omitempty"`
	Parameters       []byte     `json:"parameters,omitempty"`
	AcceptableLimits *string    `json:"acceptable_limits,omitempty"`
	DeviationNotes   *string    `json:"deviation_notes,omitempty"`
	SupervisorReview *bool      `json:"supervisor_review,omitempty"`
	SupervisorID     *uuid.UUID `json:"supervisor_id,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type WasteDisposalVendor struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	VendorName      string     `json:"vendor_name"`
	ContactPerson   *string    `json:"contact_person,omitempty"`
	Phone           *string    `json:"phone,omitempty"`
	Email           *string    `json:"email,omitempty"`
	LicenseNumber   *string    `json:"license_number,omitempty"`
	LicenseExpiry   *time.Time `json:"license_expiry,omitempty"`
	ServiceAreas    []string   `json:"service_areas"`
	WasteCategories []string   `json:"waste_categories"`
	ContractStart   *time.Time `json:"contract_start,omitempty"`
	ContractEnd     *time.Time `json:"contract_end,omitempty"`
	Rating          *float64   `json:"rating,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type WasteIncineratorLog struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	IncineratorID       string     `json:"incinerator_id"`
	BurnDate            *time.Time `json:"burn_date,omitempty"`
	OperatorID          *uuid.UUID `json:"operator_id,omitempty"`
	WasteCategory       *string    `json:"waste_category,omitempty"`
	QuantityKg          *float64   `json:"quantity_kg,omitempty"`
	BurnTemperatureC    *float64   `json:"burn_temperature_c,omitempty"`
	BurnDurationMinutes *int       `json:"burn_duration_minutes,omitempty"`
	AshWeightKg         *float64   `json:"ash_weight_kg,omitempty"`
	EmissionReadings    []byte     `json:"emission_readings,omitempty"`
	ManifestNumbers     []string   `json:"manifest_numbers"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type WasteCssdTraining struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	StaffID            *uuid.UUID `json:"staff_id,omitempty"`
	StaffName          string     `json:"staff_name"`
	TrainingType       string     `json:"training_type"`
	TrainingDate       *time.Time `json:"training_date,omitempty"`
	Trainer            *string    `json:"trainer,omitempty"`
	CompetencyAssessed *bool      `json:"competency_assessed,omitempty"`
	AssessmentScore    *float64   `json:"assessment_score,omitempty"`
	NextTrainingDue    *time.Time `json:"next_training_due,omitempty"`
	CertificateNumber  *string    `json:"certificate_number,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type WasteReports struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	ReportName      string     `json:"report_name"`
	ReportPeriod    *string    `json:"report_period,omitempty"`
	ReportType      *string    `json:"report_type,omitempty"`
	TotalWasteKg    *float64   `json:"total_waste_kg,omitempty"`
	WasteByCategory []byte     `json:"waste_by_category,omitempty"`
	DisposalCost    *float64   `json:"disposal_cost,omitempty"`
	ComplianceScore *float64   `json:"compliance_score,omitempty"`
	Findings        []string   `json:"findings"`
	Recommendations []string   `json:"recommendations"`
	GeneratedBy     *uuid.UUID `json:"generated_by,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// Response wrappers
type WasteBioWasteListResponse struct {
	Data []WasteBioWaste `json:"data"`
}
type WasteCssdWorkflowListResponse struct {
	Data []WasteCssdWorkflow `json:"data"`
}
type WasteSterilizationListResponse struct {
	Data []WasteSterilization `json:"data"`
}
type WasteInstrumentTraceListResponse struct {
	Data []WasteInstrumentTrace `json:"data"`
}
type WasteAutoclaveMonitoringListResponse struct {
	Data []WasteAutoclaveMonitoring `json:"data"`
}
type WasteSterilityIndicatorsListResponse struct {
	Data []WasteSterilityIndicators `json:"data"`
}
type WasteSegregationAuditListResponse struct {
	Data []WasteSegregationAudit `json:"data"`
}
type WasteCssdQualityListResponse struct {
	Data []WasteCssdQuality `json:"data"`
}
type WasteDisposalVendorListResponse struct {
	Data []WasteDisposalVendor `json:"data"`
}
type WasteIncineratorLogListResponse struct {
	Data []WasteIncineratorLog `json:"data"`
}
type WasteCssdTrainingListResponse struct {
	Data []WasteCssdTraining `json:"data"`
}
type WasteReportsListResponse struct {
	Data []WasteReports `json:"data"`
}
