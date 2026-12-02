package mobile

import (
	"context"
	"errors"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

// fakePatientRows extends fakeRows to support float64 and []byte scanning.
type fakePatientRows struct {
	data   []map[int]any
	idx    int
	closed bool
}

func (r *fakePatientRows) Close() {
	r.closed = true
}

func (r *fakePatientRows) Next() bool {
	r.idx++
	return r.idx <= len(r.data)
}

func (r *fakePatientRows) Scan(dest ...any) error {
	if r.idx <= 0 || r.idx > len(r.data) {
		return errors.New("no current row")
	}
	row := r.data[r.idx-1]
	for i, d := range dest {
		if val, ok := row[i]; ok {
			if val == nil {
				continue
			}
			switch ptr := d.(type) {
			case *uuid.UUID:
				*ptr = val.(uuid.UUID)
			case *time.Time:
				*ptr = val.(time.Time)
			case *string:
				switch v := val.(type) {
				case string:
					*ptr = v
				case *string:
					*ptr = *v
				}
			case **string:
				switch v := val.(type) {
				case string:
					*ptr = &v
				case *string:
					*ptr = v
				}
			case **uuid.UUID:
				switch v := val.(type) {
				case uuid.UUID:
					*ptr = &v
				case *uuid.UUID:
					*ptr = v
				}
			case *int:
				switch v := val.(type) {
				case int:
					*ptr = v
				case *int:
					*ptr = *v
				}
			case **int:
				switch v := val.(type) {
				case int:
					*ptr = &v
				case *int:
					*ptr = v
				}
			case *float64:
				switch v := val.(type) {
				case float64:
					*ptr = v
				case *float64:
					*ptr = *v
				}
			case **float64:
				switch v := val.(type) {
				case float64:
					*ptr = &v
				case *float64:
					*ptr = v
				}
			}
		}
	}
	return nil
}

func (r *fakePatientRows) Err() error {
	return nil
}

func patientTestContext(tenantID, userID, patientID string) context.Context {
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID:    userID,
		TenantID:  tenantID,
		Role:      "patient",
		Email:     "patient@example.com",
		PatientID: patientID,
	})
	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	return ctx
}

func TestGetMyVitals_Success(t *testing.T) {
	now := time.Now()
	patientID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")
	vitalID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	pulse := 72
	fakeDB := &fakeQueryExecutor{
		rows: &fakePatientRows{
			data: []map[int]any{
				{
					0:  vitalID,
					1:  patientID,
					2:  now,
					3:  (*float64)(nil),
					4:  &pulse,
					5:  (*int)(nil),
					6:  (*int)(nil),
					7:  (*float64)(nil),
					8:  (*int)(nil),
					9:  (*string)(nil),
					10: uuid.MustParse("550e8400-e29b-41d4-a716-446655440001"),
					11: now,
					12: now,
				},
			},
		},
	}
	svc := newTestService(fakeDB)
	ctx := patientTestContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", patientID.String())

	resp, err := svc.GetMyVitals(ctx)
	if err != nil {
		t.Fatalf("GetMyVitals() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Fatalf("expected 1 vital, got %d", len(resp.Data))
	}
	if resp.Data[0].ID != vitalID {
		t.Errorf("ID = %v, want %v", resp.Data[0].ID, vitalID)
	}
	if resp.Data[0].PulseBpm == nil || *resp.Data[0].PulseBpm != pulse {
		t.Errorf("PulseBpm = %v, want %d", resp.Data[0].PulseBpm, pulse)
	}
}

func TestGetMyVitals_MissingPatientID_Returns403(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "patient")

	_, err := svc.GetMyVitals(ctx)
	if err == nil {
		t.Fatal("expected error for missing patient_id")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("expected PermissionDenied, got %v", err)
	}
}

func TestGetMyVitals_Empty_Returns200(t *testing.T) {
	fakeDB := &fakeQueryExecutor{
		rows: &fakePatientRows{},
	}
	svc := newTestService(fakeDB)
	ctx := patientTestContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "550e8400-e29b-41d4-a716-446655440002")

	resp, err := svc.GetMyVitals(ctx)
	if err != nil {
		t.Fatalf("GetMyVitals() error = %v", err)
	}
	if resp.Data == nil {
		t.Fatal("expected non-nil Data slice")
	}
	if len(resp.Data) != 0 {
		t.Fatalf("expected 0 vitals, got %d", len(resp.Data))
	}
}

