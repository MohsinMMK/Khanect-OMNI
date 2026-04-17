// Package reports provides the reports domain service.
package reports

import (
	"fmt"
	"time"

	"github.com/google/uuid"
)

// ReportType represents different types of reports.
type ReportType string

const (
	ReportTypeInventorySummary  ReportType = "inventory_summary"
	ReportTypeLowStock          ReportType = "low_stock"
	ReportTypeUsage             ReportType = "usage"
	ReportTypeValuation         ReportType = "valuation"
	ReportTypeStockMovement     ReportType = "stock_movement"
	ReportTypeCategoryBreakdown ReportType = "category_breakdown"
	ReportTypeBillingSummary    ReportType = "billing_summary"
)

// ReportFormat represents export formats.
type ReportFormat string

const (
	FormatJSON ReportFormat = "json"
	FormatCSV  ReportFormat = "csv"
	FormatPDF  ReportFormat = "pdf"
	FormatXLSX ReportFormat = "xlsx"
)

// IsValidReportType checks if a report type is valid.
func IsValidReportType(s string) bool {
	switch ReportType(s) {
	case ReportTypeInventorySummary, ReportTypeLowStock, ReportTypeUsage,
		ReportTypeValuation, ReportTypeStockMovement, ReportTypeCategoryBreakdown,
		ReportTypeBillingSummary:
		return true
	}
	return false
}

// ScheduledReport represents a scheduled report configuration.
type ScheduledReport struct {
	ID         uuid.UUID         `json:"id"`
	TenantID   uuid.UUID         `json:"tenant_id"`
	Name       string            `json:"name"`
	ReportType ReportType        `json:"report_type"`
	Format     ReportFormat      `json:"format"`
	Schedule   string            `json:"schedule"` // cron expression
	Recipients []string          `json:"recipients"`
	Parameters *ReportParameters `json:"parameters,omitempty"`
	IsActive   bool              `json:"is_active"`
	LastRunAt  *time.Time        `json:"last_run_at,omitempty"`
	NextRunAt  *time.Time        `json:"next_run_at,omitempty"`
	CreatedAt  time.Time         `json:"created_at"`
	UpdatedAt  time.Time         `json:"updated_at"`
	CreatedBy  uuid.UUID         `json:"created_by"`
}

// ReportParameters contains configurable report parameters.
type ReportParameters struct {
	Category  *string `json:"category,omitempty"`
	Location  *string `json:"location,omitempty"`
	StartDate *string `json:"start_date,omitempty"`
	EndDate   *string `json:"end_date,omitempty"`
}

// ---- Inventory Reports ----

// InventorySummaryReport provides a high-level overview of inventory.
type InventorySummaryReport struct {
	GeneratedAt     time.Time         `json:"generated_at"`
	TenantID        uuid.UUID         `json:"tenant_id"`
	TotalItems      int               `json:"total_items"`
	TotalCategories int               `json:"total_categories"`
	TotalValue      int64             `json:"total_value"` // paisa
	LowStockItems   int               `json:"low_stock_items"`
	OutOfStockItems int               `json:"out_of_stock_items"`
	CategorySummary []CategorySummary `json:"category_summary"`
	LocationSummary []LocationSummary `json:"location_summary"`
}

// CategorySummary represents summary by category.
type CategorySummary struct {
	Category      string `json:"category"`
	ItemCount     int    `json:"item_count"`
	TotalQuantity int    `json:"total_quantity"`
	TotalValue    int64  `json:"total_value"` // paisa
	LowStockCount int    `json:"low_stock_count"`
}

// LocationSummary represents summary by location.
type LocationSummary struct {
	Location      string `json:"location"`
	ItemCount     int    `json:"item_count"`
	TotalQuantity int    `json:"total_quantity"`
	TotalValue    int64  `json:"total_value"` // paisa
	LowStockCount int    `json:"low_stock_count"`
}

// LowStockReport lists items below reorder point.
type LowStockReport struct {
	GeneratedAt time.Time      `json:"generated_at"`
	TenantID    uuid.UUID      `json:"tenant_id"`
	TotalItems  int            `json:"total_items"`
	TotalValue  int64          `json:"total_value_at_risk"` // paisa
	Items       []LowStockItem `json:"items"`
}

