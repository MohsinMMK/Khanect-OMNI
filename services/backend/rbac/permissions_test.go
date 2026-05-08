package rbac

import (
	"slices"
	"testing"
)

func TestGetPermissionInfo_AllPermissions(t *testing.T) {
	seen := make(map[Permission]struct{})
	for _, perms := range PermissionMatrix {
		for _, perm := range perms {
			if _, ok := seen[perm]; ok {
				continue
			}
			seen[perm] = struct{}{}
			info := GetPermissionInfo(perm)
			if info.DisplayName == "" {
				t.Errorf("GetPermissionInfo(%q): DisplayName empty", perm)
			}
			if info.Category == "" {
				t.Errorf("GetPermissionInfo(%q): Category empty", perm)
			}
		}
	}
}

func TestGetPermissionInfo_Unknown(t *testing.T) {
	info := GetPermissionInfo("unknown:permission")
	if info.DisplayName != "" {
		t.Errorf("expected empty DisplayName, got %q", info.DisplayName)
	}
	if info.Description != "" {
		t.Errorf("expected empty Description, got %q", info.Description)
	}
	if info.Category != "" {
		t.Errorf("expected empty Category, got %q", info.Category)
	}
	if info.Scope != "tenant" {
		t.Errorf("expected default Scope 'tenant', got %q", info.Scope)
	}
}

func TestGetPermissionGroups_Consistency(t *testing.T) {
	groups := GetPermissionGroups()

	// Build set of all permissions declared in the matrix.
	matrixPerms := make(map[Permission]struct{})
	for _, perms := range PermissionMatrix {
		for _, perm := range perms {
			matrixPerms[perm] = struct{}{}
		}
	}

	for _, g := range groups {
		seen := make(map[Permission]struct{})
		for _, perm := range g.Permissions {
			if _, ok := seen[perm]; ok {
				t.Errorf("group %q contains duplicate permission %q", g.Name, perm)
				continue
			}
			seen[perm] = struct{}{}
			if _, ok := matrixPerms[perm]; !ok {
				t.Errorf("group %q contains permission %q not found in PermissionMatrix", g.Name, perm)
			}
		}
	}
}

func TestPermissionMatrix_RoleCompleteness(t *testing.T) {
	for _, role := range AllRoles() {
		perms, ok := PermissionMatrix[role]
		if !ok {
			t.Errorf("role %q missing from PermissionMatrix", role)
			continue
		}
		if perms == nil {
			t.Errorf("role %q has nil permissions slice", role)
		}
	}

	// RoleUnknown should not have a matrix entry or should have empty slice.
	perms, ok := PermissionMatrix[RoleUnknown]
	if ok && len(perms) > 0 {
		t.Errorf("RoleUnknown should have empty permissions, got %d", len(perms))
	}
}

func TestHasPermission_Matrix(t *testing.T) {
	tests := []struct {
		name       string
		role       Role
		permission Permission
		want       bool
	}{
		{"patient has patient:view", RolePatient, PermPatientView, true},
		{"patient lacks patient:delete", RolePatient, PermPatientDelete, false},
		{"admin has patient:delete", RoleAdmin, PermPatientDelete, true},
		{"superadmin has system:admin", RoleSuperAdmin, PermSystemAdmin, true},
		{"admin lacks system:admin", RoleAdmin, PermSystemAdmin, false},
		{"unknown role returns false", RoleUnknown, PermPatientView, false},
		{"unknown role with unknown perm returns false", RoleUnknown, "perm:unknown", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := HasPermission(tt.role, tt.permission)
			if got != tt.want {
				t.Errorf("HasPermission(%q, %q) = %v, want %v", tt.role, tt.permission, got, tt.want)
			}
		})
	}
}

func TestGetPermissionsForRole(t *testing.T) {
	tests := []struct {
		name string
		role Role
		want []Permission
	}{
		{
			name: "patient",
			role: RolePatient,
			want: []Permission{
				PermPatientView, PermAppointmentView, PermAppointmentCreate,
				PermAppointmentUpdate, PermRecordView, PermPrescriptionView,
				PermLabView, PermBillingView, PermDocumentView,
			},
		},
		{
			name: "facilities",
			role: RoleFacilities,
			want: []Permission{
				PermTaskView, PermTaskCreate, PermTaskUpdate, PermTaskAssign,
				PermTaskComplete, PermShiftView, PermShiftCreate, PermShiftUpdate,
				PermShiftClock, PermSettingsView, PermWardView, PermBedView, PermBedUpdate,
			},
		},
		{
			name: "unknown role returns nil",
			role: RoleUnknown,
			want: nil,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := GetPermissionsForRole(tt.role)
			if tt.want == nil {
				if len(got) > 0 {
					t.Errorf("GetPermissionsForRole(%q) = %v, want nil/empty", tt.role, got)
				}
				return
			}
			if !slices.Equal(got, tt.want) {
				t.Errorf("GetPermissionsForRole(%q) = %v, want %v", tt.role, got, tt.want)
			}
		})
	}
}
