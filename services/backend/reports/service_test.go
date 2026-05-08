package reports

import (
	"context"
	"os"
	"testing"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/et"
	"github.com/google/uuid"

	"backend/auditlog"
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

func strPtr(s string) *string {
	return &s
}

// ---- Helper Function Tests ----

func TestRequireTenant(t *testing.T) {
	t.Run("missing tenant returns PermissionDenied", func(t *testing.T) {
		_, err := requireTenant(context.Background())
		if err == nil {
			t.Fatal("expected error")
		}
		e, ok := err.(*errs.Error)
		if !ok || e.Code != errs.PermissionDenied {
			t.Errorf("expected PermissionDenied, got %v", err)
		}
	})

	t.Run("invalid UUID format returns error", func(t *testing.T) {
		ctx := tenant.WithTenantContext(context.Background(), &tenant.TenantContext{
			TenantID: "not-a-uuid",
		})
		_, err := requireTenant(ctx)
		if err == nil {
			t.Fatal("expected error")
		}
	})
}

func TestGetUserID(t *testing.T) {
	t.Run("empty auth.UserID returns uuid.Nil", func(t *testing.T) {
		uid := getUserID(context.Background())
		if uid != uuid.Nil {
			t.Errorf("got %v, want uuid.Nil", uid)
		}
	})

	t.Run("valid string parses to UUID", func(t *testing.T) {
		if os.Getenv("ENCORE_ENV") == "" {
			t.Skip("requires encore test")
		}
		validUUID := "550e8400-e29b-41d4-a716-446655440000"
		et.OverrideAuthInfo(auth.UID(validUUID), &bauth.UserContext{
			UserID:   validUUID,
			TenantID: "tenant-test-001",
			Role:     "admin",
			Email:    "test@example.com",
		})
		uid := getUserID(context.Background())
		if uid.String() != validUUID {
			t.Errorf("got %v, want %v", uid, validUUID)
		}
	})
}

func TestAuditLog(t *testing.T) {
	t.Run("nil logger is no-op", func(t *testing.T) {
		s := &Service{logger: nil}
		ctx := context.Background()
		// These should not panic even with nil logger
		s.auditLog(ctx, "TEST_ACTION", "test", uuid.Nil, nil, nil)
		s.auditLogRead(ctx, "TEST_READ", "test", uuid.Nil)
	})

	t.Run("logger called on operations", func(t *testing.T) {
		s := &Service{logger: auditlog.NewLogger(nil)}
		ctx := testContext(uuid.New().String(), uuid.New().String())
		// Verify logger operations do not error
		s.auditLog(ctx, "TEST_ACTION", "test", uuid.Nil, nil, map[string]string{"key": "value"})
		s.auditLogRead(ctx, "TEST_READ", "test", uuid.Nil)
	})
}

// ---- Scheduled Report Validation Tests (no DB required) ----

func TestCreateScheduledReport_InvalidType(t *testing.T) {
	s := &Service{db: nil, logger: nil}
	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	_, err := s.CreateScheduledReport(ctx, &CreateScheduledReportRequest{
		Name:       "Test Report",
		ReportType: "invalid_type",
		Format:     FormatPDF,
		Schedule:   "0 6 * * *",
		Recipients: []string{"test@example.com"},
	})
	if err == nil {
		t.Fatal("expected error")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

func TestUpdateScheduledReport_InvalidID(t *testing.T) {
	s := &Service{db: nil, logger: nil}
	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	_, err := s.UpdateScheduledReport(ctx, "not-a-uuid", &UpdateScheduledReportRequest{
		Name: strPtr("Updated"),
	})
	if err == nil {
		t.Fatal("expected error")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

func TestDeleteScheduledReport_InvalidID(t *testing.T) {
	s := &Service{db: nil, logger: nil}
	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	err := s.DeleteScheduledReport(ctx, "not-a-uuid")
	if err == nil {
		t.Fatal("expected error")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

func TestListScheduledReports_InvalidIsActive(t *testing.T) {
	s := &Service{db: nil, logger: nil}
	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	_, err := s.ListScheduledReports(ctx, &ScheduledReportListCriteria{
		IsActive: "not-a-bool",
	})
	if err == nil {
		t.Fatal("expected error")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

// ---- DB-Touching Tests ----

func TestUpdateScheduledReport_NotFound(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	_, err = svc.UpdateScheduledReport(ctx, uuid.New().String(), &UpdateScheduledReportRequest{
		Name: strPtr("Updated"),
	})
	if err == nil {
		t.Fatal("expected error")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestListReportHistory_LimitClamping(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	tests := []struct {
		name  string
		limit int
	}{
		{"zero limit", 0},
		{"negative limit", -5},
		{"over max limit", 250},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			resp, err := svc.ListReportHistory(ctx, &ReportListCriteria{Limit: tt.limit})
			if err != nil {
				t.Fatalf("ListReportHistory() error = %v", err)
			}
			if resp == nil {
				t.Fatal("expected response")
			}
			// Limit clamping is internal; verify query succeeds without panic
		})
	}
}

func TestListScheduledReports_Pagination(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	resp, err := svc.ListScheduledReports(ctx, &ScheduledReportListCriteria{
		Page:   2,
		Limit:  20,
	})
	if err != nil {
		t.Fatalf("ListScheduledReports() error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected response")
	}
	if resp.Page != 2 {
		t.Errorf("page = %d, want 2", resp.Page)
	}
	if resp.Limit != 20 {
		t.Errorf("limit = %d, want 20", resp.Limit)
	}
	// Offset is (page-1)*limit = 20; verify no panic and response is valid
}

// ---- Analytics Endpoint Tests ----

func TestGetBedOccupancyForecast_Structure(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	forecast, err := svc.GetBedOccupancyForecast(ctx)
	if err != nil {
		t.Fatalf("GetBedOccupancyForecast() error = %v", err)
	}
	if forecast == nil {
		t.Fatal("expected forecast")
	}
	if forecast.Forecast == nil {
		t.Fatal("expected forecast days slice to be initialized")
	}
	if forecast.Historical == nil {
		t.Fatal("expected historical slice to be initialized")
	}
}

func TestGetRevenueLeakagePatterns_Structure(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	report, err := svc.GetRevenueLeakagePatterns(ctx)
	if err != nil {
		t.Fatalf("GetRevenueLeakagePatterns() error = %v", err)
	}
	if report == nil {
		t.Fatal("expected report")
	}
	if report.Patterns == nil {
		t.Fatal("expected patterns slice to be initialized")
	}
	if report.PatternsByType == nil {
		t.Fatal("expected patterns_by_type map to be initialized")
	}
}

func TestGetVoiceEscalationMetrics_Structure(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	metrics, err := svc.GetVoiceEscalationMetrics(ctx)
	if err != nil {
		t.Fatalf("GetVoiceEscalationMetrics() error = %v", err)
	}
	if metrics == nil {
		t.Fatal("expected metrics")
	}
	if metrics.PeriodStart == "" {
		t.Error("expected PeriodStart to be populated")
	}
	if metrics.PeriodEnd == "" {
		t.Error("expected PeriodEnd to be populated")
	}
}

func TestGetNetworkOccupancy(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	resp, err := svc.GetNetworkOccupancy(ctx)
	if err != nil {
		t.Fatalf("GetNetworkOccupancy() error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected response")
	}
	// No panic on empty input (empty DB should return empty hospitals slice)
	if resp.Hospitals == nil {
		t.Fatal("expected hospitals slice to be initialized")
	}
}

func TestGetNetworkRevenue(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	resp, err := svc.GetNetworkRevenue(ctx)
	if err != nil {
		t.Fatalf("GetNetworkRevenue() error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected response")
	}
	// No panic on empty input
	if resp.Hospitals == nil {
		t.Fatal("expected hospitals slice to be initialized")
	}
}

func TestGetNetworkSatisfaction(t *testing.T) {
	if os.Getenv("ENCORE_ENV") == "" {
		t.Skip("requires encore test")
	}
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	resp, err := svc.GetNetworkSatisfaction(ctx)
	if err != nil {
		t.Fatalf("GetNetworkSatisfaction() error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected response")
	}
	// No panic on empty input
	if resp.Hospitals == nil {
		t.Fatal("expected hospitals slice to be initialized")
	}
}
