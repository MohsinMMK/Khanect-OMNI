package inpatient

import (
	"context"
	"database/sql"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

func testAPIContext(tenantID, userID, role string) context.Context {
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

func newTestInpatientService(db dbQueryExecutor) *Service {
	return &Service{db: db, logger: nil}
}

func TestAdmitPatient_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	req := &AdmitPatientRequest{
		PatientID:          uuid.New(),
		WardID:             uuid.New(),
		BedID:              uuid.New(),
		AdmissionDiagnosis: "Pneumonia",
		ExpectedStayDays:   5,
	}
	_, err := svc.AdmitPatient(ctx, req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("expected PermissionDenied, got %T: %v", err, err)
	}
}

func TestAdmitPatient_InvalidBedID(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &AdmitPatientRequest{
		PatientID:          uuid.New(),
		WardID:             uuid.New(),
		BedID:              uuid.Nil,
		AdmissionDiagnosis: "Pneumonia",
		ExpectedStayDays:   5,
	}
	_, err := svc.AdmitPatient(ctx, req)
	if err == nil {
		t.Fatal("expected error for invalid bed ID")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument, got %T: %v", err, err)
	}
}

func TestAdmitPatient_BedNotAvailable(t *testing.T) {
	bedID := uuid.New()
	wardID := uuid.New()
	now := time.Now()
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = bedID
			*(dest[1].(*uuid.UUID)) = wardID
			*(dest[2].(*string)) = "101"
			*(dest[3].(*BedStatus)) = BedStatusOccupied
			*(dest[4].(*sql.Null[string])) = sql.Null[string]{V: uuid.New().String(), Valid: true}
			*(dest[5].(*time.Time)) = now
			*(dest[6].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &AdmitPatientRequest{
		PatientID:          uuid.New(),
		WardID:             wardID,
		BedID:              bedID,
		AdmissionDiagnosis: "Pneumonia",
		ExpectedStayDays:   5,
	}
	_, err := svc.AdmitPatient(ctx, req)
	if err == nil {
		t.Fatal("expected error for occupied bed")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument, got %T: %v", err, err)
	}
}

func TestAdmitPatient_Success(t *testing.T) {
	bedID := uuid.New()
	wardID := uuid.New()
	now := time.Now()
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = bedID
			*(dest[1].(*uuid.UUID)) = wardID
			*(dest[2].(*string)) = "101"
			*(dest[3].(*BedStatus)) = BedStatusAvailable
			*(dest[4].(*sql.Null[string])) = sql.Null[string]{Valid: false}
			*(dest[5].(*time.Time)) = now
			*(dest[6].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &AdmitPatientRequest{
		PatientID:          uuid.New(),
		WardID:             wardID,
		BedID:              bedID,
		AdmissionDiagnosis: "Pneumonia",
		ExpectedStayDays:   5,
	}
	resp, err := svc.AdmitPatient(ctx, req)
	if err != nil {
		t.Fatalf("AdmitPatient() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected admission response")
	}
	if resp.Data.PatientID != req.PatientID {
		t.Errorf("PatientID = %v, want %v", resp.Data.PatientID, req.PatientID)
	}
	if resp.Data.BedID != req.BedID {
		t.Errorf("BedID = %v, want %v", resp.Data.BedID, req.BedID)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected exec query to be executed")
	}
}

func TestDischargePatient_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	req := &DischargePatientRequest{
		DischargeDiagnosis: "Recovered",
	}
	_, err := svc.DischargePatient(ctx, uuid.New().String(), req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("expected PermissionDenied, got %T: %v", err, err)
	}
}

func TestDischargePatient_NoActiveAdmission(t *testing.T) {
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			return sql.ErrNoRows
		}},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &DischargePatientRequest{
		DischargeDiagnosis: "Recovered",
	}
	_, err := svc.DischargePatient(ctx, uuid.New().String(), req)
	if err == nil {
		t.Fatal("expected error for missing admission")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.NotFound {
		t.Fatalf("expected NotFound, got %T: %v", err, err)
	}
}

func TestDischargePatient_Success(t *testing.T) {
	admissionID := uuid.New()
	patientID := uuid.New()
	wardID := uuid.New()
	bedID := uuid.New()
	now := time.Now()
	var admittedBy uuid.UUID
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = admissionID
			*(dest[1].(*uuid.UUID)) = uuid.New() // tenant_id
			*(dest[2].(*uuid.UUID)) = patientID
			*(dest[3].(*uuid.UUID)) = wardID
			*(dest[4].(*uuid.UUID)) = bedID
			*(dest[5].(*string)) = "Asthma"
			*(dest[6].(*int)) = 2
			*(dest[7].(*time.Time)) = now
			*(dest[8].(*sql.Null[string])) = sql.Null[string]{V: uuid.New().String(), Valid: true}
			*(dest[9].(*sql.Null[time.Time])) = sql.Null[time.Time]{Valid: false}
			*(dest[10].(*sql.Null[string])) = sql.Null[string]{Valid: false}
			*(dest[11].(*time.Time)) = now
			*(dest[12].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &DischargePatientRequest{
		DischargeDiagnosis:   "Recovered",
		DischargeNotes:       strPtr("Patient fully recovered"),
		FollowUpInstructions: strPtr("Continue inhalers"),
	}
	resp, err := svc.DischargePatient(ctx, admissionID.String(), req)
	if err != nil {
		t.Fatalf("DischargePatient() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected discharge summary response")
	}
	if resp.Data.DischargeDiagnosis != req.DischargeDiagnosis {
		t.Errorf("DischargeDiagnosis = %v, want %v", resp.Data.DischargeDiagnosis, req.DischargeDiagnosis)
	}
	if resp.Data.PatientID != patientID {
		t.Errorf("PatientID = %v, want %v", resp.Data.PatientID, patientID)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected exec query to be executed")
	}
	_ = admittedBy
}

func TestUpdateBedStatus_Success(t *testing.T) {
	bedID := uuid.New()
	now := time.Now()
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = bedID
			*(dest[1].(*uuid.UUID)) = uuid.New() // ward_id
			*(dest[2].(*string)) = "101"
			*(dest[3].(*BedStatus)) = BedStatusMaintenance
			*(dest[4].(*sql.Null[string])) = sql.Null[string]{Valid: false}
			*(dest[5].(*time.Time)) = now
			*(dest[6].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "facilities")

	resp, err := svc.UpdateBedStatus(ctx, bedID.String(), &UpdateBedStatusRequest{Status: BedStatusCleaning})
	if err != nil {
		t.Fatalf("UpdateBedStatus() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected bed response")
	}
	if resp.Data.Status != BedStatusCleaning {
		t.Errorf("status = %v, want %v", resp.Data.Status, BedStatusCleaning)
	}
}

func TestEvaluateAlarms_MinThresholdBreached(t *testing.T) {
	thresholdID := uuid.New()
	minVal := 90.0
	fakeDB := &fakeQueryExecutor{
		rows: &fakeRows{
			data: []map[int]any{
				{
					0: thresholdID,
					1: "oxygen_saturation_pct",
					2: sql.Null[float64]{V: minVal, Valid: true},
					3: sql.Null[float64]{Valid: false},
					4: "critical",
				},
			},
		},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := context.Background()
	tenantID := uuid.New()
	patientID := uuid.New()

	vitals := map[string]float64{"oxygen_saturation_pct": 85.0}
	err := svc.evaluateAlarms(ctx, tenantID, patientID, vitals)
	if err != nil {
		t.Fatalf("evaluateAlarms() error = %v", err)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected alarm insert to be executed")
	}
}

func TestEvaluateAlarms_MaxThresholdBreached(t *testing.T) {
	thresholdID := uuid.New()
	maxVal := 120.0
	fakeDB := &fakeQueryExecutor{
		rows: &fakeRows{
			data: []map[int]any{
				{
					0: thresholdID,
					1: "pulse_bpm",
					2: sql.Null[float64]{Valid: false},
					3: sql.Null[float64]{V: maxVal, Valid: true},
					4: "warning",
				},
			},
		},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := context.Background()
	tenantID := uuid.New()
	patientID := uuid.New()

	vitals := map[string]float64{"pulse_bpm": 130.0}
	err := svc.evaluateAlarms(ctx, tenantID, patientID, vitals)
	if err != nil {
		t.Fatalf("evaluateAlarms() error = %v", err)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected alarm insert to be executed")
	}
}

func TestEvaluateAlarms_NoBreach(t *testing.T) {
	thresholdID := uuid.New()
	minVal := 90.0
	fakeDB := &fakeQueryExecutor{
		rows: &fakeRows{
			data: []map[int]any{
				{
					0: thresholdID,
					1: "oxygen_saturation_pct",
					2: sql.Null[float64]{V: minVal, Valid: true},
					3: sql.Null[float64]{Valid: false},
					4: "critical",
				},
			},
		},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := context.Background()
	tenantID := uuid.New()
	patientID := uuid.New()

	vitals := map[string]float64{"oxygen_saturation_pct": 95.0}
	err := svc.evaluateAlarms(ctx, tenantID, patientID, vitals)
	if err != nil {
		t.Fatalf("evaluateAlarms() error = %v", err)
	}
	if fakeDB.execQuery != "" {
		t.Error("expected no alarm insert for normal vital")
	}
}

func TestEvaluateAlarmsForVital_Breach(t *testing.T) {
	thresholdID := uuid.New()
	minVal := 36.0
	fakeDB := &fakeQueryExecutor{
		rows: &fakeRows{
			data: []map[int]any{
				{
					0: thresholdID,
					1: sql.Null[float64]{V: minVal, Valid: true},
					2: sql.Null[float64]{Valid: false},
					3: "warning",
				},
			},
		},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := context.Background()
	tenantID := uuid.New()
	patientID := uuid.New()

	err := svc.EvaluateAlarmsForVital(ctx, tenantID, patientID, "temperature_c", 34.5)
	if err != nil {
		t.Fatalf("EvaluateAlarmsForVital() error = %v", err)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected alarm insert to be executed")
	}
}
