package inpatient

import (
	"context"
	"testing"

	"encore.dev/beta/errs"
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

func TestCreateWard(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID, "admin")

	req := &CreateWardRequest{Name: "Test Ward", Floor: strPtr("2nd")}
	resp, err := svc.CreateWard(ctx, req)
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected ward response")
	}
	if resp.Data.Name != req.Name {
		t.Errorf("Name = %v, want %v", resp.Data.Name, req.Name)
	}

	// Verify DB row exists
	var count int
	err = svc.db.QueryRow(ctx, `SELECT COUNT(*) FROM wards WHERE id = $1 AND tenant_id = $2`, resp.Data.ID, tenantID).Scan(&count)
	if err != nil {
		t.Fatalf("failed to query ward: %v", err)
	}
	if count != 1 {
		t.Errorf("ward count = %d, want 1", count)
	}
}

func TestListWardsSeedsDefaults(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID, "admin")

	resp, err := svc.ListWards(ctx)
	if err != nil {
		t.Fatalf("ListWards() error = %v", err)
	}
	if resp == nil {
		t.Fatal("expected ward list response")
	}
	if len(resp.Data) != 5 {
		t.Fatalf("ward count = %d, want 5", len(resp.Data))
	}

	expected := map[string]int{
		"ICU":            10,
		"General Ward":   20,
		"Emergency":      8,
		"Private Room":   5,
		"Pediatric Ward": 12,
	}

	for _, w := range resp.Data {
		wantBeds, ok := expected[w.Name]
		if !ok {
			t.Errorf("unexpected ward name: %s", w.Name)
			continue
		}
		if len(w.Beds) != wantBeds {
			t.Errorf("%s bed count = %d, want %d", w.Name, len(w.Beds), wantBeds)
		}
		if w.Available != wantBeds {
			t.Errorf("%s available count = %d, want %d", w.Name, w.Available, wantBeds)
		}
		if w.Occupied != 0 {
			t.Errorf("%s occupied count = %d, want 0", w.Name, w.Occupied)
		}
	}
}

