package appointments

import (
	"context"
	"testing"
	"time"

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

func TestCreateAppointment_Conflict(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	patientID := uuid.New().String()
	providerID := uuid.New().String()
	scheduledAt := time.Now().Add(24 * time.Hour).Truncate(time.Hour)

	// First appointment should succeed
	req1 := &CreateAppointmentRequest{
		PatientID:       patientID,
		ProviderID:      providerID,
		ScheduledAt:     scheduledAt,
		DurationMinutes: 30,
	}

	appt1, err := svc.CreateAppointment(ctx, req1)
	if err != nil {
		t.Fatalf("CreateAppointment() first error = %v", err)
	}
	if appt1 == nil {
		t.Fatal("expected first appointment")
	}

	// Second appointment with same provider and overlapping time should fail
	req2 := &CreateAppointmentRequest{
		PatientID:       uuid.New().String(), // different patient
		ProviderID:      providerID,          // same provider
		ScheduledAt:     scheduledAt,
		DurationMinutes: 30,
	}

	_, err = svc.CreateAppointment(ctx, req2)
	if err == nil {
		t.Fatal("expected error for conflicting appointment")
	}

	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.AlreadyExists {
		t.Fatalf("expected AlreadyExists error, got %T: %v", err, err)
	}
}
