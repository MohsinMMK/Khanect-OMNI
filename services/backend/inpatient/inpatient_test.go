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

func setTestTenant(t *testing.T, ctx context.Context, db dbQueryExecutor, tenantID string) {
	t.Helper()
	_, err := db.Exec(ctx, "SELECT set_config('app.current_tenant', $1, false)", tenantID)
	if err != nil {
		t.Fatalf("set test tenant: %v", err)
	}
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
	setTestTenant(t, ctx, svc.db, tenantID)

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
	setTestTenant(t, ctx, svc.db, tenantID)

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
	var dischargedAt any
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

func TestGetWard_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	adminCtx := testContext(tenantID, uuid.New().String(), "admin")
	ctx := testContext(tenantID, uuid.New().String(), "provider")

	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Get Ward", Floor: strPtr("3rd")})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	wardID := wardResp.Data.ID

	// Add a bed
	bedID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedID, tenantID, wardID, "201", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	resp, err := svc.GetWard(ctx, wardID.String())
	if err != nil {
		t.Fatalf("GetWard() error = %v", err)
	}
	if resp.Data == nil {
		t.Fatal("expected ward data")
	}
	if resp.Data.Ward.ID != wardID {
		t.Errorf("ward id = %v, want %v", resp.Data.Ward.ID, wardID)
	}
	if resp.Data.Ward.Name != "Get Ward" {
		t.Errorf("ward name = %v, want Get Ward", resp.Data.Ward.Name)
	}
	if len(resp.Data.Beds) != 1 {
		t.Errorf("bed count = %d, want 1", len(resp.Data.Beds))
	}
	if resp.Data.Available != 1 {
		t.Errorf("available = %d, want 1", resp.Data.Available)
	}
	if resp.Data.Occupied != 0 {
		t.Errorf("occupied = %d, want 0", resp.Data.Occupied)
	}
}

func TestGetWard_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String(), "provider")

	_, err = svc.GetWard(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestUpdateWard_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	adminCtx := testContext(tenantID, uuid.New().String(), "admin")
	ctx := testContext(tenantID, uuid.New().String(), "admin")

	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Update Ward"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	wardID := wardResp.Data.ID

	updated, err := svc.UpdateWard(ctx, wardID.String(), &UpdateWardRequest{Name: "Updated Name", Floor: strPtr("4th")})
	if err != nil {
		t.Fatalf("UpdateWard() error = %v", err)
	}
	if updated.Data.Name != "Updated Name" {
		t.Errorf("name = %v, want Updated Name", updated.Data.Name)
	}
	if updated.Data.Floor == nil || *updated.Data.Floor != "4th" {
		t.Errorf("floor = %v, want 4th", updated.Data.Floor)
	}
}

func TestDeleteWard_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	adminCtx := testContext(tenantID, uuid.New().String(), "admin")
	ctx := testContext(tenantID, uuid.New().String(), "admin")

	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Delete Ward"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	wardID := wardResp.Data.ID

	// Add a bed that should cascade
	bedID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedID, tenantID, wardID, "301", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	err = svc.DeleteWard(ctx, wardID.String())
	if err != nil {
		t.Fatalf("DeleteWard() error = %v", err)
	}

	// Verify ward is gone
	var count int
	err = svc.db.QueryRow(ctx, `SELECT COUNT(*) FROM wards WHERE id = $1`, wardID).Scan(&count)
	if err != nil {
		t.Fatalf("failed to query ward: %v", err)
	}
	if count != 0 {
		t.Errorf("ward count = %d, want 0", count)
	}

	// Verify bed is also gone (cascade)
	err = svc.db.QueryRow(ctx, `SELECT COUNT(*) FROM beds WHERE id = $1`, bedID).Scan(&count)
	if err != nil {
		t.Fatalf("failed to query bed: %v", err)
	}
	if count != 0 {
		t.Errorf("bed count = %d, want 0", count)
	}
}

