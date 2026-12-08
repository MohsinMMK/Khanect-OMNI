package appointments

import (
	"context"
	"sync"
	"testing"
	"time"

	encauth "encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/internal/dbtest"
	"backend/patients"
)

var mirrorRoleOnce sync.Once

func mirrorProductionRole(t *testing.T) {
	t.Helper()
	var err error
	mirrorRoleOnce.Do(func() { err = dbtest.MirrorProductionRole(context.Background(), dbAppointments) })
	if err != nil {
		t.Fatal(err)
	}
}

func asUser(tenantID, role string) context.Context {
	return asPatient(tenantID, role, "")
}

func asPatient(tenantID, role, patientID string) context.Context {
	id := uuid.NewString()
	return encauth.WithContext(context.Background(), encauth.UID(id), &bauth.UserContext{
		UserID: id, TenantID: tenantID, Role: role, StaffID: id, PatientID: patientID,
	})
}

// These calls go through the Encore runtime (not handler methods with a
// prepared context): the user reaches the service the way EncoreAuthHandler's
// auth data does in production, and the service middleware must run, derive
// the tenant from it and enforce the role.
func TestRuntime_AppointmentsMiddlewareDerivesTenantFromAuthData(t *testing.T) {
	mirrorProductionRole(t)
	tenantA, tenantB := uuid.NewString(), uuid.NewString()

	for _, role := range []string{"provider", "admin"} {
		if _, err := ListAppointments(asUser(tenantA, role), &AppointmentListCriteria{}); err != nil {
			t.Fatalf("%s ListAppointments: %v", role, err)
		}
	}

	// Create in tenant A, then look it up from tenant B.
	appt, err := CreateAppointment(asUser(tenantA, "admin"), &CreateAppointmentRequest{
		PatientID:       uuid.NewString(),
		ProviderID:      uuid.NewString(),
		ScheduledAt:     time.Now().Add(48 * time.Hour).UTC().Truncate(time.Minute),
		DurationMinutes: 30,
	})
	if err != nil {
		t.Fatalf("admin CreateAppointment: %v", err)
	}
	if appt.TenantID.String() != tenantA {
		t.Fatalf("appointment tenant = %s, want %s (from auth data)", appt.TenantID, tenantA)
	}

	if _, err := GetAppointment(asUser(tenantA, "provider"), appt.ID.String()); err != nil {
		t.Fatalf("tenant A GetAppointment: %v", err)
	}
	if _, err := GetAppointment(asUser(tenantB, "admin"), appt.ID.String()); errs.Code(err) != errs.NotFound {
		t.Fatalf("tenant B GetAppointment: %v, want NotFound", err)
	}

	listB, err := ListAppointments(asUser(tenantB, "admin"), &AppointmentListCriteria{})
	if err != nil {
		t.Fatalf("tenant B ListAppointments: %v", err)
	}
	for _, a := range listB.Data {
		if a.ID == appt.ID {
			t.Fatal("tenant B listed a tenant A appointment")
		}
	}
}

func TestRuntime_AppointmentsRejectsUnusableIdentities(t *testing.T) {
	mirrorProductionRole(t)

	cases := map[string]context.Context{
		"no user (system call) has no tenant": context.Background(),
		"user without tenant":                 asUser("", "admin"),
		"unknown role":                        asUser(uuid.NewString(), "authenticated"),
	}
	for name, ctx := range cases {
		t.Run(name, func(t *testing.T) {
			_, err := ListAppointments(ctx, &AppointmentListCriteria{})
			if errs.Code(err) != errs.PermissionDenied {
				t.Fatalf("ListAppointments: %v, want PermissionDenied", err)
			}
		})
	}
}

// A cross-service call carries the caller's identity, and the callee's
// middleware applies its own policy: patients is clinical-only.
func TestRuntime_PropagatedIdentityMeetsCalleePolicy(t *testing.T) {
	tenant := uuid.NewString()

	_, err := patients.ListPatients(asUser(tenant, "patient"), &patients.PatientSearchCriteria{})
	if errs.Code(err) != errs.PermissionDenied {
		t.Fatalf("patient -> patients.ListPatients: %v, want PermissionDenied", err)
	}
	_, err = patients.ListPatients(asUser(tenant, "fulfillment"), &patients.PatientSearchCriteria{})
	if errs.Code(err) != errs.PermissionDenied {
		t.Fatalf("fulfillment -> patients.ListPatients: %v, want PermissionDenied", err)
	}
}

// Patients pass the appointments guard but only see their own appointments,
// identified by the patient_id in their (administrator-controlled) metadata.
func TestRuntime_PatientScopedToOwnAppointments(t *testing.T) {
	mirrorProductionRole(t)
	tenant := uuid.NewString()
	own, other := uuid.NewString(), uuid.NewString()

	for _, patientID := range []string{own, other} {
		if _, err := CreateAppointment(asUser(tenant, "admin"), &CreateAppointmentRequest{
			PatientID:       patientID,
			ProviderID:      uuid.NewString(),
			ScheduledAt:     time.Now().Add(72 * time.Hour).UTC().Truncate(time.Minute),
			DurationMinutes: 15,
		}); err != nil {
			t.Fatalf("CreateAppointment: %v", err)
		}
	}

	patient := asPatient(tenant, "patient", own)
	list, err := ListAppointments(patient, &AppointmentListCriteria{PatientID: own})
	if err != nil {
		t.Fatalf("own appointments: %v", err)
	}
	if len(list.Data) != 1 || list.Data[0].PatientID.String() != own {
		t.Fatalf("own appointments = %+v", list.Data)
	}

	denied := map[string]struct {
		ctx      context.Context
		criteria *AppointmentListCriteria
	}{
		"another patient's id":        {patient, &AppointmentListCriteria{PatientID: other}},
		"no filter":                   {patient, &AppointmentListCriteria{}},
		"patient without a record id": {asPatient(tenant, "patient", ""), &AppointmentListCriteria{PatientID: own}},
	}
	for name, tc := range denied {
		t.Run(name, func(t *testing.T) {
			if _, err := ListAppointments(tc.ctx, tc.criteria); errs.Code(err) != errs.PermissionDenied {
				t.Fatalf("ListAppointments: %v, want PermissionDenied", err)
			}
		})
	}
}
