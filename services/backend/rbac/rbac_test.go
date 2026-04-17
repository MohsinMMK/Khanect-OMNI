// Package rbac provides Role-Based Access Control for the Khanect backend.
package rbac

import (
	"context"
	"testing"
)

// TestRoleConstants verifies all role constants are defined correctly.
func TestRoleConstants(t *testing.T) {
	tests := []struct {
		role     Role
		expected string
	}{
		{RoleAdmin, "admin"},
		{RoleProvider, "provider"},
		{RoleFulfillment, "fulfillment"},
		{RoleFacilities, "facilities"},
		{RolePatient, "patient"},
		{RoleSuperAdmin, "super_admin"},
		{RoleUnknown, "unknown"},
	}

	for _, tt := range tests {
		t.Run(string(tt.role), func(t *testing.T) {
			if string(tt.role) != tt.expected {
				t.Errorf("Role constant %v expected %s, got %s", tt.role, tt.expected, string(tt.role))
			}
		})
	}
}

// TestParseRole verifies role parsing from strings.
func TestParseRole(t *testing.T) {
	tests := []struct {
		input    string
		expected Role
	}{
		{"admin", RoleAdmin},
		{"ADMIN", RoleAdmin},
		{" provider ", RoleProvider},
		{"doctor", RoleProvider},
		{"nurse", RoleProvider},
		{"clinician", RoleProvider},
		{"fulfillment", RoleFulfillment},
		{"pharmacy", RoleFulfillment},
		{"lab", RoleFulfillment},
		{"billing", RoleFulfillment},
		{"facilities", RoleFacilities},
		{"maintenance", RoleFacilities},
		{"housekeeping", RoleFacilities},
		{"patient", RolePatient},
		{"super_admin", RoleSuperAdmin},
		{"superadmin", RoleSuperAdmin},
		{"unknown", RoleUnknown},
		{"", RoleUnknown},
		{"invalid", RoleUnknown},
	}

	for _, tt := range tests {
		t.Run(tt.input, func(t *testing.T) {
			result := ParseRole(tt.input)
			if result != tt.expected {
				t.Errorf("ParseRole(%q) = %v, expected %v", tt.input, result, tt.expected)
			}
		})
	}
}

// TestRoleIsValid verifies role validation.
func TestRoleIsValid(t *testing.T) {
	tests := []struct {
		role     Role
		expected bool
	}{
		{RoleAdmin, true},
		{RoleProvider, true},
		{RoleFulfillment, true},
		{RoleFacilities, true},
		{RolePatient, true},
		{RoleSuperAdmin, true},
		{RoleUnknown, false},
		{Role("invalid"), false},
	}

	for _, tt := range tests {
		t.Run(string(tt.role), func(t *testing.T) {
			if tt.role.IsValid() != tt.expected {
				t.Errorf("Role(%s).IsValid() = %v, expected %v", tt.role, tt.role.IsValid(), tt.expected)
			}
		})
	}
}

// TestRoleHierarchy verifies role hierarchy functions.
func TestRoleHierarchy(t *testing.T) {
	tests := []struct {
		role     Role
		minRole  Role
		expected bool
	}{
		{RoleSuperAdmin, RoleAdmin, true},
		{RoleAdmin, RoleProvider, true},
		{RoleProvider, RolePatient, true},
		{RolePatient, RoleProvider, false},
		{RoleProvider, RoleAdmin, false},
		{RoleFacilities, RolePatient, true},
		{RoleFulfillment, RoleFacilities, true},
	}

	for _, tt := range tests {
		t.Run(tt.role.String()+"_vs_"+tt.minRole.String(), func(t *testing.T) {
			result := tt.role.IsAtLeast(tt.minRole)
			if result != tt.expected {
				t.Errorf("%s.IsAtLeast(%s) = %v, expected %v", tt.role, tt.minRole, result, tt.expected)
			}
		})
	}
}

