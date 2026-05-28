package patients

import (
	"context"
	"testing"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/idempotency"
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
	if _, err := dbPatients.Exec(ctx, "SELECT set_config('app.current_tenant', $1, false)", tenantID); err != nil {
		panic(err)
	}
	return ctx
}

func setTestTenant(t *testing.T, ctx context.Context, tenantID string) {
	t.Helper()
	if _, err := dbPatients.Exec(ctx, "SELECT set_config('app.current_tenant', $1, false)", tenantID); err != nil {
		t.Fatalf("set test tenant: %v", err)
	}
}

func mustCreatePatient(t *testing.T, svc *Service, ctx context.Context, firstName, lastName, phone, gender string) *Patient {
	t.Helper()
	// Ensure unique idempotency key to avoid duplicate constraint violations
	if _, ok := idempotency.KeyFrom(ctx); !ok {
		ctx = idempotency.WithKey(ctx, uuid.New().String())
	}
	req := &CreatePatientRequest{
		FirstName: firstName,
		LastName:  lastName,
		Phone:     phone,
		Gender:    gender,
	}
	p, err := svc.CreatePatient(ctx, req)
	if err != nil {
		t.Fatalf("CreatePatient() error = %v", err)
	}
	return p
}

func TestCreatePatient_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	email := "john@example.com"
	abha := "ABHA123456"
	req := &CreatePatientRequest{
		ABHANumber: &abha,
		FirstName:  "John",
		LastName:   "Doe",
		Gender:     "male",
		Phone:      "+911234567890",
		Email:      &email,
		Address: &Address{
			Street:     "123 Main St",
			City:       "Hyderabad",
			State:      "Telangana",
			PostalCode: "500001",
			Country:    "India",
		},
		EmergencyContact: &EmergencyContact{
			Name:         "Jane Doe",
			Relationship: "spouse",
			Phone:        "+919876543210",
		},
		BloodGroup: strPtr("O+"),
		Allergies:  []string{"penicillin", "peanuts"},
	}

	p, err := svc.CreatePatient(ctx, req)
	if err != nil {
		t.Fatalf("CreatePatient() error = %v", err)
	}
	if p == nil {
		t.Fatal("expected patient")
	}
	if p.TenantID.String() != tenantID {
		t.Errorf("tenant_id = %v, want %v", p.TenantID, tenantID)
	}
	if p.FirstName != "John" {
		t.Errorf("first_name = %v, want John", p.FirstName)
	}
	if p.LastName != "Doe" {
		t.Errorf("last_name = %v, want Doe", p.LastName)
	}
	if p.Phone != "+911234567890" {
		t.Errorf("phone = %v, want +911234567890", p.Phone)
	}
	if p.Gender != "male" {
		t.Errorf("gender = %v, want male", p.Gender)
	}
	if p.ABHANumber == nil || *p.ABHANumber != "ABHA123456" {
		t.Errorf("abha_number = %v, want ABHA123456", p.ABHANumber)
	}
	if !p.IsActive {
		t.Error("expected is_active = true")
	}
}

func TestCreatePatient_ValidationError(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	cases := []struct {
		name string
		req  *CreatePatientRequest
	}{
		{
			name: "missing first name",
			req:  &CreatePatientRequest{LastName: "Doe", Phone: "+911234567890", Gender: "male"},
		},
		{
			name: "missing last name",
			req:  &CreatePatientRequest{FirstName: "John", Phone: "+911234567890", Gender: "male"},
		},
		{
			name: "missing phone",
			req:  &CreatePatientRequest{FirstName: "John", LastName: "Doe", Gender: "male"},
		},
		{
			name: "missing gender",
			req:  &CreatePatientRequest{FirstName: "John", LastName: "Doe", Phone: "+911234567890"},
		},
		{
			name: "invalid gender",
			req:  &CreatePatientRequest{FirstName: "John", LastName: "Doe", Phone: "+911234567890", Gender: "invalid"},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			_, err := svc.CreatePatient(ctx, tc.req)
			if err == nil {
				t.Fatal("expected error")
			}
			if e, ok := err.(*errs.Error); !ok || e.Code != errs.InvalidArgument {
				t.Errorf("expected InvalidArgument, got %v", err)
			}
		})
	}
}

