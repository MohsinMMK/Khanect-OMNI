package agent

import (
	"context"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestScanComplianceIssues(t *testing.T) {
	ctx := context.Background()
	tenantID := uuid.New().String()

	alerts, err := ScanComplianceIssues(ctx, tenantID)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if alerts == nil {
		t.Fatal("expected non-nil alerts slice")
	}
}

func TestCreateAlert(t *testing.T) {
	ctx := context.Background()
	alert := ComplianceAlert{
		ID:        uuid.New().String(),
		TenantID:  uuid.New().String(),
		AlertType: AlertConsentExpiring,
		Severity:  SeverityWarning,
		Title:     "Consent Expiring Soon",
		Message:   "Patient consent expires in 14 days",
		CreatedAt: time.Now(),
	}

	err := CreateAlert(ctx, alert)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestGetActiveAlerts(t *testing.T) {
	ctx := context.Background()
	tenantID := uuid.New().String()
	severity := SeverityCritical

	alerts, err := GetActiveAlerts(ctx, tenantID, &severity)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if alerts == nil {
		t.Fatal("expected non-nil alerts slice")
	}
}

func TestResolveAlert(t *testing.T) {
	ctx := context.Background()
	alertID := uuid.New().String()
	resolvedBy := uuid.New().String()

	err := ResolveAlert(ctx, alertID, resolvedBy)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestAlertSeverityAssignment(t *testing.T) {
	// Verify enums
	if SeverityCritical != "critical" {
		t.Errorf("expected SeverityCritical to be 'critical', got %s", SeverityCritical)
	}
	if SeverityWarning != "warning" {
		t.Errorf("expected SeverityWarning to be 'warning', got %s", SeverityWarning)
	}
	if SeverityInfo != "info" {
		t.Errorf("expected SeverityInfo to be 'info', got %s", SeverityInfo)
	}
}

func TestNotificationRouting(t *testing.T) {
	alert := ComplianceAlert{
		ID:        uuid.New().String(),
		Severity:  SeverityCritical,
		Title:     "Test",
	}
	recipients := []NotificationRecipient{
		{ID: uuid.New().String(), Email: "test@example.com", Token: "token"},
	}

	if err := sendPushNotification(alert, recipients); err != nil {
		t.Errorf("unexpected error in sendPushNotification: %v", err)
	}
	if err := sendEmailNotification(alert, recipients); err != nil {
		t.Errorf("unexpected error in sendEmailNotification: %v", err)
	}
	if err := sendWebhookNotification(alert, []string{"http://example.com/webhook"}); err != nil {
		t.Errorf("unexpected error in sendWebhookNotification: %v", err)
	}
}