package referrals

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

func testContext(tenantID, userID, role string) context.Context {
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

func mustUUID(s string) uuid.UUID {
	id, _ := uuid.Parse(s)
	return id
}

func normalizedSQL(query string) string {
	return strings.Join(strings.Fields(query), " ")
}

// fakeRowValues builds a rowScanner that assigns typed values to Scan destinations.
func fakeRowValues(values ...any) rowScanner {
	return fakeRow{
		scanFn: func(dest ...any) error {
			for i, d := range dest {
				if i >= len(values) || values[i] == nil {
					continue
				}
				val := values[i]
				switch ptr := d.(type) {
				case *uuid.UUID:
					*ptr = val.(uuid.UUID)
				case *string:
					*ptr = val.(string)
				case *ReferralStatus:
					*ptr = val.(ReferralStatus)
				case *ReferralPriority:
					*ptr = val.(ReferralPriority)
				case *time.Time:
					*ptr = val.(time.Time)
				case *sql.Null[string]:
					*ptr = val.(sql.Null[string])
				case *sql.Null[time.Time]:
					*ptr = val.(sql.Null[time.Time])
				case *int:
					*ptr = val.(int)
				}
			}
			return nil
		},
	}
}

// fakeRowErr returns a rowScanner that always returns the given error.
func fakeRowErr(err error) rowScanner {
	return fakeRow{
		scanFn: func(dest ...any) error {
			return err
		},
	}
}

// referralRow returns a slice of values matching the RETURNING / SELECT column order
// for the 15-column referral scan (id, patient_id, from_hospital_id, to_hospital_id,
// referring_provider_id, receiving_provider_id, reason, priority, clinical_notes,
// medical_summary, status, rejection_reason, scheduled_appointment_id, created_at, updated_at).
func referralRow(r Referral) []any {
	return []any{
		r.ID,               // 0
		r.PatientID,        // 1
		r.FromHospitalID,   // 2
		r.ToHospitalID,     // 3
		sql.Null[string]{}, // 4 referring_provider_id
		sql.Null[string]{}, // 5 receiving_provider_id
		r.Reason,           // 6
		r.Priority,         // 7
		sql.Null[string]{}, // 8 clinical_notes
		sql.Null[string]{}, // 9 medical_summary
		r.Status,           // 10
		sql.Null[string]{}, // 11 rejection_reason
		sql.Null[string]{}, // 12 scheduled_appointment_id
		r.CreatedAt,        // 13
		r.UpdatedAt,        // 14
	}
}

// referralDetailRow returns values for the 20-column GetReferral scan.
func referralDetailRow(rd ReferralDetail) []any {
	return []any{
		rd.ID,               // 0
		rd.PatientID,        // 1
		rd.FromHospitalID,   // 2
		rd.ToHospitalID,     // 3
		sql.Null[string]{},  // 4 referring_provider_id
		sql.Null[string]{},  // 5 receiving_provider_id
		rd.Reason,           // 6
		rd.Priority,         // 7
		sql.Null[string]{},  // 8 clinical_notes
		sql.Null[string]{},  // 9 medical_summary
		rd.Status,           // 10
		sql.Null[string]{},  // 11 rejection_reason
		sql.Null[string]{},  // 12 scheduled_appointment_id
		rd.CreatedAt,        // 13
		rd.UpdatedAt,        // 14
		rd.PatientName,      // 15
		rd.FromHospitalName, // 16
		rd.ToHospitalName,   // 17
		sql.Null[string]{},  // 18 referring_provider_name
		sql.Null[string]{},  // 19 receiving_provider_name
	}
}

func newServiceWithFakeDB(db *fakeQueryExecutor) *Service {
	return &Service{db: db, logger: nil}
}

// ─── CreateReferral ───────────────────────────────────────────────────────────

func TestCreateReferral_Success(t *testing.T) {
	now := time.Now()
	patientID := uuid.New()
	toHospitalID := uuid.New()
	referralID := uuid.New()
	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID, "admin")

	patientRow := fakeRowValues(1)
	referralResultRow := fakeRowValues(
		referralID, mustUUID(tenantID), patientID, toHospitalID,
		sql.Null[string]{}, sql.Null[string]{},
		"Cardiology referral", ReferralPriorityUrgent,
		sql.Null[string]{}, sql.Null[string]{},
		ReferralStatusPending, sql.Null[string]{}, sql.Null[string]{},
		now, now,
	)
	callCount := 0
	db := &fakeQueryExecutor{queryRowResult: fakeRow{scanFn: func(dest ...any) error {
		callCount++
		if callCount == 1 {
			return patientRow.Scan(dest...)
		}
		return referralResultRow.Scan(dest...)
	}}}
	svc := newServiceWithFakeDB(db)

	notes := "Urgent case"
	input := &CreateReferralInput{
		PatientID:     patientID,
		ToHospitalID:  toHospitalID,
		Reason:        "Cardiology referral",
		Priority:      ReferralPriorityUrgent,
		ClinicalNotes: &notes,
	}

	ref, err := svc.CreateReferral(ctx, input)
	if err != nil {
		t.Fatalf("CreateReferral() error = %v", err)
	}
	if ref == nil {
		t.Fatal("expected referral")
	}
	if ref.ID != referralID {
		t.Errorf("id = %v, want %v", ref.ID, referralID)
	}
	if ref.Status != ReferralStatusPending {
		t.Errorf("status = %v, want pending", ref.Status)
	}
	if ref.Reason != "Cardiology referral" {
		t.Errorf("reason = %v", ref.Reason)
	}
	if callCount != 2 {
		t.Fatalf("QueryRow call count = %d, want 2", callCount)
	}
	if query := normalizedSQL(db.queryRowQuery); !strings.Contains(query, "INSERT INTO referrals ( tenant_id, patient_id") {
		t.Fatalf("referral insert does not persist tenant_id: %s", query)
	}
	if got := db.queryRowArgs; len(got) != 11 || got[0] != mustUUID(tenantID) || got[1] != patientID || got[2] != mustUUID(tenantID) {
		t.Fatalf("referral insert tenant args = %v", got)
	}
}