// TestRoleCategories verifies role category checks.
func TestRoleCategories(t *testing.T) {
	// Test IsStaff
	staffRoles := []Role{RoleAdmin, RoleProvider, RoleFulfillment, RoleFacilities, RoleSuperAdmin}
	for _, role := range staffRoles {
		if !role.IsStaff() {
			t.Errorf("Role %s should be staff", role)
		}
	}
	if RolePatient.IsStaff() {
		t.Error("Patient should not be staff")
	}

	// Test IsClinical
	clinicalRoles := []Role{RoleAdmin, RoleProvider, RoleSuperAdmin}
	for _, role := range clinicalRoles {
		if !role.IsClinical() {
			t.Errorf("Role %s should be clinical", role)
		}
	}
	nonClinicalRoles := []Role{RolePatient, RoleFacilities, RoleFulfillment}
	for _, role := range nonClinicalRoles {
		if role.IsClinical() {
			t.Errorf("Role %s should not be clinical", role)
		}
	}

	// Test IsAdmin
	adminRoles := []Role{RoleAdmin, RoleSuperAdmin}
	for _, role := range adminRoles {
		if !role.IsAdmin() {
			t.Errorf("Role %s should be admin", role)
		}
	}
	nonAdminRoles := []Role{RolePatient, RoleProvider, RoleFacilities, RoleFulfillment}
	for _, role := range nonAdminRoles {
		if role.IsAdmin() {
			t.Errorf("Role %s should not be admin", role)
		}
	}
}

// TestHasPermission verifies permission checking.
func TestHasPermission(t *testing.T) {
	// Super admin should have all permissions
	if !HasPermission(RoleSuperAdmin, PermPatientDelete) {
		t.Error("SuperAdmin should have patient:delete permission")
	}
	if !HasPermission(RoleSuperAdmin, PermSystemAdmin) {
		t.Error("SuperAdmin should have system:admin permission")
	}

	// Admin should have most permissions but not system admin
	if !HasPermission(RoleAdmin, PermPatientDelete) {
		t.Error("Admin should have patient:delete permission")
	}
	if HasPermission(RoleAdmin, PermSystemAdmin) {
		t.Error("Admin should NOT have system:admin permission")
	}

	// Patient should have limited permissions
	if !HasPermission(RolePatient, PermPatientView) {
		t.Error("Patient should have patient:view permission")
	}
	if HasPermission(RolePatient, PermPatientDelete) {
		t.Error("Patient should NOT have patient:delete permission")
	}

	// Provider should have clinical permissions
	if !HasPermission(RoleProvider, PermRecordCreate) {
		t.Error("Provider should have record:create permission")
	}
	if !HasPermission(RoleProvider, PermPrescriptionCreate) {
		t.Error("Provider should have prescription:create permission")
	}
	if HasPermission(RoleProvider, PermBillingProcess) {
		t.Error("Provider should NOT have billing:process permission")
	}

	// Fulfillment should have service permissions
	if !HasPermission(RoleFulfillment, PermBillingProcess) {
		t.Error("Fulfillment should have billing:process permission")
	}
	if !HasPermission(RoleFulfillment, PermPrescriptionFill) {
		t.Error("Fulfillment should have prescription:fill permission")
	}
	if HasPermission(RoleFulfillment, PermRecordCreate) {
		t.Error("Fulfillment should NOT have record:create permission")
	}
}

// TestHasAnyPermission verifies the HasAnyPermission function.
func TestHasAnyPermission(t *testing.T) {
	// Provider should have at least one clinical permission
	if !HasAnyPermission(RoleProvider, PermRecordCreate, PermRecordUpdate, PermRecordDelete) {
		t.Error("Provider should have at least one record permission")
	}

	// Patient should not have any admin permissions
	if HasAnyPermission(RolePatient, PermUserManage, PermTenantManage, PermSystemAdmin) {
		t.Error("Patient should not have any admin permissions")
	}
}

// TestHasAllPermissions verifies the HasAllPermissions function.
func TestHasAllPermissions(t *testing.T) {
	// Admin should have all patient CRUD permissions
	if !HasAllPermissions(RoleAdmin, PermPatientView, PermPatientCreate, PermPatientUpdate, PermPatientDelete) {
		t.Error("Admin should have all patient CRUD permissions")
	}

	// Provider should have view and create but not delete
	if HasAllPermissions(RoleProvider, PermPatientView, PermPatientCreate, PermPatientDelete) {
		t.Error("Provider should NOT have all patient CRUD permissions (missing delete)")
	}
}

