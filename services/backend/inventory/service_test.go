package inventory

import (
	"context"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/idempotency"
	"backend/tenant"
)

func testContext(tenantID, userID string) context.Context {
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     "admin",
		Email:    "test@example.com",
	})
	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	if _, err := dbInventory.Exec(ctx, "SELECT set_config('app.current_tenant', $1, false)", tenantID); err != nil {
		panic(err)
	}
	return ctx
}

func TestGetExpiringItems(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	// Create items with different expiry dates
	expiredDate := time.Now().AddDate(0, 0, -5).Format("2006-01-02")
	soonDate := time.Now().AddDate(0, 0, 10).Format("2006-01-02")
	farDate := time.Now().AddDate(0, 0, 60).Format("2006-01-02")

	ctx1 := idempotency.WithKey(ctx, uuid.New().String())
	_, err = svc.CreateInventoryItem(ctx1, &CreateInventoryItemRequest{
		Name: "Expired Med", SKU: "EXP-001", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
		ExpiryDate: &expiredDate,
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem (expired) error = %v", err)
	}

	ctx2 := idempotency.WithKey(ctx, uuid.New().String())
	_, err = svc.CreateInventoryItem(ctx2, &CreateInventoryItemRequest{
		Name: "Soon Expiring Med", SKU: "EXP-002", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
		ExpiryDate: &soonDate,
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem (soon) error = %v", err)
	}

	ctx3 := idempotency.WithKey(ctx, uuid.New().String())
	_, err = svc.CreateInventoryItem(ctx3, &CreateInventoryItemRequest{
		Name: "Fresh Med", SKU: "EXP-003", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
		ExpiryDate: &farDate,
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem (fresh) error = %v", err)
	}

	// Query expiring within 30 days
	resp, err := svc.GetExpiringItems(ctx, &ExpiringItemsCriteria{Days: 30, Page: 1, Limit: 50})
	if err != nil {
		t.Fatalf("GetExpiringItems() error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected response")
	}
	if len(resp.Data) != 2 {
		t.Fatalf("expected 2 expiring items, got %d", len(resp.Data))
	}

	// Verify ordering (expired first, then soon)
	if resp.Data[0].Name != "Expired Med" {
		t.Errorf("first item = %v, want Expired Med", resp.Data[0].Name)
	}
	if resp.Data[1].Name != "Soon Expiring Med" {
		t.Errorf("second item = %v, want Soon Expiring Med", resp.Data[1].Name)
	}
}

func TestAcknowledgeReorderAlert(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	// Create an item below reorder point to trigger alert
	ctxItem := idempotency.WithKey(ctx, uuid.New().String())
	item, err := svc.CreateInventoryItem(ctxItem, &CreateInventoryItemRequest{
		Name: "Low Stock Item", SKU: "LOW-001", Category: "medicine",
		InitialQuantity: 3, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem error = %v", err)
	}

	// Create reorder alert manually
	alert := &ReorderAlert{
		ID:              uuid.New(),
		TenantID:        uuid.MustParse(tenantID),
		InventoryID:     item.ID,
		ItemName:        item.Name,
		SKU:             item.SKU,
		CurrentQuantity: item.Quantity,
		ReorderPoint:    item.ReorderPoint,
		SuggestedOrder:  item.ReorderQuantity,
		Status:          "pending",
		CreatedAt:       time.Now(),
	}
	_, err = svc.db.Exec(ctx, `
		INSERT INTO reorder_alerts (
			id, tenant_id, inventory_id, item_name, sku, current_quantity,
			reorder_point, suggested_order_quantity, status, created_at
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
	`, alert.ID, alert.TenantID, alert.InventoryID, alert.ItemName, alert.SKU,
		alert.CurrentQuantity, alert.ReorderPoint, alert.SuggestedOrder,
		alert.Status, alert.CreatedAt)
	if err != nil {
		t.Fatalf("failed to insert alert: %v", err)
	}

	// Acknowledge to "acknowledged"
	ack, err := svc.AcknowledgeReorderAlert(ctx, alert.ID.String(), &AcknowledgeReorderRequest{Status: "acknowledged"})
	if err != nil {
		t.Fatalf("AcknowledgeReorderAlert() error = %v", err)
	}
	if ack.Status != "acknowledged" {
		t.Errorf("status = %v, want acknowledged", ack.Status)
	}
	if ack.AcknowledgedAt == nil {
		t.Error("expected AcknowledgedAt to be set")
	}

	// Invalid status should fail
	_, err = svc.AcknowledgeReorderAlert(ctx, alert.ID.String(), &AcknowledgeReorderRequest{Status: "invalid"})
	if err == nil {
		t.Fatal("expected error for invalid status")
	}
}

func TestCreateInventoryItem_IdempotencyKey(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	idemKey := uuid.New().String()
	ctx1 := idempotency.WithKey(ctx, idemKey)
	item1, err := svc.CreateInventoryItem(ctx1, &CreateInventoryItemRequest{
		Name: "Idem Item", SKU: "IDEM-001", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem (first) error = %v", err)
	}
	if item1 == nil {
		t.Fatal("expected item on first call")
	}

	ctx2 := idempotency.WithKey(ctx, idemKey)
	item2, err := svc.CreateInventoryItem(ctx2, &CreateInventoryItemRequest{
		Name: "Idem Item", SKU: "IDEM-002", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem (second) error = %v", err)
	}
	if item2 == nil {
		t.Fatal("expected item on second call")
	}
	if item1.ID != item2.ID {
		t.Errorf("idempotency mismatch: got %v, want %v", item2.ID, item1.ID)
	}
}

func TestCreateInventoryItem_SKUniqueness(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	ctx1 := idempotency.WithKey(ctx, uuid.New().String())
	_, err = svc.CreateInventoryItem(ctx1, &CreateInventoryItemRequest{
		Name: "First Item", SKU: "SKU-DUP-001", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem (first) error = %v", err)
	}

	ctx2 := idempotency.WithKey(ctx, uuid.New().String())
	_, err = svc.CreateInventoryItem(ctx2, &CreateInventoryItemRequest{
		Name: "Second Item", SKU: "SKU-DUP-001", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
	})
	if err == nil {
		t.Fatal("expected error for duplicate SKU")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.AlreadyExists {
		t.Fatalf("expected AlreadyExists error, got %T: %v", err, err)
	}
}

func TestAdjustStock_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	ctxItem := idempotency.WithKey(ctx, uuid.New().String())
	item, err := svc.CreateInventoryItem(ctxItem, &CreateInventoryItemRequest{
		Name: "Adjustable Item", SKU: "ADJ-001", Category: "medicine",
		InitialQuantity: 10, Unit: "tabs", ReorderPoint: 5, ReorderQuantity: 20, Location: "A1",
	})
	if err != nil {
		t.Fatalf("CreateInventoryItem error = %v", err)
	}

	notes := "restocked"
	updated, err := svc.AdjustStock(ctx, item.ID.String(), &AdjustStockRequest{
		NewQuantity: 25,
		Reason:      AdjustmentReasonPurchase,
		Notes:       &notes,
	})
	if err != nil {
		t.Fatalf("AdjustStock error = %v", err)
	}
	if updated.Quantity != 25 {
		t.Errorf("quantity = %v, want 25", updated.Quantity)
	}

	// Verify adjustment record exists
	adjs, err := svc.ListStockAdjustments(ctx, item.ID.String(), &StockAdjustmentListCriteria{Page: 1, Limit: 50})
	if err != nil {
		t.Fatalf("ListStockAdjustments error = %v", err)
	}
	if adjs == nil || len(adjs.Data) != 2 { // initial + purchase
		t.Fatalf("expected 2 adjustments, got %d", len(adjs.Data))
	}

	// Find the purchase adjustment
	var found bool
	for _, a := range adjs.Data {
		if a.Reason == AdjustmentReasonPurchase {
			found = true
			if a.PreviousQty != 10 {
				t.Errorf("previous_qty = %v, want 10", a.PreviousQty)
			}
			if a.NewQty != 25 {
				t.Errorf("new_qty = %v, want 25", a.NewQty)
			}
			if a.Difference != 15 {
				t.Errorf("difference = %v, want 15", a.Difference)
			}
		}
	}
	if !found {
		t.Error("expected purchase adjustment record")
	}
}