func TestListBeds_FilterByWard(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	adminCtx := testContext(tenantID, uuid.New().String(), "admin")
	ctx := testContext(tenantID, uuid.New().String(), "facilities")

	ward1Resp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Ward 1"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}
	ward2Resp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Ward 2"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}

	// Insert beds
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, uuid.New(), tenantID, ward1Resp.Data.ID, "A1", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, uuid.New(), tenantID, ward2Resp.Data.ID, "B1", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	// Filter by ward1
	resp, err := svc.ListBeds(ctx, &BedListCriteria{WardID: ward1Resp.Data.ID.String()})
	if err != nil {
		t.Fatalf("ListBeds() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Errorf("bed count = %d, want 1", len(resp.Data))
	}
	if resp.Data[0].BedNumber != "A1" {
		t.Errorf("bed number = %v, want A1", resp.Data[0].BedNumber)
	}
}

func TestUpdateBedStatus_DirectToOccupied(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	adminCtx := testContext(tenantID, uuid.New().String(), "admin")
	ctx := testContext(tenantID, uuid.New().String(), "facilities")

	wardResp, err := svc.CreateWard(adminCtx, &CreateWardRequest{Name: "Status Ward 2"})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}

	bedID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedID, tenantID, wardResp.Data.ID, "401", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	_, err = svc.UpdateBedStatus(ctx, bedID.String(), &UpdateBedStatusRequest{Status: BedStatusOccupied})
	if err == nil {
		t.Fatal("expected error for direct transition to occupied")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

func TestAdmitPatient_RBACDenied(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String(), "patient")

	_, err = svc.AdmitPatient(ctx, &AdmitPatientRequest{
		PatientID:          uuid.New(),
		WardID:             uuid.New(),
		BedID:              uuid.New(),
		AdmissionDiagnosis: "Flu",
		ExpectedStayDays:   3,
	})
	if err == nil {
		t.Fatal("expected error for patient role")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Errorf("expected PermissionDenied, got %v", err)
	}
}

func TestDischargePatient_RBACDenied(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String(), "patient")

	_, err = svc.DischargePatient(ctx, uuid.New().String(), &DischargePatientRequest{
		DischargeDiagnosis: "Recovered",
	})
	if err == nil {
		t.Fatal("expected error for patient role")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Errorf("expected PermissionDenied, got %v", err)
	}
}

func strPtr(s string) *string {
	return &s
}

// ================== Missing-Tenant & Safety Tests ==================

func TestCreateWard_MissingTenant(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	// Authenticated user without a tenant: the tenant is derived from the
	// user, so there is none to use.
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID: uuid.New().String(),
		Role:   "admin",
	})

	req := &CreateWardRequest{Name: "Test Ward", Floor: strPtr("2nd")}
	_, err = svc.CreateWard(ctx, req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Errorf("expected PermissionDenied, got %v", err)
	}
}

func TestDischargePatient_AlreadyDischarged(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID, "admin")
	setTestTenant(t, ctx, svc.db, tenantID)

	// Create ward and bed
	wardResp, err := svc.CreateWard(ctx, &CreateWardRequest{Name: "Test Ward", Floor: strPtr("2nd")})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}

	wardID := wardResp.Data.ID
	bedUUID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedUUID, tenantID, wardID, "101", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	patientID := uuid.New()
	admitResp, err := svc.AdmitPatient(ctx, &AdmitPatientRequest{
		PatientID:          patientID,
		WardID:             wardID,
		BedID:              bedUUID,
		AdmissionDiagnosis: "Test admission",
		ExpectedStayDays:   1,
	})
	if err != nil {
		t.Fatalf("AdmitPatient() error = %v", err)
	}

	// First discharge should succeed
	_, err = svc.DischargePatient(ctx, admitResp.Data.ID.String(), &DischargePatientRequest{
		DischargeDiagnosis: "Recovered",
	})
	if err != nil {
		t.Fatalf("first DischargePatient() error = %v", err)
	}

	// Second discharge should fail
	_, err = svc.DischargePatient(ctx, admitResp.Data.ID.String(), &DischargePatientRequest{
		DischargeDiagnosis: "Recovered",
	})
	if err == nil {
		t.Fatal("expected error for already-discharged patient")
	}
}

func TestUpdateBedStatus_BedNotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String(), "admin")

	_, err = svc.UpdateBedStatus(ctx, uuid.New().String(), &UpdateBedStatusRequest{Status: "maintenance"})
	if err == nil {
		t.Fatal("expected error for bed not found")
	}
}

func TestUpdateBedStatus_OccupiedBedBlocked(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID, "admin")
	setTestTenant(t, ctx, svc.db, tenantID)

	// Create ward and bed
	wardResp, err := svc.CreateWard(ctx, &CreateWardRequest{Name: "Test Ward", Floor: strPtr("2nd")})
	if err != nil {
		t.Fatalf("CreateWard() error = %v", err)
	}

	wardID := wardResp.Data.ID
	bedUUID := uuid.New()
	_, err = svc.db.Exec(ctx, `INSERT INTO beds (id, tenant_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4, $5)`, bedUUID, tenantID, wardID, "101", BedStatusAvailable)
	if err != nil {
		t.Fatalf("failed to insert bed: %v", err)
	}

	// Admit patient to make bed occupied
	_, err = svc.AdmitPatient(ctx, &AdmitPatientRequest{
		PatientID:          uuid.New(),
		WardID:             wardID,
		BedID:              bedUUID,
		AdmissionDiagnosis: "Test admission",
		ExpectedStayDays:   1,
	})
	if err != nil {
		t.Fatalf("AdmitPatient() error = %v", err)
	}

	// Try to set occupied bed to maintenance directly — should be blocked
	_, err = svc.UpdateBedStatus(ctx, bedUUID.String(), &UpdateBedStatusRequest{Status: "maintenance"})
	if err == nil {
		t.Fatal("expected error when changing occupied bed status")
	}
}