// TestChecker verifies the Checker type.
func TestChecker(t *testing.T) {
	checker := NewChecker()

	// Test Check
	result := checker.Check(RoleAdmin, PermPatientCreate)
	if !result.Allowed {
		t.Errorf("Admin should be allowed patient:create, got: %s", result.Reason)
	}

	result = checker.Check(RolePatient, PermPatientDelete)
	if result.Allowed {
		t.Error("Patient should NOT be allowed patient:delete")
	}

	// Super admin bypass
	result = checker.Check(RoleSuperAdmin, Permission("any:permission"))
	if !result.Allowed {
		t.Error("SuperAdmin should bypass all permission checks")
	}

	// Test Require
	err := checker.Require(RoleAdmin, PermPatientCreate)
	if err != nil {
		t.Errorf("Admin should be allowed patient:create: %v", err)
	}

	err = checker.Require(RolePatient, PermPatientDelete)
	if err == nil {
		t.Error("Patient should NOT be allowed patient:delete")
	}
	if !IsRBACError(err) {
		t.Error("Error should be an RBACError")
	}

	// Test RequireAny
	err = checker.RequireAny(RoleProvider, PermPrescriptionCreate, PermBillingProcess)
	if err != nil {
		t.Error("Provider should have at least one of the permissions")
	}

	// Test RequireAll
	err = checker.RequireAll(RoleProvider, PermPatientView, PermPatientCreate)
	if err != nil {
		t.Error("Provider should have both permissions")
	}
}

// TestStrictChecker verifies strict mode behavior.
func TestStrictChecker(t *testing.T) {
	strictChecker := NewStrictChecker()

	// Unknown role in strict mode should fail
	result := strictChecker.Check(RoleUnknown, PermPatientView)
	if result.Allowed {
		t.Error("Unknown role in strict mode should not be allowed any permissions")
	}

	// Non-strict checker allows unknown roles (with no permissions)
	normalChecker := NewChecker()
	result = normalChecker.Check(RoleUnknown, PermPatientView)
	if result.Allowed {
		t.Error("Unknown role should not have patient:view even in non-strict mode")
	}
}

// TestPermissionSet verifies the PermissionSet type.
func TestPermissionSet(t *testing.T) {
	ps := NewPermissionSet(RoleAdmin)

	// Check admin permissions
	if !ps.Has(PermPatientCreate) {
		t.Error("Admin permission set should have patient:create")
	}
	if ps.Has(PermSystemAdmin) {
		t.Error("Admin permission set should NOT have system:admin")
	}

	// Check HasAny
	if !ps.HasAny(PermPatientCreate, PermSystemAdmin) {
		t.Error("Admin should have at least one of the permissions")
	}

	// Check HasAll
	if !ps.HasAll(PermPatientView, PermPatientCreate) {
		t.Error("Admin should have both permissions")
	}
	if ps.HasAll(PermPatientView, PermSystemAdmin) {
		t.Error("Admin should NOT have both permissions (missing system:admin)")
	}

	// Super admin permission set
	superPs := NewPermissionSet(RoleSuperAdmin)
	if !superPs.Has(PermSystemAdmin) {
		t.Error("SuperAdmin permission set should have system:admin")
	}
	// Super admin should have any permission
	if !superPs.Has(Permission("nonexistent:permission")) {
		t.Error("SuperAdmin should have any permission via bypass")
	}
}

// TestContextFunctions verifies context injection and extraction.
func TestContextFunctions(t *testing.T) {
	ctx := context.Background()

	// Test ContextWithRole and GetRoleFromContext
	ctx = ContextWithRole(ctx, RoleProvider)
	role := GetRoleFromContext(ctx)
	if role != RoleProvider {
		t.Errorf("Expected role %s, got %s", RoleProvider, role)
	}

	// Test ContextWithPermissionSet
	ps := NewPermissionSet(RoleAdmin)
	ctx = ContextWithPermissionSet(ctx, ps)
	retrievedPs := GetPermissionSetFromContext(ctx)
	if retrievedPs == nil {
		t.Fatal("PermissionSet should not be nil")
	}
	if !retrievedPs.Has(PermPatientCreate) {
		t.Error("Retrieved permission set should have patient:create")
	}

	// Test ContextWithChecker
	checker := NewChecker()
	ctx = ContextWithChecker(ctx, checker)
	retrievedChecker := GetCheckerFromContext(ctx)
	if retrievedChecker == nil {
		t.Fatal("Checker should not be nil")
	}

	// Test HasPermissionInContext
	ctx = ContextWithRole(context.Background(), RoleAdmin)
	if !HasPermissionInContext(ctx, PermPatientCreate) {
		t.Error("Should have permission in context")
	}
}

