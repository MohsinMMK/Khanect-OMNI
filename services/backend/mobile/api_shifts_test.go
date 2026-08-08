package mobile

import (
	"context"
	"database/sql"
	"strings"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

func testContextWithStaff(tenantID, userID, role string) context.Context {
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
	return ctx
}

func shiftQueryRowResult(shiftID, tenantID, staffID uuid.UUID, status string, startsAt, endsAt time.Time) fakeRow {
	return fakeRow{scanFn: func(dest ...any) error {
		*(dest[0].(*uuid.UUID)) = shiftID
		*(dest[1].(*uuid.UUID)) = tenantID
		*(dest[2].(*uuid.UUID)) = staffID
		*(dest[3].(**uuid.UUID)) = nil
		*(dest[4].(*ShiftType)) = ShiftTypeDay
		*(dest[5].(*time.Time)) = startsAt
		*(dest[6].(*time.Time)) = endsAt
		*(dest[7].(*ShiftStatus)) = ShiftStatus(status)
		*(dest[8].(**uuid.UUID)) = nil
		*(dest[9].(*time.Time)) = time.Now()
		*(dest[10].(*time.Time)) = time.Now()
		return nil
	}}
}

func TestCreateShift_Overlap_Returns409(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	staffID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")

	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*int)) = 1
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "admin")

	startsAt := time.Now().Add(2 * time.Hour)
	endsAt := startsAt.Add(8 * time.Hour)

	req := &CreateShiftRequest{
		StaffID:   staffID,
		ShiftType: ShiftTypeDay,
		StartsAt:  startsAt,
		EndsAt:    endsAt,
	}

	_, err := svc.CreateShift(ctx, req)
	if err == nil {
		t.Fatal("expected error for overlapping shift")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.AlreadyExists {
		t.Fatalf("expected AlreadyExists, got %v", err)
	}
}

func TestCreateShift_NoOverlap_Returns200(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	staffID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")

	callCount := 0
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			callCount++
			if callCount == 1 {
				// overlap check: no rows
				return sql.ErrNoRows
			}
			// overtime check: 0 hours
			*(dest[0].(*float64)) = 0
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "admin")

	startsAt := time.Now().Add(2 * time.Hour)
	endsAt := startsAt.Add(8 * time.Hour)

	req := &CreateShiftRequest{
		StaffID:   staffID,
		ShiftType: ShiftTypeDay,
		StartsAt:  startsAt,
		EndsAt:    endsAt,
	}

	resp, err := svc.CreateShift(ctx, req)
	if err != nil {
		t.Fatalf("CreateShift() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Fatalf("expected 1 shift, got %d", len(resp.Data))
	}
	if resp.Data[0].ShiftType != ShiftTypeDay {
		t.Errorf("ShiftType = %v, want %v", resp.Data[0].ShiftType, ShiftTypeDay)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected insert query to be executed")
	}
}

func TestCreateShift_Exceeds48h_Returns422(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	staffID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")

	callCount := 0
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			callCount++
			if callCount == 1 {
				return sql.ErrNoRows
			}
			*(dest[0].(*float64)) = 45.0
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "admin")

	startsAt := time.Now().Add(2 * time.Hour)
	endsAt := startsAt.Add(8 * time.Hour)

	req := &CreateShiftRequest{
		StaffID:   staffID,
		ShiftType: ShiftTypeDay,
		StartsAt:  startsAt,
		EndsAt:    endsAt,
	}

	_, err := svc.CreateShift(ctx, req)
	if err == nil {
		t.Fatal("expected error for overtime shift")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument, got %v", err)
	}
}

func TestCreateShift_Under48h_Returns200(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	staffID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")

	callCount := 0
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			callCount++
			if callCount == 1 {
				return sql.ErrNoRows
			}
			*(dest[0].(*float64)) = 40.0
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "admin")

	startsAt := time.Now().Add(2 * time.Hour)
	endsAt := startsAt.Add(4 * time.Hour)

	req := &CreateShiftRequest{
		StaffID:   staffID,
		ShiftType: ShiftTypeDay,
		StartsAt:  startsAt,
		EndsAt:    endsAt,
	}

	resp, err := svc.CreateShift(ctx, req)
	if err != nil {
		t.Fatalf("CreateShift() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Fatalf("expected 1 shift, got %d", len(resp.Data))
	}
}