func TestCreateReferral_PatientOutsideTenantNotFound(t *testing.T) {
	tenantID := uuid.New()
	db := &fakeQueryExecutor{queryRowResult: fakeRowErr(sql.ErrNoRows)}
	svc := newServiceWithFakeDB(db)

	_, err := svc.CreateReferral(testContext(tenantID.String(), uuid.New().String(), "admin"), &CreateReferralInput{
		PatientID:    uuid.New(),
		ToHospitalID: uuid.New(),
		Reason:       "Test",
		Priority:     ReferralPriorityRoutine,
	})
	if err == nil {
		t.Fatal("expected patient not found error")
	}
	if query := normalizedSQL(db.queryRowQuery); !strings.Contains(query, "WHERE id = $1 AND tenant_id = $2") {
		t.Fatalf("patient validation is not tenant scoped: %s", query)
	}
	if len(db.queryRowArgs) != 2 || db.queryRowArgs[1] != tenantID {
		t.Fatalf("patient validation args = %v", db.queryRowArgs)
	}
}

func TestCreateReferral_PermissionDenied(t *testing.T) {
	ctx := testContext(uuid.New().String(), uuid.New().String(), "patient")
	svc := newServiceWithFakeDB(&fakeQueryExecutor{})

	_, err := svc.CreateReferral(ctx, &CreateReferralInput{
		PatientID:    uuid.New(),
		ToHospitalID: uuid.New(),
		Reason:       "Test",
		Priority:     ReferralPriorityRoutine,
	})
	if err == nil {
		t.Fatal("expected permission denied error")
	}
}

func TestCreateReferral_TenantRequired(t *testing.T) {
	ctx := context.Background()
	svc := newServiceWithFakeDB(&fakeQueryExecutor{})

	_, err := svc.CreateReferral(ctx, &CreateReferralInput{
		PatientID:    uuid.New(),
		ToHospitalID: uuid.New(),
		Reason:       "Test",
		Priority:     ReferralPriorityRoutine,
	})
	if err == nil {
		t.Fatal("expected tenant required error")
	}
}