// TestResourceAccessChecker verifies resource-level access control.
func TestResourceAccessChecker(t *testing.T) {
	rac := NewResourceAccessChecker()

	// Super admin can access everything
	req := ResourceAccessRequest{
		UserID:     "user-1",
		Role:       RoleSuperAdmin,
		Permission: PermPatientView,
		OwnerID:    "user-2",
	}
	if !rac.CanAccess(req) {
		t.Error("SuperAdmin should be able to access any resource")
	}

	// Patient can only access own resources
	req = ResourceAccessRequest{
		UserID:     "patient-1",
		Role:       RolePatient,
		Permission: PermPatientView,
		OwnerID:    "patient-1",
	}
	if !rac.CanAccess(req) {
		t.Error("Patient should be able to access own resources")
	}

	req = ResourceAccessRequest{
		UserID:     "patient-1",
		Role:       RolePatient,
		Permission: PermPatientView,
		OwnerID:    "patient-2",
	}
	if rac.CanAccess(req) {
		t.Error("Patient should NOT be able to access other patient's resources")
	}
}

// TestRBACError verifies RBAC error handling.
func TestRBACError(t *testing.T) {
	err := &RBACError{
		Permission: PermPatientDelete,
		Role:       RolePatient,
		UserID:     "test-user-id",
		Message:    "permission denied for patient role",
	}

	// Test Error() method
	errStr := err.Error()
	if errStr == "" {
		t.Error("Error string should not be empty")
	}

	// Test IsRBACError
	if !IsRBACError(err) {
		t.Error("Should detect RBACError")
	}
	if IsRBACError(nil) {
		t.Error("Should not detect nil as RBACError")
	}
	if IsRBACError(context.Canceled) {
		t.Error("Should not detect other errors as RBACError")
	}

	// Test GetRBACError
	rbacErr := GetRBACError(err)
	if rbacErr == nil {
		t.Fatal("Should extract RBACError")
	}
	if rbacErr.Role != RolePatient {
		t.Error("Extracted error should have correct role")
	}

	// Test with non-RBAC error
	nilErr := GetRBACError(context.Canceled)
	if nilErr != nil {
		t.Error("Should return nil for non-RBAC error")
	}
}

// TestAllRoles verifies the AllRoles function.
func TestAllRoles(t *testing.T) {
	roles := AllRoles()
	if len(roles) != 6 {
		t.Errorf("Expected 6 roles, got %d", len(roles))
	}

	expectedRoles := map[Role]bool{
		RoleAdmin:       false,
		RoleProvider:    false,
		RoleFulfillment: false,
		RoleFacilities:  false,
		RolePatient:     false,
		RoleSuperAdmin:  false,
	}

	for _, role := range roles {
		if _, exists := expectedRoles[role]; !exists {
			t.Errorf("Unexpected role: %s", role)
		}
		expectedRoles[role] = true
	}

	for role, found := range expectedRoles {
		if !found {
			t.Errorf("Missing role: %s", role)
		}
	}
}

// TestGetRoleInfo verifies role information retrieval.
func TestGetRoleInfo(t *testing.T) {
	info := GetRoleInfo(RoleProvider)
	if info.DisplayName != "Healthcare Provider" {
		t.Errorf("Expected 'Healthcare Provider', got '%s'", info.DisplayName)
	}
	if info.Category != "Clinical" {
		t.Errorf("Expected category 'Clinical', got '%s'", info.Category)
	}

	// Test unknown role
	unknownInfo := GetRoleInfo(RoleUnknown)
	if unknownInfo.DisplayName != "Unknown" {
		t.Error("Unknown role should have DisplayName 'Unknown'")
	}
}

// TestGetPermissionInfo verifies permission information retrieval.
func TestGetPermissionInfo(t *testing.T) {
	info := GetPermissionInfo(PermPatientView)
	if info.DisplayName != "View Patients" {
		t.Errorf("Expected 'View Patients', got '%s'", info.DisplayName)
	}
	if info.Category != "Patient" {
		t.Errorf("Expected category 'Patient', got '%s'", info.Category)
	}
}

// TestGetPermissionGroups verifies permission grouping.
func TestGetPermissionGroups(t *testing.T) {
	groups := GetPermissionGroups()
	if len(groups) == 0 {
		t.Fatal("Should have permission groups")
	}

	// Check that Patient group exists and has correct permissions
	var patientGroup *PermissionGroup
	for i := range groups {
		if groups[i].Name == "Patient" {
			patientGroup = &groups[i]
			break
		}
	}
	if patientGroup == nil {
		t.Fatal("Should have Patient permission group")
	}
	if len(patientGroup.Permissions) == 0 {
		t.Error("Patient group should have permissions")
	}
}

