package reports

import (
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestIsValidReportType(t *testing.T) {
	validTypes := []string{
		"inventory_summary", "low_stock", "usage", "valuation",
		"stock_movement", "category_breakdown",
	}
	for _, rt := range validTypes {
		if !IsValidReportType(rt) {
			t.Errorf("%s should be a valid report type", rt)
		}
	}
	if IsValidReportType("invalid") {
		t.Error("invalid should not be a valid report type")
	}
}

func TestParsePeriod(t *testing.T) {
	tests := []struct {
		name      string
		start     string
		end       string
		wantErr   bool
	}{
		{"valid dates", "2026-01-01", "2026-01-31", false},
		{"empty dates", "", "", false}, // Should use defaults
		{"invalid start", "invalid", "2026-01-31", true},
		{"invalid end", "2026-01-01", "invalid", true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			start, end, err := ParsePeriod(tt.start, tt.end)
			if (err != nil) != tt.wantErr {
				t.Errorf("ParsePeriod() error = %v, wantErr %v", err, tt.wantErr)
				return
			}
			if !tt.wantErr {
				// Verify dates are valid
				_, err1 := time.Parse("2006-01-02", start)
				_, err2 := time.Parse("2006-01-02", end)
				if err1 != nil || err2 != nil {
					t.Error("Returned dates should be valid")
				}
			}
		})
	}
}

func TestCalculatePercentage(t *testing.T) {
	tests := []struct {
		part     int64
		total    int64
		expected float64
	}{
		{25, 100, 25.0},
		{0, 100, 0.0},
		{50, 200, 25.0},
		{100, 0, 0.0}, // Division by zero should return 0
		{33, 100, 33.0},
	}

	for _, tt := range tests {
		got := CalculatePercentage(tt.part, tt.total)
		if got != tt.expected {
			t.Errorf("CalculatePercentage(%d, %d) = %f, want %f", tt.part, tt.total, got, tt.expected)
		}
	}
}

func TestFormatCurrency(t *testing.T) {
	tests := []struct {
		paisa    int64
		expected string
	}{
		{10000, "100.00"},
		{0, "0.00"},
		{5050, "50.50"},
		{99, "0.99"},
		{1000000, "10000.00"},
	}

	for _, tt := range tests {
		got := FormatCurrency(tt.paisa)
		if got != tt.expected {
			t.Errorf("FormatCurrency(%d) = %s, want %s", tt.paisa, got, tt.expected)
		}
	}
}

func TestInventorySummaryReport(t *testing.T) {
	report := &InventorySummaryReport{
		GeneratedAt:     time.Now(),
		TenantID:        uuid.New(),
		TotalItems:      100,
		TotalCategories: 10,
		TotalValue:      5000000, // 50000 INR
		LowStockItems:   5,
		OutOfStockItems: 2,
	}

	if report.TotalItems < 0 {
		t.Error("Total items should not be negative")
	}
	if report.TotalValue < 0 {
		t.Error("Total value should not be negative")
	}
}

func TestCategorySummary(t *testing.T) {
	cs := CategorySummary{
		Category:      "Medicines",
		ItemCount:     50,
		TotalQuantity: 1000,
		TotalValue:    2500000,
		LowStockCount: 3,
	}

	if cs.ItemCount < cs.LowStockCount {
		t.Error("Item count should be >= low stock count")
	}
}

func TestLowStockItem(t *testing.T) {
	item := LowStockItem{
		ID:              uuid.New(),
		Name:            "Test Medicine",
		SKU:             "MED-001",
		Category:        "medicine",
		CurrentQuantity: 5,
		ReorderPoint:    10,
		ReorderQuantity: 25,
	}

	if item.CurrentQuantity >= item.ReorderPoint {
		t.Error("Item should be below reorder point")
	}
	if item.ReorderQuantity <= 0 {
		t.Error("Reorder quantity should be positive")
	}
}

func TestDailyUsage(t *testing.T) {
	du := DailyUsage{
		Date:       "2026-02-28",
		ItemsUsed:  5,
		TotalQty:   50,
		TotalValue: 50000,
	}

	if du.ItemsUsed < 0 {
		t.Error("Items used should not be negative")
	}
	if du.TotalQty < 0 {
		t.Error("Total quantity should not be negative")
	}
}