func TestCreateReferral_DBError(t *testing.T) {
	ctx := testContext(uuid.New().String(), uuid.New().String(), "admin")
	db := &fakeQueryExecutor{
		queryRowErr: errors.New("db failure"),
	}
	svc := newServiceWithFakeDB(db)

	_, err := svc.CreateReferral(ctx, &CreateReferralInput{
		PatientID:    uuid.New(),
		ToHospitalID: uuid.New(),
		Reason:       "Test",
		Priority:     ReferralPriorityRoutine,
	})
	if err == nil {
		t.Fatal("expected DB error")
	}
}

// ─── ListReferrals ────────────────────────────────────────────────────────────

func TestListReferrals_Sent(t *testing.T) {
	now := time.Now()
	tenantID := uuid.New()
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	rows := &fakeRows{data: []map[int]any{
		{
			0: uuid.New(), 1: uuid.New(), 2: tenantID, 3: uuid.New(),
			4: sql.Null[string]{}, 5: sql.Null[string]{},
			6: "Referral 1", 7: ReferralPriorityRoutine,
			8: sql.Null[string]{}, 9: sql.Null[string]{},
			10: ReferralStatusPending, 11: sql.Null[string]{}, 12: sql.Null[string]{},
			13: now, 14: now,
			15: "Patient A", 16: "From Hospital", 17: "To Hospital",
		},
	}}

	db := &fakeQueryExecutor{rows: rows}
	svc := newServiceWithFakeDB(db)

	resp, err := svc.ListReferrals(ctx, &ListReferralsInput{Direction: "sent"})
	if err != nil {
		t.Fatalf("ListReferrals() error = %v", err)
	}
	if resp.Count != 1 {
		t.Errorf("count = %d, want 1", resp.Count)
	}
	if len(resp.Referrals) != 1 {
		t.Errorf("len(referrals) = %d, want 1", len(resp.Referrals))
	}
}

func TestListReferrals_Received(t *testing.T) {
	now := time.Now()
	tenantID := uuid.New()
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	rows := &fakeRows{data: []map[int]any{
		{
			0: uuid.New(), 1: uuid.New(), 2: uuid.New(), 3: tenantID,
			4: sql.Null[string]{}, 5: sql.Null[string]{},
			6: "Referral 2", 7: ReferralPriorityUrgent,
			8: sql.Null[string]{}, 9: sql.Null[string]{},
			10: ReferralStatusAccepted, 11: sql.Null[string]{}, 12: sql.Null[string]{},
			13: now, 14: now,
			15: "Patient B", 16: "From Hospital", 17: "To Hospital",
		},
	}}

	db := &fakeQueryExecutor{rows: rows}
	svc := newServiceWithFakeDB(db)

	resp, err := svc.ListReferrals(ctx, &ListReferralsInput{Direction: "received"})
	if err != nil {
		t.Fatalf("ListReferrals() error = %v", err)
	}
	if resp.Count != 1 {
		t.Errorf("count = %d, want 1", resp.Count)
	}
}

func TestListReferrals_DefaultBoth(t *testing.T) {
	now := time.Now()
	tenantID := uuid.New()
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	rows := &fakeRows{data: []map[int]any{
		{
			0: uuid.New(), 1: uuid.New(), 2: tenantID, 3: uuid.New(),
			4: sql.Null[string]{}, 5: sql.Null[string]{},
			6: "Sent", 7: ReferralPriorityRoutine,
			8: sql.Null[string]{}, 9: sql.Null[string]{},
			10: ReferralStatusPending, 11: sql.Null[string]{}, 12: sql.Null[string]{},
			13: now, 14: now,
			15: "Patient A", 16: "From Hospital", 17: "To Hospital",
		},
		{
			0: uuid.New(), 1: uuid.New(), 2: uuid.New(), 3: tenantID,
			4: sql.Null[string]{}, 5: sql.Null[string]{},
			6: "Received", 7: ReferralPriorityRoutine,
			8: sql.Null[string]{}, 9: sql.Null[string]{},
			10: ReferralStatusPending, 11: sql.Null[string]{}, 12: sql.Null[string]{},
			13: now, 14: now,
			15: "Patient B", 16: "From Hospital", 17: "To Hospital",
		},
	}}

	db := &fakeQueryExecutor{rows: rows}
	svc := newServiceWithFakeDB(db)

	resp, err := svc.ListReferrals(ctx, &ListReferralsInput{})
	if err != nil {
		t.Fatalf("ListReferrals() error = %v", err)
	}
	if resp.Count != 2 {
		t.Errorf("count = %d, want 2", resp.Count)
	}
}