func TestCreatePatient_IdempotencyKey(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	// Set idempotency key in context (must be a valid UUID)
	key := uuid.New().String()
	ctx = idempotency.WithKey(ctx, key)

	req := &CreatePatientRequest{
		FirstName: "John",
		LastName:  "Doe",
		Phone:     "+911234567890",
		Gender:    "male",
	}

	// First call creates patient
	p1, err := svc.CreatePatient(ctx, req)
	if err != nil {
		t.Fatalf("CreatePatient() first call error = %v", err)
	}

	// Second call with same key returns existing patient
	ctx2 := idempotency.WithKey(testContext(tenantID, uuid.New().String()), key)
	// Also need a unique key for the second test context to avoid collision on empty key
	// but since we're setting the same key, it will be reused
	p2, err := svc.CreatePatient(ctx2, req)
	if err != nil {
		t.Fatalf("CreatePatient() second call error = %v", err)
	}
	if p2.ID != p1.ID {
		t.Errorf("expected same patient ID, got %v and %v", p1.ID, p2.ID)
	}
}

func TestGetPatient_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created := mustCreatePatient(t, svc, ctx, "Jane", "Smith", "+919876543210", "female")

	fetched, err := svc.GetPatient(ctx, created.ID.String())
	if err != nil {
		t.Fatalf("GetPatient() error = %v", err)
	}
	if fetched.ID != created.ID {
		t.Errorf("id = %v, want %v", fetched.ID, created.ID)
	}
	if fetched.FirstName != "Jane" {
		t.Errorf("first_name = %v, want Jane", fetched.FirstName)
	}
}

