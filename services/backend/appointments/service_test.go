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
	return testContextWithRole(tenantID, userID, "admin")
}

func testContextWithRole(tenantID, userID, role string) context.Context {
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     role,
		Email:    "test@example.com",
	})
	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	if _, err := dbAppointments.Exec(ctx, "SELECT set_config('app.current_tenant', $1, false)", tenantID); err != nil {
		panic(err)
	}
	return ctx
}

func mustCreateAppointment(t *testing.T, svc *Service, ctx context.Context, patientID, providerID string, scheduledAt time.Time, duration int) *Appointment {
	t.Helper()
	req := &CreateAppointmentRequest{
		PatientID:       patientID,
		ProviderID:      providerID,
		ScheduledAt:     scheduledAt,
		DurationMinutes: duration,
	}
	appt, err := svc.CreateAppointment(ctx, req)
	if err != nil {
		t.Fatalf("CreateAppointment() error = %v", err)
	}
	return appt
}

func TestCreateAppointment_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	scheduledAt := time.Now().Add(24 * time.Hour).Truncate(time.Hour)
	req := &CreateAppointmentRequest{
		PatientID:       uuid.New().String(),
		ProviderID:      uuid.New().String(),
		ScheduledAt:     scheduledAt,
		DurationMinutes: 45,
		Reason:          strPtr("Annual checkup"),
	}

	appt, err := svc.CreateAppointment(ctx, req)
	if err != nil {
		t.Fatalf("CreateAppointment() error = %v", err)
	}
	if appt == nil {
		t.Fatal("expected appointment")
	}
	if appt.DurationMinutes != 45 {
		t.Errorf("duration = %d, want 45", appt.DurationMinutes)
	}
	if appt.Status != StatusScheduled {
		t.Errorf("status = %v, want scheduled", appt.Status)
	}
	if appt.Reason == nil || *appt.Reason != "Annual checkup" {
		t.Errorf("reason = %v, want Annual checkup", appt.Reason)
	}
	if appt.SeriesID != nil {
		t.Error("expected no series_id for non-recurring appointment")
	}
}

func TestCreateAppointment_Recurrence(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	scheduledAt := time.Now().Add(24 * time.Hour).Truncate(time.Hour)
	req := &CreateAppointmentRequest{
		PatientID:       uuid.New().String(),
		ProviderID:      uuid.New().String(),
		ScheduledAt:     scheduledAt,
		DurationMinutes: 30,
		Recurrence: &RecurrencePattern{
			Pattern:  "weekly",
			Interval: 1,
		},
	}

	appt, err := svc.CreateAppointment(ctx, req)
	if err != nil {
		t.Fatalf("CreateAppointment() error = %v", err)
	}
	if appt.SeriesID == nil {
		t.Fatal("expected series_id for recurring appointment")
	}
	if !appt.IsRecurring {
		t.Error("expected IsRecurring = true")
	}
}

func TestCreateAppointment_Validation(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	cases := []struct {
		name string
		req  *CreateAppointmentRequest
	}{
		{
			name: "duration too short",
			req: &CreateAppointmentRequest{
				PatientID:       uuid.New().String(),
				ProviderID:      uuid.New().String(),
				ScheduledAt:     time.Now().Add(24 * time.Hour),
				DurationMinutes: 3,
			},
		},
		{
			name: "duration too long",
			req: &CreateAppointmentRequest{
				PatientID:       uuid.New().String(),
				ProviderID:      uuid.New().String(),
				ScheduledAt:     time.Now().Add(24 * time.Hour),
				DurationMinutes: 500,
			},
		},
		{
			name: "missing patient_id",
			req: &CreateAppointmentRequest{
				PatientID:       "",
				ProviderID:      uuid.New().String(),
				ScheduledAt:     time.Now().Add(24 * time.Hour),
				DurationMinutes: 30,
			},
		},
		{
			name: "missing provider_id",
			req: &CreateAppointmentRequest{
				PatientID:       uuid.New().String(),
				ProviderID:      "",
				ScheduledAt:     time.Now().Add(24 * time.Hour),
				DurationMinutes: 30,
			},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			_, err := svc.CreateAppointment(ctx, tc.req)
			if err == nil {
				t.Fatal("expected error")
			}
			if e, ok := err.(*errs.Error); !ok || e.Code != errs.InvalidArgument {
				t.Errorf("expected InvalidArgument, got %v", err)
			}
		})
	}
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