func TestListReferrals_Empty(t *testing.T) {
	ctx := testContext(uuid.New().String(), uuid.New().String(), "admin")
	db := &fakeQueryExecutor{rows: &fakeRows{data: []map[int]any{}}}
	svc := newServiceWithFakeDB(db)

	resp, err := svc.ListReferrals(ctx, &ListReferralsInput{Direction: "sent"})
	if err != nil {
		t.Fatalf("ListReferrals() error = %v", err)
	}
	if resp.Count != 0 {
		t.Errorf("count = %d, want 0", resp.Count)
	}
	if len(resp.Referrals) != 0 {
		t.Errorf("len(referrals) = %d, want 0", len(resp.Referrals))
	}
}

func TestListReferrals_DBError(t *testing.T) {
	ctx := testContext(uuid.New().String(), uuid.New().String(), "admin")
	db := &fakeQueryExecutor{queryErr: errors.New("db failure")}
	svc := newServiceWithFakeDB(db)

	_, err := svc.ListReferrals(ctx, &ListReferralsInput{})
	if err == nil {
		t.Fatal("expected DB error")
	}
}

// ─── GetReferral ──────────────────────────────────────────────────────────────

func TestGetReferral_Success(t *testing.T) {
	now := time.Now()
	referralID := uuid.New()
	tenantID := uuid.New()
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	row := ReferralDetail{
		Referral: Referral{
			ID:             referralID,
			PatientID:      uuid.New(),
			FromHospitalID: uuid.New(),
			ToHospitalID:   uuid.New(),
			Reason:         "Test referral",
			Priority:       ReferralPriorityEmergency,
			Status:         ReferralStatusPending,
			CreatedAt:      now,
			UpdatedAt:      now,
		},
		PatientName:      "John Doe",
		FromHospitalName: "Hospital A",
		ToHospitalName:   "Hospital B",
	}

	db := &fakeQueryExecutor{
		queryRowResult: fakeRowValues(referralDetailRow(row)...),
	}
	svc := newServiceWithFakeDB(db)

	resp, err := svc.GetReferral(ctx, referralID.String())
	if err != nil {
		t.Fatalf("GetReferral() error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected referral detail")
	}
	if resp.ID != referralID {
		t.Errorf("id = %v, want %v", resp.ID, referralID)
	}
	if resp.PatientName != "John Doe" {
		t.Errorf("patient_name = %v", resp.PatientName)
	}
	query := normalizedSQL(db.queryRowQuery)
	if !strings.Contains(query, "AND (r.from_hospital_id = $2 OR r.to_hospital_id = $2)") {
		t.Fatalf("GetReferral query is not participant scoped: %s", query)
	}
	if len(db.queryRowArgs) != 2 || db.queryRowArgs[0] != referralID || db.queryRowArgs[1] != tenantID {
		t.Fatalf("GetReferral args = %v", db.queryRowArgs)
	}
}

func TestGetReferral_InvalidID(t *testing.T) {
	ctx := testContext(uuid.New().String(), uuid.New().String(), "admin")
	svc := newServiceWithFakeDB(&fakeQueryExecutor{})

	_, err := svc.GetReferral(ctx, "not-a-uuid")
	if err == nil {
		t.Fatal("expected invalid ID error")
	}
}

func TestGetReferral_NotFound(t *testing.T) {
	ctx := testContext(uuid.New().String(), uuid.New().String(), "admin")
	db := &fakeQueryExecutor{
		queryRowResult: fakeRowErr(sql.ErrNoRows),
	}
	svc := newServiceWithFakeDB(db)

	_, err := svc.GetReferral(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected not found error")
	}
}

func TestGetReferral_TenantRequired(t *testing.T) {
	ctx := context.Background()
	svc := newServiceWithFakeDB(&fakeQueryExecutor{})

	_, err := svc.GetReferral(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected tenant required error")
	}
}

// ─── UpdateReferralStatus ─────────────────────────────────────────────────────