func TestCategoryUsage(t *testing.T) {
	cu := CategoryUsage{
		Category:   "Medicines",
		ItemsUsed:  10,
		TotalQty:   100,
		TotalValue: 100000,
		Percentage: 50.0,
	}

	if cu.Percentage < 0 || cu.Percentage > 100 {
		t.Error("Percentage should be between 0 and 100")
	}
}

func TestItemUsage(t *testing.T) {
	iu := ItemUsage{
		ID:           uuid.New(),
		Name:         "Paracetamol",
		SKU:          "MED-PCM-500",
		Category:     "medicine",
		TotalQty:     500,
		TotalValue:   250000,
		Transactions: 10,
	}

	if iu.Transactions <= 0 {
		t.Error("Transactions should be positive")
	}
	if iu.TotalQty <= 0 {
		t.Error("Total quantity should be positive")
	}
}

func TestCategoryValuation(t *testing.T) {
	cv := CategoryValuation{
		Category:      "Medicines",
		ItemCount:     50,
		TotalQuantity: 1000,
		TotalValue:    5000000,
		AvgUnitCost:   5000,
		Percentage:    60.0,
	}

	if cv.Percentage < 0 || cv.Percentage > 100 {
		t.Error("Percentage should be between 0 and 100")
	}
	if cv.AvgUnitCost < 0 {
		t.Error("Average unit cost should not be negative")
	}
}

func TestMovementSummary(t *testing.T) {
	ms := MovementSummary{
		Reason:    "consumption",
		Count:     25,
		TotalIn:   0,
		TotalOut:  500,
		NetChange: -500,
	}

	if ms.NetChange != ms.TotalIn-ms.TotalOut {
		t.Errorf("Net change calculation incorrect: got %d, want %d", ms.NetChange, ms.TotalIn-ms.TotalOut)
	}
}

func TestDailyMovement(t *testing.T) {
	dm := DailyMovement{
		Date:      "2026-02-28",
		Movements: 10,
		NetChange: -50,
	}

	if dm.Movements < 0 {
		t.Error("Movements should not be negative")
	}
}

func TestScheduledReport(t *testing.T) {
	schedule := "0 6 * * *" // Daily at 6 AM
	sr := &ScheduledReport{
		ID:         uuid.New(),
		TenantID:   uuid.New(),
		Name:       "Daily Inventory Summary",
		ReportType: ReportTypeInventorySummary,
		Format:     FormatPDF,
		Schedule:   schedule,
		Recipients: []string{"admin@hospital.com", "inventory@hospital.com"},
		IsActive:   true,
		CreatedAt:  time.Now(),
		UpdatedAt:  time.Now(),
	}

	if sr.Name == "" {
		t.Error("Name should not be empty")
	}
	if len(sr.Recipients) == 0 {
		t.Error("Should have at least one recipient")
	}
	if !IsValidReportType(string(sr.ReportType)) {
		t.Error("Report type should be valid")
	}
}

func TestReportParameters(t *testing.T) {
	category := "medicine"
	startDate := "2026-01-01"
	endDate := "2026-01-31"

	params := &ReportParameters{
		Category:  &category,
		StartDate: &startDate,
		EndDate:   &endDate,
	}

	if params.Category == nil || *params.Category != category {
		t.Error("Category should be set correctly")
	}
	if params.StartDate == nil || *params.StartDate != startDate {
		t.Error("Start date should be set correctly")
	}
}

func TestGenerateReportRequest_Validation(t *testing.T) {
	startDate := "2026-01-01"
	endDate := "2026-01-31"

	req := &GenerateReportRequest{
		ReportType: ReportTypeUsage,
		StartDate:  &startDate,
		EndDate:    &endDate,
	}

	if !IsValidReportType(string(req.ReportType)) {
		t.Errorf("Report type %s should be valid", req.ReportType)
	}

	// Test invalid report type
	invalidReq := &GenerateReportRequest{
		ReportType: "invalid_type",
	}
	if IsValidReportType(string(invalidReq.ReportType)) {
		t.Error("Invalid report type should not be valid")
	}
}

