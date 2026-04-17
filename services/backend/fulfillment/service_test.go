package fulfillment

import (
	"context"
	"testing"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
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
	return ctx
}

func TestCreateQueueItem_Prescription(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	patientID := uuid.New().String()
	patientName := "Test Patient"
	itemName := "Paracetamol 500mg"

	req := &CreateQueueItemRequest{
		Type:        "prescription",
		Priority:    "routine",
		PatientID:   &patientID,
		PatientName: &patientName,
		ItemName:    &itemName,
		Quantity:    1,
	}

	item, err := svc.CreateQueueItem(ctx, req)
	if err != nil {
		t.Fatalf("CreateQueueItem() error = %v", err)
	}
	if item == nil {
		t.Fatal("expected queue item")
	}
	if item.Type != TypePrescription {
		t.Errorf("type = %v, want prescription", item.Type)
	}
	if item.PatientName == nil || *item.PatientName != patientName {
		t.Errorf("patient_name = %v, want %v", item.PatientName, patientName)
	}
}

func TestCreateQueueItem_Requisition(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	wardName := "General Ward"
	bedName := "Bed 12"
	itemName := "Gloves Box"
	sku := "SUP-GLV-001"

	req := &CreateQueueItemRequest{
		Type:     "requisition",
		Priority: "urgent",
		WardName: &wardName,
		BedName:  &bedName,
		ItemName: &itemName,
		SKU:      &sku,
		Quantity: 5,
		Notes:    strPtr("Needed for dressing"),
	}

	item, err := svc.CreateQueueItem(ctx, req)
	if err != nil {
		t.Fatalf("CreateQueueItem() error = %v", err)
	}
	if item == nil {
		t.Fatal("expected queue item")
	}
	if item.Type != TypeRequisition {
		t.Errorf("type = %v, want requisition", item.Type)
	}
	if item.WardName == nil || *item.WardName != wardName {
		t.Errorf("ward_name = %v, want %v", item.WardName, wardName)
	}
	if item.BedName == nil || *item.BedName != bedName {
		t.Errorf("bed_name = %v, want %v", item.BedName, bedName)
	}
}

func TestListQueueItems_PrioritySort(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	// Create items in different priorities
	itemName := "Med"
	_, err = svc.CreateQueueItem(ctx, &CreateQueueItemRequest{
		Type:     "prescription",
		Priority: "routine",
		ItemName: &itemName,
		Quantity: 1,
	})
	if err != nil {
		t.Fatalf("CreateQueueItem (routine) error = %v", err)
	}

	_, err = svc.CreateQueueItem(ctx, &CreateQueueItemRequest{
		Type:     "prescription",
		Priority: "stat",
		ItemName: &itemName,
		Quantity: 1,
	})
	if err != nil {
		t.Fatalf("CreateQueueItem (stat) error = %v", err)
	}

	_, err = svc.CreateQueueItem(ctx, &CreateQueueItemRequest{
		Type:     "prescription",
		Priority: "urgent",
		ItemName: &itemName,
		Quantity: 1,
	})
	if err != nil {
		t.Fatalf("CreateQueueItem (urgent) error = %v", err)
	}

	resp, err := svc.ListQueueItems(ctx, &QueueItemListCriteria{Page: 1, Limit: 50})
	if err != nil {
		t.Fatalf("ListQueueItems() error = %v", err)
	}
	if resp == nil || len(resp.Data) != 3 {
		t.Fatalf("expected 3 items, got %d", len(resp.Data))
	}

	// Expected order: stat, urgent, routine
	if resp.Data[0].Priority != PriorityStat {
		t.Errorf("first priority = %v, want stat", resp.Data[0].Priority)
	}
	if resp.Data[1].Priority != PriorityUrgent {
		t.Errorf("second priority = %v, want urgent", resp.Data[1].Priority)
	}
	if resp.Data[2].Priority != PriorityRoutine {
		t.Errorf("third priority = %v, want routine", resp.Data[2].Priority)
	}
}

func TestUpdateQueueItemStatus(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	itemName := "Med"
	item, err := svc.CreateQueueItem(ctx, &CreateQueueItemRequest{
		Type:     "prescription",
		Priority: "routine",
		ItemName: &itemName,
		Quantity: 1,
	})
	if err != nil {
		t.Fatalf("CreateQueueItem error = %v", err)
	}

	// pending -> in_progress
	updated, err := svc.UpdateQueueItemStatus(ctx, item.ID.String(), &UpdateQueueItemStatusRequest{Status: "in_progress"})
	if err != nil {
		t.Fatalf("UpdateQueueItemStatus() error = %v", err)
	}
	if updated.Status != StatusInProgress {
		t.Errorf("status = %v, want in_progress", updated.Status)
	}

	// in_progress -> completed
	updated, err = svc.UpdateQueueItemStatus(ctx, item.ID.String(), &UpdateQueueItemStatusRequest{Status: "completed"})
	if err != nil {
		t.Fatalf("UpdateQueueItemStatus() error = %v", err)
	}
	if updated.Status != StatusCompleted {
		t.Errorf("status = %v, want completed", updated.Status)
	}

	// Invalid status should fail
	_, err = svc.UpdateQueueItemStatus(ctx, item.ID.String(), &UpdateQueueItemStatusRequest{Status: "invalid"})
	if err == nil {
		t.Fatal("expected error for invalid status")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument error, got %T: %v", err, err)
	}
}

func strPtr(s string) *string {
	return &s
}
