package agent

import (
	"context"
	"testing"

	"github.com/google/uuid"
)

func TestCreateAuditSchedule(t *testing.T) {
	ctx := context.Background()
	schedule := AuditSchedule{
		ID:        uuid.New().String(),
		TenantID:  uuid.New().String(),
		Name:      "Daily Full Audit",
		AuditType: "full",
		Frequency: FreqDaily,
		TimeOfDay: "09:00",
		IsActive:  true,
		CreatedBy: uuid.New().String(),
	}

	err := CreateAuditSchedule(ctx, schedule)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestCreateReportSchedule(t *testing.T) {
	ctx := context.Background()
	schedule := ReportSchedule{
		ID:         uuid.New().String(),
		TenantID:   uuid.New().String(),
		Name:       "Weekly Summary Report",
		ReportType: "summary",
		Frequency:  FreqWeekly,
		Format:     FormatPDF,
		Recipients: []string{"admin@example.com"},
		TimeOfDay:  "08:00",
		IsActive:   true,
		CreatedBy:  uuid.New().String(),
	}

	err := CreateReportSchedule(ctx, schedule)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestGetDueSchedules(t *testing.T) {
	ctx := context.Background()
	audits, reports, err := GetDueSchedules(ctx)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if audits == nil || reports == nil {
		t.Fatal("expected non-nil slices")
	}
}

func TestExecuteAuditSchedule(t *testing.T) {
	ctx := context.Background()
	schedule := AuditSchedule{ID: uuid.New().String()}
	err := ExecuteAuditSchedule(ctx, schedule)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestCalculateNextRun(t *testing.T) {
	next := CalculateNextRun(FreqDaily, "09:00", nil)
	if next.IsZero() {
		t.Fatal("expected non-zero next run time")
	}
}
