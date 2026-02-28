package inventory

import (
	"testing"

	"github.com/google/uuid"
)

func TestInventoryItem_Validate(t *testing.T) {
	valid := InventoryItem{
		Name:            "Paracetamol 500mg",
		SKU:             "MED-PCM-500",
		Category:        "medicine",
		Quantity:        100,
		Unit:            "tablets",
		ReorderPoint:    20,
		ReorderQuantity: 50,
		Location:        "Store A",
		Status:          StatusActive,
	}

	tests := []struct {
		name    string
		mod     func(*InventoryItem)
		wantErr bool
	}{
		{"valid item", func(i *InventoryItem) {}, false},
		{"missing name", func(i *InventoryItem) { i.Name = "" }, true},
		{"missing SKU", func(i *InventoryItem) { i.SKU = "" }, true},
		{"missing category", func(i *InventoryItem) { i.Category = "" }, true},
		{"missing unit", func(i *InventoryItem) { i.Unit = "" }, true},
		{"negative quantity", func(i *InventoryItem) { i.Quantity = -1 }, true},
		{"negative reorder_point", func(i *InventoryItem) { i.ReorderPoint = -1 }, true},
		{"negative reorder_quantity", func(i *InventoryItem) { i.ReorderQuantity = -1 }, true},
		{"invalid status", func(i *InventoryItem) { i.Status = "invalid" }, true},
		{"negative unit_cost", func(i *InventoryItem) { cost := int64(-100); i.UnitCost = &cost }, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			i := valid
			tt.mod(&i)
			err := i.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestInventoryItem_NeedsReorder(t *testing.T) {
	tests := []struct {
		name     string
		quantity int
		point    int
		status   InventoryStatus
		needs    bool
	}{
		{"above reorder point", 25, 20, StatusActive, false},
		{"at reorder point", 20, 20, StatusActive, true},
		{"below reorder point", 15, 20, StatusActive, true},
		{"zero stock", 0, 5, StatusActive, true},
		{"inactive status", 15, 20, StatusInactive, false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			i := InventoryItem{
				Quantity:     tt.quantity,
				ReorderPoint: tt.point,
				Status:       tt.status,
			}
			if got := i.NeedsReorder(); got != tt.needs {
				t.Errorf("NeedsReorder() = %v, want %v", got, tt.needs)
			}
		})
	}
}

func TestInventoryItem_GetStockValue(t *testing.T) {
	cost := int64(500) // 5 INR per unit
	i := InventoryItem{
		Quantity: 100,
		UnitCost: &cost,
	}
	if got := i.GetStockValue(); got != 50000 {
		t.Errorf("GetStockValue() = %d, want 50000", got)
	}

	// No unit cost
	i2 := InventoryItem{Quantity: 100}
	if got := i2.GetStockValue(); got != 0 {
		t.Errorf("GetStockValue() with no cost = %d, want 0", got)
	}
}

func TestInventoryItem_GetSetTenantID(t *testing.T) {
	i := &InventoryItem{}
	tid := uuid.New()
	i.SetTenantID(tid.String())
	if got := i.GetTenantID(); got != tid.String() {
		t.Errorf("GetTenantID() = %v, want %v", got, tid.String())
	}
}

func TestStockAdjustment_Validate(t *testing.T) {
	valid := StockAdjustment{
		InventoryID: uuid.New(),
		Reason:      AdjustmentReasonPurchase,
	}

	tests := []struct {
		name    string
		mod     func(*StockAdjustment)
		wantErr bool
	}{
		{"valid adjustment", func(a *StockAdjustment) {}, false},
		{"missing inventory_id", func(a *StockAdjustment) { a.InventoryID = uuid.Nil }, true},
		{"invalid reason", func(a *StockAdjustment) { a.Reason = "invalid" }, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			a := valid
			tt.mod(&a)
			err := a.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestIsValidStatus(t *testing.T) {
	if !IsValidStatus("active") {
		t.Error("active should be valid")
	}
	if !IsValidStatus("inactive") {
		t.Error("inactive should be valid")
	}
	if !IsValidStatus("discontinued") {
		t.Error("discontinued should be valid")
	}
	if IsValidStatus("invalid") {
		t.Error("invalid should be invalid")
	}
}

func TestIsValidAdjustmentReason(t *testing.T) {
	validReasons := []string{
		"initial_stock", "purchase", "consumption", "return",
		"damage", "expiry", "correction", "transfer",
	}
	for _, reason := range validReasons {
		if !IsValidAdjustmentReason(reason) {
			t.Errorf("%s should be a valid reason", reason)
		}
	}
	if IsValidAdjustmentReason("invalid") {
		t.Error("invalid should not be a valid reason")
	}
}

func TestCreateInventoryItemRequest_Validation(t *testing.T) {
	req := &CreateInventoryItemRequest{
		Name:            "Test Item",
		SKU:             "TEST-001",
		Category:        "test",
		InitialQuantity: 10,
		Unit:            "pieces",
		ReorderPoint:    5,
		ReorderQuantity: 20,
		Location:        "Warehouse",
	}

	// Convert to item and validate
	item := &InventoryItem{
		Name:            req.Name,
		SKU:             req.SKU,
		Category:        req.Category,
		Quantity:        req.InitialQuantity,
		Unit:            req.Unit,
		ReorderPoint:    req.ReorderPoint,
		ReorderQuantity: req.ReorderQuantity,
		Location:        req.Location,
		Status:          StatusActive,
	}

	if err := item.Validate(); err != nil {
		t.Errorf("Valid request should pass validation: %v", err)
	}
}

func TestAdjustStockRequest_Validation(t *testing.T) {
	valid := AdjustStockRequest{
		NewQuantity: 50,
		Reason:      AdjustmentReasonCorrection,
	}

	if valid.NewQuantity < 0 {
		t.Error("NewQuantity should not be negative")
	}
	if !IsValidAdjustmentReason(string(valid.Reason)) {
		t.Error("Valid reason should be valid")
	}

	// Invalid reason
	invalid := AdjustStockRequest{
		NewQuantity: 50,
		Reason:      "invalid_reason",
	}
	if IsValidAdjustmentReason(string(invalid.Reason)) {
		t.Error("Invalid reason should not be valid")
	}
}

func TestInventoryListCriteria_Defaults(t *testing.T) {
	criteria := &InventoryListCriteria{}
	
	// Test default values would be set by the service
	if criteria.Page != 0 {
		t.Errorf("Expected default page 0, got %d", criteria.Page)
	}
	if criteria.Limit != 0 {
		t.Errorf("Expected default limit 0, got %d", criteria.Limit)
	}
}

func TestReorderAlert(t *testing.T) {
	alert := ReorderAlert{
		ID:              uuid.New(),
		InventoryID:     uuid.New(),
		ItemName:        "Test Item",
		SKU:             "TEST-001",
		CurrentQuantity: 5,
		ReorderPoint:    10,
		SuggestedOrder:  25,
		Status:          "pending",
	}

	if alert.CurrentQuantity >= alert.ReorderPoint {
		t.Error("Alert should only be created when current < reorder point")
	}
	if alert.SuggestedOrder <= 0 {
		t.Error("Suggested order should be positive")
	}
}