func TestAdmitPatient(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	patientID := uuid.New()
	adminCtx := testContext(tenantID, userID, "admin")
	ctx := testContext(tenantID, userID, "provider")

	// Create ward and bed
	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Admit Ward"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	wardID := wardResp.Data.ID

	bedID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedID, tenantID, wardID, "101", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	req := &AdmitPatientRequest{
		PatientID:          patientID,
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

	// Verify bed status is occupied and patient_id is set
	var status string
	var bedPatientID uuid.UUID
	err = svc.db.QueryRow(ctx, `SELECT status, patient_id FROM beds WHERE id = $1`, bedID).Scan(&status, &bedPatientID)
	if err != nil {
		t.Fatalf("failed to query bed: %v", err)
	}
	if status != string(BedStatusOccupied) {
		t.Errorf("bed status = %v, want %v", status, BedStatusOccupied)
	}
	if bedPatientID != patientID {
		t.Errorf("bed patient_id = %v, want %v", bedPatientID, patientID)
	}
}

func TestAdmitPatient_OccupiedBedFails(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	patientID := uuid.New()
	otherPatientID := uuid.New()
	adminCtx := testContext(tenantID, userID, "admin")
	ctx := testContext(tenantID, userID, "provider")

	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Occupied Ward"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	wardID := wardResp.Data.ID

	bedID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status, patient_id) VALUES ($1, $2, $3, $4, $5, $6)`, bedID, tenantID, wardID, "102", BedStatusOccupied, otherPatientID)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	req := &AdmitPatientRequest{
		PatientID:          patientID,
		WardID:             wardID,
		BedID:              bedID,
		AdmissionDiagnosis: "Flu",
		ExpectedStayDays:   3,
	}
	_, err = svc.AdmitPatient(ctx, req)
	if err == nil {
		t.Fatal("expected error for occupied bed")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument error, got %T: %v", err, err)
	}
}

func TestDischargePatient(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	patientID := uuid.New()
	adminCtx := testContext(tenantID, userID, "admin")
	ctx := testContext(tenantID, userID, "provider")

	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Discharge Ward"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	wardID := wardResp.Data.ID

	bedID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedID, tenantID, wardID, "103", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	// Admit patient
	admitResp, err := svc.AdmitPatient(ctx, &AdmitPatientRequest{
		PatientID:          patientID,
		WardID:             wardID,
		BedID:              bedID,
		AdmissionDiagnosis: "Asthma",
		ExpectedStayDays:   2,
	})
	if err != nil {
		t.Fatalf("AdmitPatient() error = %v", err)
	}
	admissionID := admitResp.Data.ID

	// Discharge patient
	dischargeResp, err := svc.DischargePatient(ctx, admissionID.String(), &DischargePatientRequest{
		DischargeDiagnosis:   "Recovered",
		DischargeNotes:       strPtr("Patient fully recovered"),
		FollowUpInstructions: strPtr("Continue inhalers"),
	})
	if err != nil {
		t.Fatalf("DischargePatient() error = %v", err)
	}
	if dischargeResp == nil || dischargeResp.Data == nil {
		t.Fatal("expected discharge summary response")
	}

	// Verify bed status is cleaning and patient_id is NULL
	var status string
	var bedPatientID *uuid.UUID
	err = svc.db.QueryRow(ctx, `SELECT status, patient_id FROM beds WHERE id = $1`, bedID).Scan(&status, &bedPatientID)
	if err != nil {
		t.Fatalf("failed to query bed: %v", err)
	}
	if status != string(BedStatusCleaning) {
		t.Errorf("bed status = %v, want %v", status, BedStatusCleaning)
	}
	if bedPatientID != nil {
		t.Errorf("bed patient_id = %v, want nil", bedPatientID)
	}

	// Verify admission discharged_at is set
	var dischargedAt interface{}
	err = svc.db.QueryRow(ctx, `SELECT discharged_at FROM admissions WHERE id = $1`, admissionID).Scan(&dischargedAt)
	if err != nil {
		t.Fatalf("failed to query admission: %v", err)
	}
	if dischargedAt == nil {
		t.Error("expected discharged_at to be set")
	}
}

func TestUpdateBedStatus(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	adminCtx := testContext(tenantID, userID, "admin")
	ctx := testContext(tenantID, userID, "facilities")

	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Status Ward"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	wardID := wardResp.Data.ID

	bedID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedID, tenantID, wardID, "104", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	// available -> maintenance
	resp, err := svc.UpdateBedStatus(ctx, bedID.String(), &UpdateBedStatusRequest{Status: BedStatusMaintenance})
	if err != nil {
		t.Fatalf("UpdateBedStatus() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected bed response")
	}
	if resp.Data.Status != BedStatusMaintenance {
		t.Errorf("status = %v, want %v", resp.Data.Status, BedStatusMaintenance)
	}

	// maintenance -> cleaning
	resp, err = svc.UpdateBedStatus(ctx, bedID.String(), &UpdateBedStatusRequest{Status: BedStatusCleaning})
	if err != nil {
		t.Fatalf("UpdateBedStatus() error = %v", err)
	}
	if resp.Data.Status != BedStatusCleaning {
		t.Errorf("status = %v, want %v", resp.Data.Status, BedStatusCleaning)
	}

	// cleaning -> available
	resp, err = svc.UpdateBedStatus(ctx, bedID.String(), &UpdateBedStatusRequest{Status: BedStatusAvailable})
	if err != nil {
		t.Fatalf("UpdateBedStatus() error = %v", err)
	}
	if resp.Data.Status != BedStatusAvailable {
		t.Errorf("status = %v, want %v", resp.Data.Status, BedStatusAvailable)
	}
}

func strPtr(s string) *string {
	return &s
}