func TestUpdateReferralStatus_Accept(t *testing.T) {
	now := time.Now()
	referralID := uuid.New()
	tenantID := uuid.New()
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	// First QueryRow: SELECT status, to_hospital_id
	statusRow := fakeRowValues(ReferralStatusPending, tenantID)

	// Second QueryRow: UPDATE ... RETURNING
	updated := Referral{
		ID:             referralID,
		PatientID:      uuid.New(),
		FromHospitalID: uuid.New(),
		ToHospitalID:   tenantID,
		Reason:         "Test",
		Priority:       ReferralPriorityRoutine,
		Status:         ReferralStatusAccepted,
		CreatedAt:      now,
		UpdatedAt:      now,
	}
	returnRow := fakeRowValues(referralRow(updated)...)

	db := &fakeQueryExecutor{
		queryRowResult: statusRow,
	}
	// After first QueryRow, we need to switch to the RETURNING row.
	// The fake executor uses the same queryRowResult for all QueryRow calls,
	// so we need a more sophisticated approach.
	callCount := 0
	db.queryRowResult = fakeRow{
		scanFn: func(dest ...any) error {
			callCount++
			if callCount == 1 {
				return statusRow.Scan(dest...)
			}
			return returnRow.Scan(dest...)
		},
	}

	svc := newServiceWithFakeDB(db)

	ref, err := svc.UpdateReferralStatus(ctx, referralID.String(), &UpdateReferralStatusInput{
		Status: ReferralStatusAccepted,
	})
	if err != nil {
		t.Fatalf("UpdateReferralStatus() error = %v", err)
	}
	if ref.Status != ReferralStatusAccepted {
		t.Errorf("status = %v, want accepted", ref.Status)
	}
	if callCount != 2 {
		t.Fatalf("QueryRow call count = %d, want 2", callCount)
	}
	if query := normalizedSQL(db.queryRowQuery); !strings.Contains(query, "from_hospital_id") || !strings.Contains(query, "to_hospital_id") {
		t.Fatalf("referral status update is not participant scoped: %s", query)
	}
	if got := db.queryRowArgs; len(got) != 4 || got[3] != tenantID {
		t.Fatalf("status update tenant args = %v", got)
	}
}

func TestUpdateReferralStatus_Reject(t *testing.T) {
	now := time.Now()
	referralID := uuid.New()
	tenantID := uuid.New()
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	callCount := 0
	statusRow := fakeRowValues(ReferralStatusPending, tenantID)
	updated := Referral{
		ID: referralID, PatientID: uuid.New(), FromHospitalID: uuid.New(),
		ToHospitalID: tenantID, Reason: "Test", Priority: ReferralPriorityRoutine,
		Status: ReferralStatusRejected, CreatedAt: now, UpdatedAt: now,
	}
	returnRow := fakeRowValues(referralRow(updated)...)

	db := &fakeQueryExecutor{}
	db.queryRowResult = fakeRow{
		scanFn: func(dest ...any) error {
			callCount++
			if callCount == 1 {
				return statusRow.Scan(dest...)
			}
			return returnRow.Scan(dest...)
		},
	}

	svc := newServiceWithFakeDB(db)
	reason := "No capacity"
	ref, err := svc.UpdateReferralStatus(ctx, referralID.String(), &UpdateReferralStatusInput{
		Status:          ReferralStatusRejected,
		RejectionReason: &reason,
	})
	if err != nil {
		t.Fatalf("UpdateReferralStatus() error = %v", err)
	}
	if ref.Status != ReferralStatusRejected {
		t.Errorf("status = %v, want rejected", ref.Status)
	}
}