func TestGetAppointment_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created := mustCreateAppointment(t, svc, ctx, uuid.New().String(), uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	fetched, err := svc.GetAppointment(ctx, created.ID.String())
	if err != nil {
		t.Fatalf("GetAppointment() error = %v", err)
	}
	if fetched.ID != created.ID {
		t.Errorf("id = %v, want %v", fetched.ID, created.ID)
	}
}

func TestGetAppointment_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.GetAppointment(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestGetAppointment_InvalidID(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.GetAppointment(ctx, "not-a-uuid")
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

func TestUpdateAppointment_TimeChangeConflict(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	providerID := uuid.New().String()
	baseTime := time.Now().Add(48 * time.Hour).Truncate(time.Hour)

	// Create two appointments with same provider, 1 hour apart
	appt1 := mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime, 30)
	appt2 := mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime.Add(time.Hour), 30)

	// Try to move appt2 to overlap with appt1
	newTime := baseTime
	req := &UpdateAppointmentRequest{
		ScheduledAt: &newTime,
	}

	_, err = svc.UpdateAppointment(ctx, appt2.ID.String(), req)
	if err == nil {
		t.Fatal("expected error for conflicting update")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.AlreadyExists {
		t.Errorf("expected AlreadyExists, got %v", err)
	}

	// Verify appt1 is unchanged
	fetched, err := svc.GetAppointment(ctx, appt1.ID.String())
	if err != nil {
		t.Fatalf("GetAppointment() error = %v", err)
	}
	if !fetched.ScheduledAt.Equal(baseTime) {
		t.Errorf("appt1 was unexpectedly modified")
	}
}

func TestUpdateAppointment_NoConflict(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	appt := mustCreateAppointment(t, svc, ctx, uuid.New().String(), uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	newNotes := "Updated notes"
	req := &UpdateAppointmentRequest{
		Notes: &newNotes,
	}

	updated, err := svc.UpdateAppointment(ctx, appt.ID.String(), req)
	if err != nil {
		t.Fatalf("UpdateAppointment() error = %v", err)
	}
	if updated.Notes == nil || *updated.Notes != "Updated notes" {
		t.Errorf("notes = %v, want Updated notes", updated.Notes)
	}
}

func TestUpdateAppointment_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	newNotes := "notes"
	req := &UpdateAppointmentRequest{Notes: &newNotes}
	_, err = svc.UpdateAppointment(ctx, uuid.New().String(), req)
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestCancelAppointment_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	appt := mustCreateAppointment(t, svc, ctx, uuid.New().String(), uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	err = svc.CancelAppointment(ctx, appt.ID.String())
	if err != nil {
		t.Fatalf("CancelAppointment() error = %v", err)
	}

	// Verify status is cancelled
	updated, err := svc.GetAppointment(ctx, appt.ID.String())
	if err != nil {
		t.Fatalf("GetAppointment() error = %v", err)
	}
	if updated.Status != StatusCancelled {
		t.Errorf("status = %v, want cancelled", updated.Status)
	}
}

func TestCancelAppointment_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	err = svc.CancelAppointment(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestUpdateStatus_StateMachine(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	appt := mustCreateAppointment(t, svc, ctx, uuid.New().String(), uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	// scheduled -> confirmed
	confirmed := "confirmed"
	updated, err := svc.UpdateStatus(ctx, appt.ID.String(), &UpdateStatusRequest{Status: confirmed})
	if err != nil {
		t.Fatalf("UpdateStatus() error = %v", err)
	}
	if updated.Status != StatusConfirmed {
		t.Errorf("status = %v, want confirmed", updated.Status)
	}

	// confirmed -> completed
	completed := "completed"
	updated, err = svc.UpdateStatus(ctx, appt.ID.String(), &UpdateStatusRequest{Status: completed})
	if err != nil {
		t.Fatalf("UpdateStatus() error = %v", err)
	}
	if updated.Status != StatusCompleted {
		t.Errorf("status = %v, want completed", updated.Status)
	}
}

func TestUpdateStatus_InvalidTransition(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	appt := mustCreateAppointment(t, svc, ctx, uuid.New().String(), uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	// scheduled -> completed (invalid, must go through confirmed or cancelled)
	completed := "completed"
	_, err = svc.UpdateStatus(ctx, appt.ID.String(), &UpdateStatusRequest{Status: completed})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
}

func TestUpdateStatus_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.UpdateStatus(ctx, uuid.New().String(), &UpdateStatusRequest{Status: "confirmed"})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestCheckIn_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	appt := mustCreateAppointment(t, svc, ctx, uuid.New().String(), uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	updated, err := svc.CheckIn(ctx, appt.ID.String(), &CheckInRequest{})
	if err != nil {
		t.Fatalf("CheckIn() error = %v", err)
	}
	if updated.CheckedInAt == nil {
		t.Fatal("expected checked_in_at to be set")
	}
}

func TestCheckIn_CustomTime(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	appt := mustCreateAppointment(t, svc, ctx, uuid.New().String(), uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	customTime := time.Now().Add(-1 * time.Hour).Truncate(time.Minute)
	updated, err := svc.CheckIn(ctx, appt.ID.String(), &CheckInRequest{CheckedInAt: &customTime})
	if err != nil {
		t.Fatalf("CheckIn() error = %v", err)
	}
	if updated.CheckedInAt == nil {
		t.Fatal("expected checked_in_at to be set")
	}
	if !updated.CheckedInAt.Equal(customTime) {
		t.Errorf("checked_in_at = %v, want %v", updated.CheckedInAt, customTime)
	}
}

func TestCheckIn_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.CheckIn(ctx, uuid.New().String(), &CheckInRequest{})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestListAppointments_FilterByProvider(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	provider1 := uuid.New().String()
	provider2 := uuid.New().String()
	baseTime := time.Now().Add(48 * time.Hour).Truncate(time.Hour)

	mustCreateAppointment(t, svc, ctx, uuid.New().String(), provider1, baseTime, 30)
	mustCreateAppointment(t, svc, ctx, uuid.New().String(), provider1, baseTime.Add(2*time.Hour), 30)
	mustCreateAppointment(t, svc, ctx, uuid.New().String(), provider2, baseTime.Add(time.Hour), 30)

	resp, err := svc.ListAppointments(ctx, &AppointmentListCriteria{ProviderID: provider1})
	if err != nil {
		t.Fatalf("ListAppointments() error = %v", err)
	}
	if len(resp.Data) != 2 {
		t.Errorf("len(data) = %d, want 2", len(resp.Data))
	}
	if resp.Total != 2 {
		t.Errorf("total = %d, want 2", resp.Total)
	}
}

func TestListAppointments_FilterByStatus(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	providerID := uuid.New().String()
	baseTime := time.Now().Add(48 * time.Hour).Truncate(time.Hour)

	appt1 := mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime, 30)
	appt2 := mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime.Add(time.Hour), 30)

	// Cancel one appointment
	_ = svc.CancelAppointment(ctx, appt2.ID.String())

	// List only scheduled (should exclude cancelled)
	resp, err := svc.ListAppointments(ctx, &AppointmentListCriteria{Status: []string{"scheduled"}})
	if err != nil {
		t.Fatalf("ListAppointments() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Errorf("len(data) = %d, want 1", len(resp.Data))
	}
	if resp.Data[0].ID != appt1.ID {
		t.Errorf("expected appt1, got %v", resp.Data[0].ID)
	}
}

func TestListAppointments_Pagination(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	providerID := uuid.New().String()
	baseTime := time.Now().Add(72 * time.Hour).Truncate(time.Hour)

	mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime, 30)
	mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime.Add(time.Hour), 30)
	mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime.Add(2*time.Hour), 30)

	resp, err := svc.ListAppointments(ctx, &AppointmentListCriteria{Limit: 2, Page: 1})
	if err != nil {
		t.Fatalf("ListAppointments() error = %v", err)
	}
	if len(resp.Data) != 2 {
		t.Errorf("len(data) = %d, want 2", len(resp.Data))
	}
	if resp.Total != 3 {
		t.Errorf("total = %d, want 3", resp.Total)
	}
	if resp.TotalPages != 2 {
		t.Errorf("total_pages = %d, want 2", resp.TotalPages)
	}

	resp, err = svc.ListAppointments(ctx, &AppointmentListCriteria{Limit: 2, Page: 2})
	if err != nil {
		t.Fatalf("ListAppointments() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Errorf("len(data) = %d, want 1", len(resp.Data))
	}
}

func TestGetProviderAvailability(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	providerID := uuid.New().String()

	// Book an appointment for today at 10:00 hospital time (IST)
	today, err := availabilityDate("", time.Now())
	if err != nil {
		t.Fatalf("availabilityDate() error = %v", err)
	}
	today10am := today.Add(10 * time.Hour)
	mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, today10am, 30)

	avail, err := svc.GetProviderAvailability(ctx, &AvailabilityRequest{ID: providerID})
	if err != nil {
		t.Fatalf("GetProviderAvailability() error = %v", err)
	}
	if avail.ProviderID != providerID {
		t.Errorf("provider_id = %v, want %v", avail.ProviderID, providerID)
	}
	if len(avail.Slots) == 0 {
		t.Fatal("expected slots")
	}

	// Find the 10:00 slot and verify it's booked
	foundBooked := false
	for _, slot := range avail.Slots {
		if slot.StartTime == "10:00" {
			foundBooked = true
			if slot.IsAvailable {
				t.Error("expected 10:00 slot to be booked")
			}
			if slot.Reason != "BOOKED" {
				t.Errorf("reason = %v, want BOOKED", slot.Reason)
			}
			break
		}
	}
	if !foundBooked {
		t.Error("did not find 10:00 slot")
	}

	// Verify a non-booked slot is available
	foundAvailable := false
	for _, slot := range avail.Slots {
		if slot.StartTime == "11:00" {
			foundAvailable = true
			if !slot.IsAvailable {
				t.Error("expected 11:00 slot to be available")
			}
			break
		}
	}
	if !foundAvailable {
		t.Error("did not find 11:00 slot")
	}
}

func TestCheckMultiProviderAvailability(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	provider1 := uuid.New().String()
	provider2 := uuid.New().String()

	resp, err := svc.CheckMultiProviderAvailability(ctx, &MultiProviderAvailabilityRequest{
		ProviderIDs: []string{provider1, provider2},
	})
	if err != nil {
		t.Fatalf("CheckMultiProviderAvailability() error = %v", err)
	}
	if resp.Total != 2 {
		t.Errorf("total = %d, want 2", resp.Total)
	}
	if len(resp.Data) != 2 {
		t.Errorf("len(data) = %d, want 2", len(resp.Data))
	}
}

func TestGetScheduleTimeline(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	providerID := uuid.New().String()
	baseTime := time.Now().Add(72 * time.Hour).Truncate(time.Hour)

	appt := mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, baseTime, 30)

	from := baseTime.Add(-1 * time.Hour).Format(time.RFC3339)
	to := baseTime.Add(1 * time.Hour).Format(time.RFC3339)

	resp, err := svc.GetScheduleTimeline(ctx, &ScheduleTimelineCriteria{
		From:   from,
		To:     to,
		Limit:  10,
		Offset: 0,
	})
	if err != nil {
		t.Fatalf("GetScheduleTimeline() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Errorf("len(data) = %d, want 1", len(resp.Data))
	}
	if resp.Total != 1 {
		t.Errorf("total = %d, want 1", resp.Total)
	}
	if resp.Data[0].ID != appt.ID.String() {
		t.Errorf("id = %v, want %v", resp.Data[0].ID, appt.ID)
	}
}

func strPtr(s string) *string {
	return &s
}

// ================== Tenant Isolation & Missing-Tenant Tests ==================

func TestGetAppointment_WrongTenant(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantA := uuid.New().String()
	ctxA := testContext(tenantA, uuid.New().String())

	scheduledAt := time.Now().Add(24 * time.Hour).Truncate(time.Hour)
	appt := mustCreateAppointment(t, svc, ctxA, uuid.New().String(), uuid.New().String(), scheduledAt, 30)

	// Try to access from tenant B
	tenantB := uuid.New().String()
	ctxB := testContext(tenantB, uuid.New().String())

	_, err = svc.GetAppointment(ctxB, appt.ID.String())
	if err == nil {
		t.Fatal("expected error for cross-tenant access")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestListAppointments_TenantIsolation(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantA := uuid.New().String()
	ctxA := testContext(tenantA, uuid.New().String())

	scheduledAt := time.Now().Add(24 * time.Hour).Truncate(time.Hour)
	mustCreateAppointment(t, svc, ctxA, uuid.New().String(), uuid.New().String(), scheduledAt, 30)

	// List from tenant B should see 0 appointments
	tenantB := uuid.New().String()
	ctxB := testContext(tenantB, uuid.New().String())

	list, err := svc.ListAppointments(ctxB, &AppointmentListCriteria{Page: 1, Limit: 20})
	if err != nil {
		t.Fatalf("ListAppointments() error = %v", err)
	}
	if list.Total != 0 {
		t.Errorf("total = %d, want 0 (tenant isolation)", list.Total)
	}
}

func TestCreateAppointment_MissingTenant(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	// Context without tenant
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID:   uuid.New().String(),
		TenantID: uuid.New().String(),
		Role:     "admin",
	})
	// Deliberately omit tenant.WithTenantContext

	scheduledAt := time.Now().Add(24 * time.Hour).Truncate(time.Hour)
	req := &CreateAppointmentRequest{
		PatientID:       uuid.New().String(),
		ProviderID:      uuid.New().String(),
		ScheduledAt:     scheduledAt,
		DurationMinutes: 30,
	}

	_, err = svc.CreateAppointment(ctx, req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Errorf("expected PermissionDenied, got %v", err)
	}
}

// ================== Patient Role Security Tests ==================

func TestGetAppointment_PatientCannotAccessOtherPatient(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	patientUserID := uuid.New().String()
	otherPatientID := uuid.New().String()

	adminCtx := testContext(tenantID, uuid.New().String())
	appt := mustCreateAppointment(t, svc, adminCtx, otherPatientID, uuid.New().String(), time.Now().Add(24*time.Hour).Truncate(time.Hour), 30)

	patientCtx := testContextWithRole(tenantID, patientUserID, "patient")
	_, err = svc.GetAppointment(patientCtx, appt.ID.String())
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestListAppointments_PatientRoleRequiresPatientID(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	patientCtx := testContextWithRole(tenantID, uuid.New().String(), "patient")

	_, err = svc.ListAppointments(patientCtx, &AppointmentListCriteria{Page: 1, Limit: 20})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Errorf("expected PermissionDenied, got %v", err)
	}
}

func TestCancelAppointment_GracePeriodBlocksPatient(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	patientUserID := uuid.New().String()
	patientCtx := testContextWithRole(tenantID, patientUserID, "patient")

	// Create appointment less than 2 hours away
	scheduledAt := time.Now().Add(1 * time.Hour).Truncate(time.Minute)
	appt := mustCreateAppointment(t, svc, patientCtx, patientUserID, uuid.New().String(), scheduledAt, 30)

	err = svc.CancelAppointment(patientCtx, appt.ID.String())
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
	if e, ok := err.(*errs.Error); ok && e.Message != "Cancellation window closed. Appointments can only be cancelled more than 2 hours in advance." {
		t.Errorf("message = %q, want cancellation window closed", e.Message)
	}
}

func TestGetProviderAvailability_WithDateParam(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	providerID := uuid.New().String()
	today, err := availabilityDate("", time.Now())
	if err != nil {
		t.Fatalf("availabilityDate() error = %v", err)
	}
	tomorrow := today.AddDate(0, 0, 1)
	tomorrow10am := tomorrow.Add(10 * time.Hour)

	mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID, tomorrow10am, 30)

	avail, err := svc.GetProviderAvailability(ctx, &AvailabilityRequest{
		ID:   providerID,
		Date: tomorrow.Format("2006-01-02"),
	})
	if err != nil {
		t.Fatalf("GetProviderAvailability() error = %v", err)
	}
	if avail.ProviderID != providerID {
		t.Errorf("provider_id = %v, want %v", avail.ProviderID, providerID)
	}
	if avail.Date != tomorrow.Format("2006-01-02") {
		t.Errorf("date = %v, want %v", avail.Date, tomorrow.Format("2006-01-02"))
	}

	foundBooked := false
	for _, slot := range avail.Slots {
		if slot.StartTime == "10:00" {
			foundBooked = true
			if slot.IsAvailable {
				t.Error("expected 10:00 slot to be booked")
			}
			if slot.Reason != "BOOKED" {
				t.Errorf("reason = %v, want BOOKED", slot.Reason)
			}
			break
		}
	}
	if !foundBooked {
		t.Error("did not find 10:00 slot")
	}
}