// LowStockItem represents a single low stock item in report.
type LowStockItem struct {
	ID              uuid.UUID `json:"id"`
	Name            string    `json:"name"`
	SKU             string    `json:"sku"`
	Category        string    `json:"category"`
	CurrentQuantity int       `json:"current_quantity"`
	ReorderPoint    int       `json:"reorder_point"`
	ReorderQuantity int       `json:"reorder_quantity"`
	UnitCost        *int64    `json:"unit_cost,omitempty"`
	Location        string    `json:"location"`
	SupplierName    *string   `json:"supplier_name,omitempty"`
}

// UsageReport represents consumption over time.
type UsageReport struct {
	GeneratedAt       time.Time       `json:"generated_at"`
	TenantID          uuid.UUID       `json:"tenant_id"`
	PeriodStart       string          `json:"period_start"`
	PeriodEnd         string          `json:"period_end"`
	TotalConsumed     int             `json:"total_consumed"`
	TotalValue        int64           `json:"total_value"` // paisa
	DailyBreakdown    []DailyUsage    `json:"daily_breakdown"`
	CategoryBreakdown []CategoryUsage `json:"category_breakdown"`
	TopItems          []ItemUsage     `json:"top_items"`
}

// DailyUsage represents usage for a single day.
type DailyUsage struct {
	Date       string `json:"date"`
	ItemsUsed  int    `json:"items_used"`
	TotalQty   int    `json:"total_quantity"`
	TotalValue int64  `json:"total_value"` // paisa
}

// CategoryUsage represents usage by category.
type CategoryUsage struct {
	Category   string  `json:"category"`
	ItemsUsed  int     `json:"items_used"`
	TotalQty   int     `json:"total_quantity"`
	TotalValue int64   `json:"total_value"` // paisa
	Percentage float64 `json:"percentage"`
}

// ItemUsage represents usage for a specific item.
type ItemUsage struct {
	ID           uuid.UUID `json:"id"`
	Name         string    `json:"name"`
	SKU          string    `json:"sku"`
	Category     string    `json:"category"`
	TotalQty     int       `json:"total_quantity"`
	TotalValue   int64     `json:"total_value"` // paisa
	Transactions int       `json:"transaction_count"`
}

// ValuationReport provides inventory valuation details.
type ValuationReport struct {
	GeneratedAt        time.Time           `json:"generated_at"`
	TenantID           uuid.UUID           `json:"tenant_id"`
	Method             string              `json:"valuation_method"` // FIFO, LIFO, Average
	TotalValue         int64               `json:"total_value"`      // paisa
	TotalQuantity      int                 `json:"total_quantity"`
	CategoryValuations []CategoryValuation `json:"category_valuations"`
	LocationValuations []LocationValuation `json:"location_valuations"`
}

// CategoryValuation represents valuation by category.
type CategoryValuation struct {
	Category      string  `json:"category"`
	ItemCount     int     `json:"item_count"`
	TotalQuantity int     `json:"total_quantity"`
	TotalValue    int64   `json:"total_value"`   // paisa
	AvgUnitCost   int64   `json:"avg_unit_cost"` // paisa
	Percentage    float64 `json:"percentage"`
}

// LocationValuation represents valuation by location.
type LocationValuation struct {
	Location      string `json:"location"`
	ItemCount     int    `json:"item_count"`
	TotalQuantity int    `json:"total_quantity"`
	TotalValue    int64  `json:"total_value"`   // paisa
	AvgUnitCost   int64  `json:"avg_unit_cost"` // paisa
}

// StockMovementReport tracks all adjustments.
type StockMovementReport struct {
	GeneratedAt     time.Time         `json:"generated_at"`
	TenantID        uuid.UUID         `json:"tenant_id"`
	PeriodStart     string            `json:"period_start"`
	PeriodEnd       string            `json:"period_end"`
	TotalMovements  int               `json:"total_movements"`
	NetChange       int               `json:"net_change"`
	MovementSummary []MovementSummary `json:"movement_summary"`
	DailyMovements  []DailyMovement   `json:"daily_movements"`
}

// MovementSummary aggregates by reason.
type MovementSummary struct {
	Reason    string `json:"reason"`
	Count     int    `json:"count"`
	TotalIn   int    `json:"total_in"`
	TotalOut  int    `json:"total_out"`
	NetChange int    `json:"net_change"`
}