func TestListShifts_Success(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	shiftID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	fakeDB := &fakeQueryExecutor{
		rows: &fakeRows{
			data: []map[int]any{
				{
					0:  shiftID,
					1:  tenantUUID,
					2:  userID,
					3:  (*uuid.UUID)(nil),
					4:  "day",
					5:  now,
					6:  now.Add(8 * time.Hour),
					7:  "scheduled",
					8:  (*uuid.UUID)(nil),
					9:  now,
					10: now,
				},
			},
		},
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "provider")

	from := now.Add(-24 * time.Hour).Format(time.RFC3339)
	to := now.Add(24 * time.Hour).Format(time.RFC3339)

	resp, err := svc.ListShifts(ctx, &ListShiftsRequest{From: from, To: to})
	if err != nil {
		t.Fatalf("ListShifts() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Fatalf("expected 1 shift, got %d", len(resp.Data))
	}
	if resp.Data[0].ShiftType != ShiftTypeDay {
		t.Errorf("ShiftType = %v, want %v", resp.Data[0].ShiftType, ShiftTypeDay)
	}
}

func TestClockIn_Success(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	shiftID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	fakeDB := &fakeQueryExecutor{
		queryRowResult: shiftQueryRowResult(shiftID, tenantUUID, userID, "scheduled", now, now.Add(8*time.Hour)),
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "provider")

	resp, err := svc.ClockIn(ctx, shiftID.String())
	if err != nil {
		t.Fatalf("ClockIn() error = %v", err)
	}
	if resp.Data.Status != ShiftStatusInProgress {
		t.Errorf("Status = %v, want %v", resp.Data.Status, ShiftStatusInProgress)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected update query to be executed")
	}
	query := strings.Join(strings.Fields(fakeDB.execQuery), " ")
	if !strings.Contains(query, "FROM shifts WHERE id = $2 AND tenant_id = $5 AND staff_id = $3") {
		t.Fatalf("attendance insert is not tenant and staff scoped: %s", query)
	}
	if len(fakeDB.execArgs) != 5 || fakeDB.execArgs[1] != shiftID || fakeDB.execArgs[2] != userID || fakeDB.execArgs[4] != tenantUUID {
		t.Fatalf("attendance insert args = %v", fakeDB.execArgs)
	}
}

func TestClockIn_Idempotent(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	shiftID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	fakeDB := &fakeQueryExecutor{
		queryRowResult: shiftQueryRowResult(shiftID, tenantUUID, userID, "in_progress", now, now.Add(8*time.Hour)),
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "provider")

	resp, err := svc.ClockIn(ctx, shiftID.String())
	if err != nil {
		t.Fatalf("ClockIn() error = %v", err)
	}
	if resp.Data.Status != ShiftStatusInProgress {
		t.Errorf("Status = %v, want %v", resp.Data.Status, ShiftStatusInProgress)
	}
}

func TestClockOut_Success(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	shiftID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	fakeDB := &fakeQueryExecutor{
		queryRowResult: shiftQueryRowResult(shiftID, tenantUUID, userID, "in_progress", now, now.Add(8*time.Hour)),
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "provider")

	resp, err := svc.ClockOut(ctx, shiftID.String())
	if err != nil {
		t.Fatalf("ClockOut() error = %v", err)
	}
	if resp.Data.Status != ShiftStatusCompleted {
		t.Errorf("Status = %v, want %v", resp.Data.Status, ShiftStatusCompleted)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected update query to be executed")
	}
	query := strings.Join(strings.Fields(fakeDB.execQuery), " ")
	if !strings.Contains(query, "AND shift.tenant_id = $3 AND shift.staff_id = $4") {
		t.Fatalf("attendance update is not tenant and staff scoped: %s", query)
	}
	if len(fakeDB.execArgs) != 4 || fakeDB.execArgs[1] != shiftID || fakeDB.execArgs[2] != tenantUUID || fakeDB.execArgs[3] != userID {
		t.Fatalf("attendance update args = %v", fakeDB.execArgs)
	}
}

func TestClockOut_WithoutClockIn_Returns422(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	shiftID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	fakeDB := &fakeQueryExecutor{
		queryRowResult: shiftQueryRowResult(shiftID, tenantUUID, userID, "scheduled", now, now.Add(8*time.Hour)),
	}
	svc := newTestService(fakeDB)
	ctx := testContextWithStaff(tenantUUID.String(), userID.String(), "provider")

	_, err := svc.ClockOut(ctx, shiftID.String())
	if err == nil {
		t.Fatal("expected error for clock-out without clock-in")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.FailedPrecondition {
		t.Fatalf("expected FailedPrecondition, got %v", err)
	}
}