func TestGetPatient_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.GetPatient(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestGetPatient_InvalidID(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.GetPatient(ctx, "not-a-uuid")
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

func TestGetPatient_WrongTenant(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenant1 := uuid.New().String()
	tenant2 := uuid.New().String()
	ctx1 := testContext(tenant1, uuid.New().String())

	created := mustCreatePatient(t, svc, ctx1, "Alice", "Wonder", "+911111111111", "female")

	// Try to fetch from wrong tenant
	ctx2 := testContext(tenant2, uuid.New().String())
	_, err = svc.GetPatient(ctx2, created.ID.String())
	if err == nil {
		t.Fatal("expected error for wrong tenant")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestUpdatePatient_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created := mustCreatePatient(t, svc, ctx, "Bob", "Builder", "+912222222222", "male")

	newPhone := "+913333333333"
	req := &UpdatePatientRequest{
		FirstName: created.FirstName,
		LastName:  created.LastName,
		Phone:     newPhone,
		Gender:    created.Gender,
	}

	updated, err := svc.UpdatePatient(ctx, created.ID.String(), req)
	if err != nil {
		t.Fatalf("UpdatePatient() error = %v", err)
	}
	if updated.Phone != newPhone {
		t.Errorf("phone = %v, want %v", updated.Phone, newPhone)
	}
	if updated.FirstName != created.FirstName {
		t.Errorf("first_name changed unexpectedly")
	}
}

func TestUpdatePatient_SensitiveChange(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created := mustCreatePatient(t, svc, ctx, "Charlie", "Chaplin", "+914444444444", "male")

	req := &UpdatePatientRequest{
		FirstName: "Charles",
		LastName:  created.LastName,
		Phone:     created.Phone,
		Gender:    created.Gender,
	}

	updated, err := svc.UpdatePatient(ctx, created.ID.String(), req)
	if err != nil {
		t.Fatalf("UpdatePatient() error = %v", err)
	}
	if updated.FirstName != "Charles" {
		t.Errorf("first_name = %v, want Charles", updated.FirstName)
	}
}

func TestUpdatePatient_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	req := &UpdatePatientRequest{
		FirstName: "Ghost",
		LastName:  "Patient",
		Phone:     "+915555555555",
		Gender:    "unknown",
	}

	_, err = svc.UpdatePatient(ctx, uuid.New().String(), req)
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestListPatients_Empty(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	resp, err := svc.ListPatients(ctx, &PatientSearchCriteria{})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 0 {
		t.Errorf("len(patients) = %d, want 0", len(resp.Patients))
	}
	if resp.Total != 0 {
		t.Errorf("total = %d, want 0", resp.Total)
	}
}

func TestListPatients_Search(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	mustCreatePatient(t, svc, ctx, "David", "Beckham", "+916666666666", "male")
	mustCreatePatient(t, svc, ctx, "Victoria", "Beckham", "+917777777777", "female")
	mustCreatePatient(t, svc, ctx, "Elton", "John", "+918888888888", "male")

	// Search by first name
	resp, err := svc.ListPatients(ctx, &PatientSearchCriteria{Query: "David"})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 1 {
		t.Errorf("len(patients) = %d, want 1", len(resp.Patients))
	}
	if resp.Patients[0].FirstName != "David" {
		t.Errorf("first_name = %v, want David", resp.Patients[0].FirstName)
	}

	// Search by last name
	resp, err = svc.ListPatients(ctx, &PatientSearchCriteria{Query: "Beckham"})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 2 {
		t.Errorf("len(patients) = %d, want 2", len(resp.Patients))
	}
}

func TestListPatients_PhoneFilter(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	mustCreatePatient(t, svc, ctx, "Frank", "Sinatra", "+919999999999", "male")
	mustCreatePatient(t, svc, ctx, "Dean", "Martin", "+911010101010", "male")

	resp, err := svc.ListPatients(ctx, &PatientSearchCriteria{Phone: "+919999999999"})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 1 {
		t.Errorf("len(patients) = %d, want 1", len(resp.Patients))
	}
	if resp.Patients[0].FirstName != "Frank" {
		t.Errorf("first_name = %v, want Frank", resp.Patients[0].FirstName)
	}
}

func TestListPatients_Pagination(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	mustCreatePatient(t, svc, ctx, "A", "Z", "+911111111111", "male")
	mustCreatePatient(t, svc, ctx, "B", "Y", "+912222222222", "male")
	mustCreatePatient(t, svc, ctx, "C", "X", "+913333333333", "male")

	resp, err := svc.ListPatients(ctx, &PatientSearchCriteria{Limit: 2, Offset: 0})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 2 {
		t.Errorf("len(patients) = %d, want 2", len(resp.Patients))
	}
	if resp.Total != 3 {
		t.Errorf("total = %d, want 3", resp.Total)
	}
	if resp.Limit != 2 {
		t.Errorf("limit = %d, want 2", resp.Limit)
	}

	resp, err = svc.ListPatients(ctx, &PatientSearchCriteria{Limit: 2, Offset: 2})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 1 {
		t.Errorf("len(patients) = %d, want 1", len(resp.Patients))
	}
}

func TestListPatients_TenantIsolation(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenant1 := uuid.New().String()
	tenant2 := uuid.New().String()
	ctx1 := testContext(tenant1, uuid.New().String())
	mustCreatePatient(t, svc, ctx1, "Tenant1", "Patient", "+911111111111", "male")

	ctx2 := testContext(tenant2, uuid.New().String())
	mustCreatePatient(t, svc, ctx2, "Tenant2", "Patient", "+912222222222", "female")

	setTestTenant(t, ctx1, tenant1)
	resp, err := svc.ListPatients(ctx1, &PatientSearchCriteria{})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 1 {
		t.Errorf("len(patients) = %d, want 1", len(resp.Patients))
	}
	if resp.Patients[0].FirstName != "Tenant1" {
		t.Errorf("first_name = %v, want Tenant1", resp.Patients[0].FirstName)
	}
	if resp.Total != 1 {
		t.Errorf("total = %d, want 1", resp.Total)
	}
}

func TestListPatients_ABHANumberFilter(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	abha1 := "ABHA-001"
	abha2 := "ABHA-002"
	req1 := &CreatePatientRequest{ABHANumber: &abha1, FirstName: "One", LastName: "Test", Phone: "+911111111111", Gender: "male"}
	req2 := &CreatePatientRequest{ABHANumber: &abha2, FirstName: "Two", LastName: "Test", Phone: "+912222222222", Gender: "female"}

	ctx1 := idempotency.WithKey(ctx, uuid.New().String())
	ctx2 := idempotency.WithKey(ctx, uuid.New().String())
	_, err = svc.CreatePatient(ctx1, req1)
	if err != nil {
		t.Fatalf("CreatePatient() error = %v", err)
	}
	_, err = svc.CreatePatient(ctx2, req2)
	if err != nil {
		t.Fatalf("CreatePatient() error = %v", err)
	}

	resp, err := svc.ListPatients(ctx, &PatientSearchCriteria{ABHANumber: "ABHA-001"})
	if err != nil {
		t.Fatalf("ListPatients() error = %v", err)
	}
	if len(resp.Patients) != 1 {
		t.Errorf("len(patients) = %d, want 1", len(resp.Patients))
	}
	if resp.Patients[0].FirstName != "One" {
		t.Errorf("first_name = %v, want One", resp.Patients[0].FirstName)
	}
}