// DailyMovement represents movements for a single day.
type DailyMovement struct {
	Date      string `json:"date"`
	Movements int    `json:"movements"`
	NetChange int    `json:"net_change"`
}

// ---- Request/Response Types ----

type GenerateReportRequest struct {
	ReportType string `json:"report_type"`
	Format     string `json:"format,omitempty"`
	StartDate  string `json:"start_date,omitempty"`
	EndDate    string `json:"end_date,omitempty"`
	Category   string `json:"category,omitempty"`
	Location   string `json:"location,omitempty"`
}

type ReportListCriteria struct {
	ReportType string `json:"report_type,omitempty"`
	FromDate   string `json:"from_date,omitempty"`
	ToDate     string `json:"to_date,omitempty"`
	Page       int    `json:"page"`
	Limit      int    `json:"limit"`
}

type ScheduledReportListCriteria struct {
	IsActive string `json:"is_active,omitempty"`
	Page     int    `json:"page"`
	Limit    int    `json:"limit"`
}

type ScheduledReportListResponse struct {
	Data       []ScheduledReport `json:"data"`
	Total      int               `json:"total"`
	Page       int               `json:"page"`
	Limit      int               `json:"limit"`
	TotalPages int               `json:"total_pages"`
}

type ReportHistoryResponse struct {
	Data  []ReportMetadata `json:"data"`
	Total int              `json:"total"`
}

type CreateScheduledReportRequest struct {
	Name       string            `json:"name"`
	ReportType ReportType        `json:"report_type"`
	Format     ReportFormat      `json:"format"`
	Schedule   string            `json:"schedule"` // cron expression
	Recipients []string          `json:"recipients"`
	Parameters *ReportParameters `json:"parameters,omitempty"`
}

type UpdateScheduledReportRequest struct {
	Name       *string           `json:"name,omitempty"`
	Format     *ReportFormat     `json:"format,omitempty"`
	Schedule   *string           `json:"schedule,omitempty"`
	Recipients []string          `json:"recipients,omitempty"`
	Parameters *ReportParameters `json:"parameters,omitempty"`
	IsActive   *bool             `json:"is_active,omitempty"`
}

// ---- Report Metadata ----

type ReportMetadata struct {
	ID          uuid.UUID    `json:"id"`
	TenantID    uuid.UUID    `json:"tenant_id"`
	ReportType  ReportType   `json:"report_type"`
	Format      ReportFormat `json:"format"`
	GeneratedAt time.Time    `json:"generated_at"`
	GeneratedBy uuid.UUID    `json:"generated_by"`
	PeriodStart *string      `json:"period_start,omitempty"`
	PeriodEnd   *string      `json:"period_end,omitempty"`
	FileSize    int64        `json:"file_size"`
	DownloadURL *string      `json:"download_url,omitempty"`
	ExpiresAt   *time.Time   `json:"expires_at,omitempty"`
}

