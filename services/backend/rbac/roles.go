// Package rbac provides Role-Based Access Control for the Khanect backend.
package rbac

import (
	"errors"
	"fmt"
	"strings"
)

// ErrInsufficientPrivileges is returned when a user lacks the required role/permission.
var ErrInsufficientPrivileges = errors.New("insufficient privileges")

// Role represents a user role in the system.
type Role string

// Standard roles in the Khanect system.
const (
	// RoleAdmin - Full system access across all tenants
	RoleAdmin Role = "admin"

	// RoleProvider - Clinical staff (doctors, nurses, etc.)
	RoleProvider Role = "provider"

	// RoleFulfillment - Service staff (pharmacy, lab, billing)
	RoleFulfillment Role = "fulfillment"

	// RoleFacilities - Facilities management (maintenance, housekeeping)
	RoleFacilities Role = "facilities"

	// RolePatient - Patient access (view own records, book appointments)
	RolePatient Role = "patient"

	// RoleSuperAdmin - Cross-tenant super administrator
	RoleSuperAdmin Role = "super_admin"

	// RoleUnknown - Unrecognized or undefined role
	RoleUnknown Role = "unknown"
)

// AllRoles returns all defined roles.
func AllRoles() []Role {
	return []Role{
		RoleAdmin,
		RoleProvider,
		RoleFulfillment,
		RoleFacilities,
		RolePatient,
		RoleSuperAdmin,
	}
}

// IsValid checks if the role is a known valid role.
func (r Role) IsValid() bool {
	switch r {
	case RoleAdmin, RoleProvider, RoleFulfillment, RoleFacilities, RolePatient, RoleSuperAdmin:
		return true
	default:
		return false
	}
}

// IsStaff returns true if the role is a staff role (not patient).
func (r Role) IsStaff() bool {
	switch r {
	case RoleAdmin, RoleProvider, RoleFulfillment, RoleFacilities, RoleSuperAdmin:
		return true
	default:
		return false
	}
}

// IsClinical returns true if the role has clinical access.
func (r Role) IsClinical() bool {
	switch r {
	case RoleAdmin, RoleProvider, RoleSuperAdmin:
		return true
	default:
		return false
	}
}

// IsAdmin returns true if the role has administrative privileges.
func (r Role) IsAdmin() bool {
	switch r {
	case RoleAdmin, RoleSuperAdmin:
		return true
	default:
		return false
	}
}

// IsSuperAdmin returns true if the role is super admin.
func (r Role) IsSuperAdmin() bool {
	return r == RoleSuperAdmin
}

// String returns the string representation of the role.
func (r Role) String() string {
	return string(r)
}

// ParseRole parses a string into a Role.
// Returns RoleUnknown if the string doesn't match any known role.
func ParseRole(s string) Role {
	switch strings.ToLower(strings.TrimSpace(s)) {
	case "admin":
		return RoleAdmin
	case "provider", "doctor", "nurse", "clinician":
		return RoleProvider
	case "fulfillment", "pharmacy", "lab", "billing":
		return RoleFulfillment
	case "facilities", "maintenance", "housekeeping":
		return RoleFacilities
	case "patient":
		return RolePatient
	case "super_admin", "superadmin":
		return RoleSuperAdmin
	default:
		return RoleUnknown
	}
}

// RoleInfo contains human-readable information about a role.
type RoleInfo struct {
	Role        Role
	DisplayName string
	Description string
	Category    string
}

// GetRoleInfo returns information about a role.
func GetRoleInfo(role Role) RoleInfo {
	switch role {
	case RoleAdmin:
		return RoleInfo{
			Role:        RoleAdmin,
			DisplayName: "Administrator",
			Description: "Full system access with tenant-scoped permissions",
			Category:    "Staff",
		}
	case RoleProvider:
		return RoleInfo{
			Role:        RoleProvider,
			DisplayName: "Healthcare Provider",
			Description: "Clinical staff including doctors, nurses, and clinicians",
			Category:    "Clinical",
		}
	case RoleFulfillment:
		return RoleInfo{
			Role:        RoleFulfillment,
			DisplayName: "Fulfillment",
			Description: "Service staff handling pharmacy, lab, and billing",
			Category:    "Staff",
		}
	case RoleFacilities:
		return RoleInfo{
			Role:        RoleFacilities,
			DisplayName: "Facilities",
			Description: "Facilities management and maintenance staff",
			Category:    "Staff",
		}
	case RolePatient:
		return RoleInfo{
			Role:        RolePatient,
			DisplayName: "Patient",
			Description: "Patient access to own records and appointments",
			Category:    "Patient",
		}
	case RoleSuperAdmin:
		return RoleInfo{
			Role:        RoleSuperAdmin,
			DisplayName: "Super Administrator",
			Description: "Cross-tenant system administrator with full access",
			Category:    "System",
		}
	default:
		return RoleInfo{
			Role:        RoleUnknown,
			DisplayName: "Unknown",
			Description: "Unknown or unrecognized role",
			Category:    "Unknown",
		}
	}
}

// RoleHierarchy defines the inheritance of permissions.
// Roles higher in the hierarchy inherit permissions from lower roles.
var RoleHierarchy = []Role{
	RolePatient,     // Base level
	RoleFacilities,  // + facilities permissions
	RoleFulfillment, // + fulfillment permissions
	RoleProvider,    // + clinical permissions
	RoleAdmin,       // + admin permissions
	RoleSuperAdmin,  // Full access
}

// GetRoleLevel returns the hierarchy level of a role (0 = lowest).
func GetRoleLevel(role Role) int {
	for i, r := range RoleHierarchy {
		if r == role {
			return i
		}
	}
	return -1
}

// IsAtLeast checks if the role has at least the given role level.
// Uses role hierarchy for comparison.
func (r Role) IsAtLeast(minRole Role) bool {
	rLevel := GetRoleLevel(r)
	minLevel := GetRoleLevel(minRole)
	return rLevel >= minLevel
}

// RoleInTenant represents a user's role within a specific tenant.
type RoleInTenant struct {
	TenantID string
	Role     Role
}

// String returns a string representation of the tenant role.
func (rt RoleInTenant) String() string {
	return fmt.Sprintf("%s@%s", rt.Role, rt.TenantID)
}