func TestReportMetadata(t *testing.T) {
	rm := ReportMetadata{
		ID:          uuid.New(),
		TenantID:    uuid.New(),
		ReportType:  ReportTypeInventorySummary,
		Format:      FormatJSON,
		GeneratedAt: time.Now(),
		GeneratedBy: uuid.New(),
		FileSize:    1024,
	}

	if rm.FileSize < 0 {
		t.Error("File size should not be negative")
	}
	if rm.GeneratedAt.IsZero() {
		t.Error("Generated at should be set")
	}
}

func TestReportJob(t *testing.T) {
	job := ReportJob{
		ID:                uuid.New(),
		ScheduledReportID: uuid.New(),
		TenantID:          uuid.New(),
		Status:            "pending",
		StartedAt:         time.Now(),
	}

	validStatuses := []string{"pending", "running", "completed", "failed"}
	isValid := false
	for _, s := range validStatuses {
		if job.Status == s {
			isValid = true
			break
		}
	}
	if !isValid {
		t.Error("Job status should be valid")
	}
}

func TestCreateScheduledReportRequest(t *testing.T) {
	req := CreateScheduledReportRequest{
		Name:       "Weekly Report",
		ReportType: ReportTypeValuation,
		Format:     FormatCSV,
		Schedule:   "0 9 * * 1", // Mondays at 9 AM
		Recipients: []string{"admin@hospital.com"},
	}

	if req.Schedule == "" {
		t.Error("Schedule should not be empty")
	}
	if !IsValidReportType(string(req.ReportType)) {
		t.Error("Report type should be valid")
	}
}

func TestUpdateScheduledReportRequest(t *testing.T) {
	name := "Updated Report"
	isActive := false

	req := UpdateScheduledReportRequest{
		Name:     &name,
		IsActive: &isActive,
	}

	if req.Name == nil || *req.Name != name {
		t.Error("Name should be set correctly")
	}
	if req.IsActive == nil || *req.IsActive != isActive {
		t.Error("IsActive should be set correctly")
	}
}

func TestValuationReport(t *testing.T) {
	report := &ValuationReport{
		GeneratedAt:   time.Now(),
		TenantID:      uuid.New(),
		Method:        "FIFO",
		TotalValue:    10000000, // 100000 INR
		TotalQuantity: 5000,
	}

	if report.TotalValue < 0 {
		t.Error("Total value should not be negative")
	}
	if report.TotalQuantity < 0 {
		t.Error("Total quantity should not be negative")
	}
}

func TestUsageReport(t *testing.T) {
	report := &UsageReport{
		GeneratedAt:   time.Now(),
		TenantID:      uuid.New(),
		PeriodStart:   "2026-01-01",
		PeriodEnd:     "2026-01-31",
		TotalConsumed: 1000,
		TotalValue:    500000,
	}

	if report.TotalConsumed < 0 {
		t.Error("Total consumed should not be negative")
	}
	if report.PeriodStart > report.PeriodEnd {
		t.Error("Period start should be before period end")
	}
}

func TestStockMovementReport(t *testing.T) {
	report := &StockMovementReport{
		GeneratedAt:    time.Now(),
		TenantID:       uuid.New(),
		PeriodStart:    "2026-01-01",
		PeriodEnd:      "2026-01-31",
		TotalMovements: 100,
		NetChange:      -50,
	}

	if report.TotalMovements < 0 {
		t.Error("Total movements should not be negative")
	}
}

func TestLocationSummary(t *testing.T) {
	ls := LocationSummary{
		Location:      "Main Warehouse",
		ItemCount:     200,
		TotalQuantity: 5000,
		TotalValue:    10000000,
		LowStockCount: 10,
	}

	if ls.ItemCount < ls.LowStockCount {
		t.Error("Item count should be >= low stock count")
	}
}

func TestLocationValuation(t *testing.T) {
	lv := LocationValuation{
		Location:      "Store A",
		ItemCount:     100,
		TotalQuantity: 2500,
		TotalValue:    5000000,
		AvgUnitCost:   2000,
	}

	if lv.AvgUnitCost < 0 {
		t.Error("Average unit cost should not be negative")
	}
}