// ReportJob represents a scheduled report job execution.
type ReportJob struct {
	ID                uuid.UUID  `json:"id"`
	ScheduledReportID uuid.UUID  `json:"scheduled_report_id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	Status            string     `json:"status"` // pending, running, completed, failed
	StartedAt         time.Time  `json:"started_at"`
	CompletedAt       *time.Time `json:"completed_at,omitempty"`
	ErrorMessage      *string    `json:"error_message,omitempty"`
	ReportID          *uuid.UUID `json:"report_id,omitempty"`
}

// ---- Analytics Types ----

// DailyBedOccupancy represents a single day's occupancy data.
type DailyBedOccupancy struct {
	Date          string  `json:"date"`
	WardID        string  `json:"ward_id,omitempty"`
	WardName      string  `json:"ward_name,omitempty"`
	TotalBeds     int     `json:"total_beds"`
	OccupiedBeds  int     `json:"occupied_beds"`
	OccupancyRate float64 `json:"occupancy_rate"`
}

// BedOccupancyForecast represents a 7-day bed occupancy prediction.
type BedOccupancyForecast struct {
	GeneratedAt   time.Time            `json:"generated_at"`
	TenantID      uuid.UUID            `json:"tenant_id"`
	WardID        *string              `json:"ward_id,omitempty"`
	WardName      *string              `json:"ward_name,omitempty"`
	Historical    []DailyBedOccupancy  `json:"historical"`
	Forecast      []ForecastDay        `json:"forecast"`
	AccuracyScore float64              `json:"accuracy_score"` // 0-1, based on historical fit
}

// ForecastDay represents a single predicted day.
type ForecastDay struct {
	Date          string  `json:"date"`
	PredictedRate float64 `json:"predicted_rate"`
	LowerBound    float64 `json:"lower_bound"`
	UpperBound    float64 `json:"upper_bound"`
	Confidence    float64 `json:"confidence"` // 0-1
}

// RevenueLeakagePattern represents a detected revenue anomaly.
type RevenueLeakagePattern struct {
	ID          uuid.UUID `json:"id"`
	PatternType string    `json:"pattern_type"` // unbilled_service, no_show, claim_rejection
	Severity    string    `json:"severity"`     // critical, warning, info
	Title       string    `json:"title"`
	Description string    `json:"description"`
	AmountAtRisk int64    `json:"amount_at_risk"` // paisa
	Count       int       `json:"count"`
	PatientID   *string   `json:"patient_id,omitempty"`
	PatientName *string   `json:"patient_name,omitempty"`
	DetectedAt  time.Time `json:"detected_at"`
}

// RevenueLeakageReport aggregates all detected patterns.
type RevenueLeakageReport struct {
	GeneratedAt      time.Time               `json:"generated_at"`
	TenantID         uuid.UUID               `json:"tenant_id"`
	PeriodStart      string                  `json:"period_start"`
	PeriodEnd        string                  `json:"period_end"`
	TotalPatterns    int                     `json:"total_patterns"`
	TotalAtRisk      int64                   `json:"total_at_risk"` // paisa
	Patterns         []RevenueLeakagePattern `json:"patterns"`
	PatternsByType   map[string]int          `json:"patterns_by_type"`
}

// VoiceEscalationMetrics represents P0 escalation statistics.
type VoiceEscalationMetrics struct {
	GeneratedAt            time.Time `json:"generated_at"`
	TenantID               uuid.UUID `json:"tenant_id"`
	PeriodStart            string    `json:"period_start"`
	PeriodEnd              string    `json:"period_end"`
	TotalEscalations       int       `json:"total_escalations"`
	AvgTimeToEscalationSec float64   `json:"avg_time_to_escalation_sec"`
	EscalationRate         float64   `json:"escalation_rate"` // 0-1
	P0CasesResolved        int       `json:"p0_cases_resolved"`
	P0CasesOpen            int       `json:"p0_cases_open"`
	TrendVsLastPeriod      float64   `json:"trend_vs_last_period"` // percentage change
}

// PredictiveAnalyticsResponse wraps all analytics for the dashboard.
type PredictiveAnalyticsResponse struct {
	BedOccupancyForecast   *BedOccupancyForecast   `json:"bed_occupancy_forecast,omitempty"`
	RevenueLeakage         *RevenueLeakageReport   `json:"revenue_leakage,omitempty"`
	VoiceEscalationMetrics *VoiceEscalationMetrics `json:"voice_escalation_metrics,omitempty"`
	GeneratedAt            time.Time               `json:"generated_at"`
}

// ---- Helper Functions ----

// FormatCurrency formats paisa amount for display (e.g., 10000 -> "100.00")
func FormatCurrency(paisa int64) string {
	rupees := float64(paisa) / 100
	return fmt.Sprintf("%.2f", rupees)
}

// ParsePeriod parses date strings and returns validated range.
func ParsePeriod(startDate, endDate string) (string, string, error) {
	start := startDate
	end := endDate

	if start == "" {
		// Default to 30 days ago
		start = time.Now().AddDate(0, 0, -30).Format("2006-01-02")
	}
	if end == "" {
		end = time.Now().Format("2006-01-02")
	}

	// Validate dates
	_, err := time.Parse("2006-01-02", start)
	if err != nil {
		return "", "", fmt.Errorf("invalid start_date format: %w", err)
	}
	_, err = time.Parse("2006-01-02", end)
	if err != nil {
		return "", "", fmt.Errorf("invalid end_date format: %w", err)
	}

	return start, end, nil
}

// CalculatePercentage calculates percentage safely.
func CalculatePercentage(part, total int64) float64 {
	if total == 0 {
		return 0
	}
	return float64(part) * 100 / float64(total)
}