func TestUpdateReferralStatus_Cancel(t *testing.T) {
	now := time.Now()
	referralID := uuid.New()
	tenantID := uuid.New()
	fromHospitalID := tenantID
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	callCount := 0
	statusRow := fakeRowValues(ReferralStatusPending, uuid.New()) // to_hospital_id != tenantID
	updated := Referral{
		ID: referralID, PatientID: uuid.New(), FromHospitalID: fromHospitalID,
		ToHospitalID: uuid.New(), Reason: "Test", Priority: ReferralPriorityRoutine,
		Status: ReferralStatusCancelled, CreatedAt: now, UpdatedAt: now,
	}
	returnRow := fakeRowValues(referralRow(updated)...)

	db := &fakeQueryExecutor{}
	db.queryRowResult = fakeRow{
		scanFn: func(dest ...any) error {
			callCount++
			if callCount == 1 {
				return statusRow.Scan(dest...)
			}
			return returnRow.Scan(dest...)
		},
	}

	svc := newServiceWithFakeDB(db)

	ref, err := svc.UpdateReferralStatus(ctx, referralID.String(), &UpdateReferralStatusInput{
		Status: ReferralStatusCancelled,
	})
	if err != nil {
		t.Fatalf("UpdateReferralStatus() error = %v", err)
	}
	if ref.Status != ReferralStatusCancelled {
		t.Errorf("status = %v, want cancelled", ref.Status)
	}
}

func TestUpdateReferralStatus_PermissionDenied(t *testing.T) {
	referralID := uuid.New()
	tenantID := uuid.New()
	ctx := testContext(tenantID.String(), uuid.New().String(), "admin")

	// to_hospital_id != tenantID, trying to accept
	statusRow := fakeRowValues(ReferralStatusPending, uuid.New())
	db := &fakeQueryExecutor{queryRowResult: statusRow}
	svc := newServiceWithFakeDB(db)

	_, err := svc.UpdateReferralStatus(ctx, referralID.String(), &UpdateReferralStatusInput{
		Status: ReferralStatusAccepted,
	})
	if err == nil {
		t.Fatal("expected permission denied error")
	}
}

func TestUpdateReferralStatus_NotFound(t *testing.T) {
	referralID := uuid.New()
	ctx := testContext(uuid.New().String(), uuid.New().String(), "admin")
	db := &fakeQueryExecutor{
		queryRowResult: fakeRowErr(sql.ErrNoRows),
	}
	svc := newServiceWithFakeDB(db)

	_, err := svc.UpdateReferralStatus(ctx, referralID.String(), &UpdateReferralStatusInput{
		Status: ReferralStatusAccepted,
	})
	if err == nil {
		t.Fatal("expected not found error")
	}
}

func TestUpdateReferralStatus_InvalidID(t *testing.T) {
	ctx := testContext(uuid.New().String(), uuid.New().String(), "admin")
	svc := newServiceWithFakeDB(&fakeQueryExecutor{})

	_, err := svc.UpdateReferralStatus(ctx, "bad-id", &UpdateReferralStatusInput{
		Status: ReferralStatusAccepted,
	})
	if err == nil {
		t.Fatal("expected invalid ID error")
	}
}

// ─── ListNetworkHospitals ─────────────────────────────────────────────────────

func TestListNetworkHospitals_Success(t *testing.T) {
	ctx := context.Background()
	rows := &fakeRows{data: []map[int]any{
		{0: uuid.New(), 1: "City Hospital", 2: sql.Null[string]{V: "Hyderabad", Valid: true}, 3: "active", 4: 120},
		{0: uuid.New(), 1: "Metro Care", 2: sql.Null[string]{V: "Secunderabad", Valid: true}, 3: "active", 4: 80},
	}}

	db := &fakeQueryExecutor{rows: rows}
	svc := newServiceWithFakeDB(db)

	resp, err := svc.ListNetworkHospitals(ctx)
	if err != nil {
		t.Fatalf("ListNetworkHospitals() error = %v", err)
	}
	if len(resp.Hospitals) != 2 {
		t.Errorf("len(hospitals) = %d, want 2", len(resp.Hospitals))
	}
	if resp.Hospitals[0].Name != "City Hospital" {
		t.Errorf("name = %v", resp.Hospitals[0].Name)
	}
	if resp.Hospitals[0].BedCount != 120 {
		t.Errorf("bed_count = %d, want 120", resp.Hospitals[0].BedCount)
	}
}

func TestListNetworkHospitals_DBError(t *testing.T) {
	ctx := context.Background()
	db := &fakeQueryExecutor{queryErr: errors.New("db failure")}
	svc := newServiceWithFakeDB(db)

	_, err := svc.ListNetworkHospitals(ctx)
	if err == nil {
		t.Fatal("expected DB error")
	}
}
