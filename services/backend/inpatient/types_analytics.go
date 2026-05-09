package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type AnalyticsExecutiveDashboard struct {
	ID               uuid.UUID `json:"id"`
	TenantID         uuid.UUID `json:"tenant_id"`
	DashboardName    string    `json:"dashboard_name"`
	DashboardConfig  json.RawMessage `json:"dashboard_config,omitempty"`
	Status           string    `json:"status"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type AnalyticsRevenue struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	Period              string    `json:"period"`
	TotalRevenue        float64   `json:"total_revenue"`
	InpatientRevenue    float64   `json:"inpatient_revenue"`
	OutpatientRevenue   float64   `json:"outpatient_revenue"`
	PharmacyRevenue     float64   `json:"pharmacy_revenue"`
	DiagnosticsRevenue  float64   `json:"diagnostics_revenue"`
	OtherRevenue        float64   `json:"other_revenue"`
	CreatedAt           time.Time `json:"created_at"`
}

type AnalyticsDemographics struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	AgeGroup   string    `json:"age_group"`
	Gender     *string   `json:"gender,omitempty"`
	Count      int       `json:"count"`
	Period     string    `json:"period"`
	CreatedAt  time.Time `json:"created_at"`
}

type AnalyticsClinicalOutcome struct {
	ID            uuid.UUID `json:"id"`
	TenantID      uuid.UUID `json:"tenant_id"`
	OutcomeType   string    `json:"outcome_type"`
	Department    *string   `json:"department,omitempty"`
	SuccessCount  int       `json:"success_count"`
	TotalCount    int       `json:"total_count"`
	Period        string    `json:"period"`
	CreatedAt     time.Time `json:"created_at"`
}

type AnalyticsOperationalEfficiency struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	MetricName   string    `json:"metric_name"`
	MetricValue  float64   `json:"metric_value"`
	Unit         *string   `json:"unit,omitempty"`
	Department   *string   `json:"department,omitempty"`
	Period       string    `json:"period"`
	CreatedAt    time.Time `json:"created_at"`
}

type AnalyticsPredictiveOccupancy struct {
	ID                   uuid.UUID `json:"id"`
	TenantID             uuid.UUID `json:"tenant_id"`
	WardType             string    `json:"ward_type"`
	PredictedOccupancy   float64   `json:"predicted_occupancy"`
	PredictionDate       time.Time `json:"prediction_date"`
	ConfidenceScore      *float64  `json:"confidence_score,omitempty"`
	CreatedAt            time.Time `json:"created_at"`
}

type AnalyticsALOS struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	Department          string    `json:"department"`
	AvgLengthOfStay     float64   `json:"avg_length_of_stay"`
	Period              string    `json:"period"`
	Benchmark           *float64  `json:"benchmark,omitempty"`
	CreatedAt           time.Time `json:"created_at"`
}

type AnalyticsReadmissionRate struct {
	ID               uuid.UUID `json:"id"`
	TenantID         uuid.UUID `json:"tenant_id"`
	Department       *string   `json:"department,omitempty"`
	ReadmissionCount int       `json:"readmission_count"`
	TotalDischarges  int       `json:"total_discharges"`
	RatePercent      *float64  `json:"rate_percent,omitempty"`
	Period           string    `json:"period"`
	CreatedAt        time.Time `json:"created_at"`
}

type AnalyticsDoctorPerformance struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	DoctorID            uuid.UUID `json:"doctor_id"`
	PatientCount        int       `json:"patient_count"`
	AvgConsultationTime *int      `json:"avg_consultation_time,omitempty"`
	SatisfactionScore   *float64  `json:"satisfaction_score,omitempty"`
	Period              string    `json:"period"`
	CreatedAt           time.Time `json:"created_at"`
}

type AnalyticsDepartmentPnL struct {
	ID          uuid.UUID `json:"id"`
	TenantID    uuid.UUID `json:"tenant_id"`
	Department  string    `json:"department"`
	Revenue     float64   `json:"revenue"`
	Expenses    float64   `json:"expenses"`
	Profit      float64   `json:"profit"`
	Period      string    `json:"period"`
	CreatedAt   time.Time `json:"created_at"`
}

type AnalyticsCustomReport struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	ReportName     string     `json:"report_name"`
	ReportQuery    string     `json:"report_query"`
	ReportConfig   json.RawMessage `json:"report_config,omitempty"`
	CreatedBy      *uuid.UUID `json:"created_by,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type AnalyticsDataExport struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	ExportName   string     `json:"export_name"`
	ExportFormat string     `json:"export_format"`
	ExportQuery  *string    `json:"export_query,omitempty"`
	Status       string     `json:"status"`
	FileURL      *string    `json:"file_url,omitempty"`
	CreatedBy    *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

// Response wrappers
type AnalyticsExecutiveDashboardListResponse struct{ Data []AnalyticsExecutiveDashboard `json:"data"` }
type AnalyticsRevenueListResponse struct{ Data []AnalyticsRevenue `json:"data"` }
type AnalyticsDemographicsListResponse struct{ Data []AnalyticsDemographics `json:"data"` }
type AnalyticsClinicalOutcomeListResponse struct{ Data []AnalyticsClinicalOutcome `json:"data"` }
type AnalyticsOperationalEfficiencyListResponse struct{ Data []AnalyticsOperationalEfficiency `json:"data"` }
type AnalyticsPredictiveOccupancyListResponse struct{ Data []AnalyticsPredictiveOccupancy `json:"data"` }
type AnalyticsALOSListResponse struct{ Data []AnalyticsALOS `json:"data"` }
type AnalyticsReadmissionRateListResponse struct{ Data []AnalyticsReadmissionRate `json:"data"` }
type AnalyticsDoctorPerformanceListResponse struct{ Data []AnalyticsDoctorPerformance `json:"data"` }
type AnalyticsDepartmentPnLListResponse struct{ Data []AnalyticsDepartmentPnL `json:"data"` }
type AnalyticsCustomReportListResponse struct{ Data []AnalyticsCustomReport `json:"data"` }
type AnalyticsDataExportListResponse struct{ Data []AnalyticsDataExport `json:"data"` }
