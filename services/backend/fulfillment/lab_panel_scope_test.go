package fulfillment

import (
	"context"
	"errors"
	"testing"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

const cbcSystemPanelID = "11111111-1111-1111-1111-111111111111" // seeded CBC panel (system tenant)

func labResultCount(t *testing.T, ctx context.Context, itemID uuid.UUID) int {
	t.Helper()
	var n int
	if err := dbFulfillment.QueryRow(ctx,
		"SELECT COUNT(*) FROM lab_results WHERE fulfillment_item_id = $1", itemID).Scan(&n); err != nil {
		t.Fatalf("count lab_results: %v", err)
	}
	return n
}

// createPrivatePanel inserts a panel with one test owned by tenantID.
func createPrivatePanel(t *testing.T, tenantID string) string {
	t.Helper()
	ctx := testContext(tenantID, uuid.New().String())
	panelID := uuid.New()
	if _, err := dbFulfillment.Exec(ctx,
		"INSERT INTO lab_panels (id, tenant_id, name) VALUES ($1, $2, $3)",
		panelID, tenantID, "Private Panel"); err != nil {
		t.Fatalf("insert lab_panels: %v", err)
	}
	if _, err := dbFulfillment.Exec(ctx,
		"INSERT INTO lab_panel_tests (panel_id, tenant_id, test_name, sort_order) VALUES ($1, $2, $3, 1)",
		panelID, tenantID, "Private Secret Test"); err != nil {
		t.Fatalf("insert lab_panel_tests: %v", err)
	}
	return panelID.String()
}

func TestCreateLabOrder_SystemPanelCreatesResultRows(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}
	ctx := testContext(uuid.New().String(), uuid.New().String())
	panelID := cbcSystemPanelID

	item, err := svc.CreateLabOrder(ctx, &CreateLabOrderRequest{
		PatientID:   uuid.New().String(),
		PatientName: "Test Patient",
		PanelID:     &panelID,
		PanelName:   "CBC",
		Priority:    "routine",
	})
	if err != nil {
		t.Fatalf("CreateLabOrder() error = %v", err)
	}
	if got := labResultCount(t, ctx, item.ID); got == 0 {
		t.Fatal("shared system panel produced no lab result rows")
	}
}

func TestCreateLabOrder_OwnPrivatePanelIsUsable(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}
	tenantID := uuid.New().String()
	panelID := createPrivatePanel(t, tenantID)
	ctx := testContext(tenantID, uuid.New().String())

	item, err := svc.CreateLabOrder(ctx, &CreateLabOrderRequest{
		PatientID:   uuid.New().String(),
		PatientName: "Test Patient",
		PanelID:     &panelID,
		PanelName:   "Private Panel",
		Priority:    "routine",
	})
	if err != nil {
		t.Fatalf("CreateLabOrder() error = %v", err)
	}
	if got := labResultCount(t, ctx, item.ID); got != 1 {
		t.Fatalf("lab result rows = %d, want 1", got)
	}
}

func TestCreateLabOrder_RejectsOtherTenantsPanel(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}
	ownerTenant := uuid.New().String()
	panelID := createPrivatePanel(t, ownerTenant)

	attackerTenant := uuid.New().String()
	ctx := testContext(attackerTenant, uuid.New().String())

	_, err = svc.CreateLabOrder(ctx, &CreateLabOrderRequest{
		PatientID:   uuid.New().String(),
		PatientName: "Test Patient",
		PanelID:     &panelID,
		PanelName:   "Private Panel",
		Priority:    "routine",
	})
	var apiErr *errs.Error
	if !errors.As(err, &apiErr) || apiErr.Code != errs.InvalidArgument || apiErr.Message != "invalid panel_id" {
		t.Fatalf("CreateLabOrder() error = %v, want InvalidArgument invalid panel_id", err)
	}

	var leaked int
	if err := dbFulfillment.QueryRow(ctx,
		"SELECT COUNT(*) FROM lab_results WHERE tenant_id = $1 AND test_name = 'Private Secret Test'",
		attackerTenant).Scan(&leaked); err != nil {
		t.Fatalf("count leaked results: %v", err)
	}
	if leaked != 0 {
		t.Fatalf("other tenant's panel tests were copied into %d lab results", leaked)
	}

	var orders int
	if err := dbFulfillment.QueryRow(ctx,
		"SELECT COUNT(*) FROM fulfillment_queue WHERE tenant_id = $1", attackerTenant).Scan(&orders); err != nil {
		t.Fatalf("count queue items: %v", err)
	}
	if orders != 0 {
		t.Fatalf("rejected order left %d queue items behind", orders)
	}
}

func TestCreateLabOrder_UnknownPanelRejected(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}
	ctx := testContext(uuid.New().String(), uuid.New().String())
	panelID := uuid.New().String()

	_, err = svc.CreateLabOrder(ctx, &CreateLabOrderRequest{
		PatientID:   uuid.New().String(),
		PatientName: "Test Patient",
		PanelID:     &panelID,
		PanelName:   "Unknown",
		Priority:    "routine",
	})
	var apiErr *errs.Error
	if !errors.As(err, &apiErr) || apiErr.Code != errs.InvalidArgument || apiErr.Message != "invalid panel_id" {
		t.Fatalf("CreateLabOrder() error = %v, want InvalidArgument invalid panel_id", err)
	}
}