// TestWildcardPermission verifies wildcard permission matching.
func TestWildcardPermission(t *testing.T) {
	// Test exact match
	if !MatchWildcardPermission(PermPatientView, "patient:view") {
		t.Error("Should match exact permission")
	}

	// Test wildcard match
	if !MatchWildcardPermission(PermPatientView, "patient:*") {
		t.Error("Should match wildcard pattern")
	}
	if !MatchWildcardPermission(PermPatientCreate, "patient:*") {
		t.Error("Should match wildcard pattern for create")
	}

	// Test non-match
	if MatchWildcardPermission(PermAppointmentView, "patient:*") {
		t.Error("Should not match different category")
	}

	// Test HasPermissionWildcard
	if !HasPermissionWildcard(RoleAdmin, "patient:*") {
		t.Error("Admin should have patient wildcard permissions")
	}
	if HasPermissionWildcard(RolePatient, "patient:delete") {
		t.Error("Patient should not have patient:delete")
	}
}

// TestCanFunctions verifies the convenience Can* functions.
func TestCanFunctions(t *testing.T) {
	// CanViewPatientData
	if !CanViewPatientData(RoleAdmin) {
		t.Error("Admin should be able to view patient data")
	}
	if !CanViewPatientData(RoleProvider) {
		t.Error("Provider should be able to view patient data")
	}
	if CanViewPatientData(RolePatient) {
		t.Error("Patient should not be able to view patient data (other patients)")
	}

	// CanModifyPatientData
	if !CanModifyPatientData(RoleAdmin) {
		t.Error("Admin should be able to modify patient data")
	}
	if !CanModifyPatientData(RoleProvider) {
		t.Error("Provider should be able to modify patient data")
	}
	if CanModifyPatientData(RoleFacilities) {
		t.Error("Facilities should not be able to modify patient data")
	}

	// CanAccessClinicalData
	if !CanAccessClinicalData(RoleProvider) {
		t.Error("Provider should access clinical data")
	}
	if CanAccessClinicalData(RoleFacilities) {
		t.Error("Facilities should not access clinical data")
	}

	// CanManageUsers
	if !CanManageUsers(RoleAdmin) {
		t.Error("Admin should be able to manage users")
	}
	if CanManageUsers(RoleProvider) {
		t.Error("Provider should not be able to manage users")
	}

	// CanViewOwnData
	if !CanViewOwnData(RolePatient) {
		t.Error("Patient should be able to view own data")
	}
	if !CanViewOwnData(RoleAdmin) {
		t.Error("Admin should be able to view own data")
	}
	if CanViewOwnData(RoleUnknown) {
		t.Error("Unknown role should not be able to view data")
	}
}

// TestRoleLevel verifies role level calculation.
func TestRoleLevel(t *testing.T) {
	tests := []struct {
		role          Role
		expectedLevel int
	}{
		{RolePatient, 0},
		{RoleFacilities, 1},
		{RoleFulfillment, 2},
		{RoleProvider, 3},
		{RoleAdmin, 4},
		{RoleSuperAdmin, 5},
		{RoleUnknown, -1},
	}

	for _, tt := range tests {
		t.Run(string(tt.role), func(t *testing.T) {
			level := GetRoleLevel(tt.role)
			if level != tt.expectedLevel {
				t.Errorf("GetRoleLevel(%s) = %d, expected %d", tt.role, level, tt.expectedLevel)
			}
		})
	}
}

// TestAuthorizer verifies the Authorizer type.
func TestAuthorizer(t *testing.T) {
	auth := NewAuthorizer()

	// Test Authorize
	resp := auth.Authorize(AuthorizeRequest{
		UserID:     "user-1",
		Role:       RoleAdmin,
		Permission: PermPatientCreate,
	})
	if !resp.Allowed {
		t.Error("Admin should be authorized for patient:create")
	}

	resp = auth.Authorize(AuthorizeRequest{
		UserID:     "user-1",
		Role:       RolePatient,
		Permission: PermPatientDelete,
	})
	if resp.Allowed {
		t.Error("Patient should NOT be authorized for patient:delete")
	}
}