func TestGetMyLabResults_Success(t *testing.T) {
	now := time.Now()
	patientID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")
	labID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440004")
	resultValue := "120"
	referenceRange := "70-110 mg/dL"
	unit := "mg/dL"
	status := "final"
	fakeDB := &fakeQueryExecutor{
		rows: &fakePatientRows{
			data: []map[int]any{
				{
					0:  labID,
					1:  patientID,
					2:  now,
					3:  "HbA1c",
					4:  status,
					5:  &resultValue,
					6:  &referenceRange,
					7:  &unit,
					8:  (*string)(nil),
					9:  (*string)(nil),
					10: now,
					11: now,
				},
			},
		},
	}
	svc := newTestService(fakeDB)
	ctx := patientTestContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", patientID.String())

	resp, err := svc.GetMyLabResults(ctx)
	if err != nil {
		t.Fatalf("GetMyLabResults() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Fatalf("expected 1 lab result, got %d", len(resp.Data))
	}
	if resp.Data[0].ID != labID {
		t.Errorf("ID = %v, want %v", resp.Data[0].ID, labID)
	}
	if resp.Data[0].TestName != "HbA1c" {
		t.Errorf("TestName = %v, want HbA1c", resp.Data[0].TestName)
	}
	if resp.Data[0].ReferenceRangeMin == nil || *resp.Data[0].ReferenceRangeMin != 70 {
		t.Errorf("ReferenceRangeMin = %v, want 70", resp.Data[0].ReferenceRangeMin)
	}
	if resp.Data[0].ReferenceRangeMax == nil || *resp.Data[0].ReferenceRangeMax != 110 {
		t.Errorf("ReferenceRangeMax = %v, want 110", resp.Data[0].ReferenceRangeMax)
	}
}

func TestGetMyLabResults_MissingPatientID_Returns403(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "patient")

	_, err := svc.GetMyLabResults(ctx)
	if err == nil {
		t.Fatal("expected error for missing patient_id")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("expected PermissionDenied, got %v", err)
	}
}

func TestGetMyLabResults_Empty_Returns200(t *testing.T) {
	fakeDB := &fakeQueryExecutor{
		rows: &fakePatientRows{},
	}
	svc := newTestService(fakeDB)
	ctx := patientTestContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "550e8400-e29b-41d4-a716-446655440002")

	resp, err := svc.GetMyLabResults(ctx)
	if err != nil {
		t.Fatalf("GetMyLabResults() error = %v", err)
	}
	if resp.Data == nil {
		t.Fatal("expected non-nil Data slice")
	}
	if len(resp.Data) != 0 {
		t.Fatalf("expected 0 lab results, got %d", len(resp.Data))
	}
}

func TestGetMyTimeline_MissingPatientID_Returns403(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "patient")

	_, err := svc.GetMyTimeline(ctx)
	if err == nil {
		t.Fatal("expected error for missing patient_id")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("expected PermissionDenied, got %v", err)
	}
}

func TestGetMyTimeline_VitalsAndLabsOnly(t *testing.T) {
	now := time.Now()
	patientID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")
	vitalID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	labID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440004")
	fakeDB := &fakeQueryExecutor{
		rows: &fakePatientRows{
			data: []map[int]any{
				{
					0: labID,
					1: patientID,
					2: now.Add(-1 * time.Hour),
					3: "lab",
					4: "HbA1c",
					5: &[]string{"final"}[0],
				},
				{
					0: vitalID,
					1: patientID,
					2: now,
					3: "vital",
					4: "Vitals recorded",
					5: (*string)(nil),
				},
			},
		},
	}
	svc := newTestService(fakeDB)
	ctx := patientTestContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", patientID.String())

	resp, err := svc.GetMyTimeline(ctx)
	if err != nil {
		t.Fatalf("GetMyTimeline() error = %v", err)
	}
	// Should have 2 events (vitals + labs), appointments may or may not be present
	if len(resp.Data) < 2 {
		t.Fatalf("expected at least 2 events, got %d", len(resp.Data))
	}
	// Verify sorting: most recent first
	if resp.Data[0].Kind != "vital" {
		t.Errorf("first event kind = %v, want vital", resp.Data[0].Kind)
	}
	if resp.Data[1].Kind != "lab" {
		t.Errorf("second event kind = %v, want lab", resp.Data[1].Kind)
	}
}
