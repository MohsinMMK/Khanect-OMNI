// Package rbac provides Role-Based Access Control for the Khanect backend.
package rbac

import (
	"context"
	"fmt"
	"strings"
)

// RBACError represents an authorization error.
type RBACError struct {
	Permission Permission
	Role       Role
	UserID     string
	TenantID   string
	Message    string
}

// Error implements the error interface.
func (e *RBACError) Error() string {
	if e.Message != "" {
		return fmt.Sprintf("rbac: %s (role=%s, user=%s)", e.Message, e.Role, maskID(e.UserID))
	}
	return fmt.Sprintf("rbac: permission denied: %s (role=%s, user=%s)", e.Permission, e.Role, maskID(e.UserID))
}

// maskID masks an ID for safe logging.
func maskID(id string) string {
	if len(id) <= 8 {
		return "***"
	}
	return id[:8] + "***"
}

// Checker provides permission checking functionality.
type Checker struct {
	// StrictMode causes all checks to fail if role is unknown
	StrictMode bool
}

// NewChecker creates a fail-closed RBAC checker.
func NewChecker() *Checker {
	return &Checker{
		StrictMode: true,
	}
}

// NewStrictChecker creates a new RBAC checker in strict mode.
func NewStrictChecker() *Checker {
	return &Checker{
		StrictMode: true,
	}
}

// CheckResult represents the result of a permission check.
type CheckResult struct {
	Allowed    bool
	Role       Role
	Permission Permission
	Reason     string
}

// Check verifies if a role has a specific permission.
func (c *Checker) Check(role Role, permission Permission) CheckResult {
	// Handle unknown roles
	if role == RoleUnknown {
		if c.StrictMode {
			return CheckResult{
				Allowed:    false,
				Role:       role,
				Permission: permission,
				Reason:     "unknown role in strict mode",
			}
		}
		// In non-strict mode, unknown roles have no permissions
		return CheckResult{
			Allowed:    false,
			Role:       role,
			Permission: permission,
			Reason:     "unknown role has no permissions",
		}
	}

	// Super admin bypass - has all permissions
	if role == RoleSuperAdmin {
		return CheckResult{
			Allowed:    true,
			Role:       role,
			Permission: permission,
			Reason:     "super admin has all permissions",
		}
	}

	// Check the permission matrix
	if HasPermission(role, permission) {
		return CheckResult{
			Allowed:    true,
			Role:       role,
			Permission: permission,
			Reason:     "permission granted via role matrix",
		}
	}

	return CheckResult{
		Allowed:    false,
		Role:       role,
		Permission: permission,
		Reason:     fmt.Sprintf("role %s does not have permission %s", role, permission),
	}
}

// CheckAny checks if a role has any of the specified permissions.
func (c *Checker) CheckAny(role Role, permissions ...Permission) CheckResult {
	if len(permissions) == 0 {
		return CheckResult{
			Allowed: true,
			Role:    role,
			Reason:  "no permissions required",
		}
	}

	for _, perm := range permissions {
		result := c.Check(role, perm)
		if result.Allowed {
			return result
		}
	}

	return CheckResult{
		Allowed:    false,
		Role:       role,
		Permission: permissions[0],
		Reason:     fmt.Sprintf("role %s has none of the required permissions", role),
	}
}

// CheckAll checks if a role has all of the specified permissions.
func (c *Checker) CheckAll(role Role, permissions ...Permission) CheckResult {
	if len(permissions) == 0 {
		return CheckResult{
			Allowed: true,
			Role:    role,
			Reason:  "no permissions required",
		}
	}

	for _, perm := range permissions {
		result := c.Check(role, perm)
		if !result.Allowed {
			return CheckResult{
				Allowed:    false,
				Role:       role,
				Permission: perm,
				Reason:     fmt.Sprintf("missing required permission: %s", perm),
			}
		}
	}

	return CheckResult{
		Allowed: true,
		Role:    role,
		Reason:  "all permissions granted",
	}
}

// Require checks if a role has a permission and returns an error if not.
func (c *Checker) Require(role Role, permission Permission) error {
	result := c.Check(role, permission)
	if !result.Allowed {
		return &RBACError{
			Permission: permission,
			Role:       role,
			Message:    result.Reason,
		}
	}
	return nil
}

// RequireAny checks if a role has any of the permissions and returns an error if not.
func (c *Checker) RequireAny(role Role, permissions ...Permission) error {
	result := c.CheckAny(role, permissions...)
	if !result.Allowed {
		return &RBACError{
			Role:    role,
			Message: result.Reason,
		}
	}
	return nil
}

// RequireAll checks if a role has all of the permissions and returns an error if not.
func (c *Checker) RequireAll(role Role, permissions ...Permission) error {
	result := c.CheckAll(role, permissions...)
	if !result.Allowed {
		return &RBACError{
			Role:       role,
			Permission: result.Permission,
			Message:    result.Reason,
		}
	}
	return nil
}

// RequireRole checks if the role is at least the specified minimum role in the hierarchy.
func (c *Checker) RequireRole(role Role, minRole Role) error {
	if !role.IsAtLeast(minRole) {
		return &RBACError{
			Role:    role,
			Message: fmt.Sprintf("role %s is below minimum required %s", role, minRole),
		}
	}
	return nil
}

// Authorizer provides high-level authorization functionality.
type Authorizer struct {
	checker *Checker
}

// NewAuthorizer creates a new authorizer.
func NewAuthorizer() *Authorizer {
	return &Authorizer{
		checker: NewChecker(),
	}
}

// NewStrictAuthorizer creates a new authorizer in strict mode.
func NewStrictAuthorizer() *Authorizer {
	return &Authorizer{
		checker: NewStrictChecker(),
	}
}

// AuthorizeRequest contains authorization request parameters.
type AuthorizeRequest struct {
	UserID     string
	Role       Role
	TenantID   string
	Permission Permission
	ResourceID string // Optional: for resource-level checks
}

// AuthorizeResponse contains authorization response.
type AuthorizeResponse struct {
	Allowed    bool
	Role       Role
	Permission Permission
	Reason     string
}

// Authorize performs authorization check for a request.
func (a *Authorizer) Authorize(req AuthorizeRequest) AuthorizeResponse {
	result := a.checker.Check(req.Role, req.Permission)
	return AuthorizeResponse{
		Allowed:    result.Allowed,
		Role:       req.Role,
		Permission: req.Permission,
		Reason:     result.Reason,
	}
}

// CanViewOwnData checks if a role can view their own data.
// This is typically true for patients and staff viewing their own records.
func CanViewOwnData(role Role) bool {
	// All authenticated roles can view their own basic data
	return role.IsValid() && role != RoleUnknown
}

// CanViewPatientData checks if a role can view patient data.
// This includes clinical staff and admins, but not facilities staff.
func CanViewPatientData(role Role) bool {
	switch role {
	case RoleAdmin, RoleProvider, RoleSuperAdmin, RoleFulfillment:
		return true
	default:
		return false
	}
}

// CanModifyPatientData checks if a role can modify patient data.
func CanModifyPatientData(role Role) bool {
	switch role {
	case RoleAdmin, RoleProvider, RoleSuperAdmin:
		return true
	default:
		return false
	}
}

// CanAccessClinicalData checks if a role can access clinical data.
func CanAccessClinicalData(role Role) bool {
	return role.IsClinical()
}

// CanManageUsers checks if a role can manage other users.
func CanManageUsers(role Role) bool {
	return role.IsAdmin() || role == RoleAdmin
}

// ResourceAccessChecker provides resource-level access control.
type ResourceAccessChecker struct {
	checker *Checker
}

// NewResourceAccessChecker creates a new resource access checker.
func NewResourceAccessChecker() *ResourceAccessChecker {
	return &ResourceAccessChecker{
		checker: NewChecker(),
	}
}

// ResourceAccessRequest contains resource access check parameters.
type ResourceAccessRequest struct {
	UserID       string
	Role         Role
	TenantID     string
	Permission   Permission
	ResourceType string
	ResourceID   string
	OwnerID      string // ID of the resource owner
}

// CanAccess checks if the user can access a specific resource.
func (rac *ResourceAccessChecker) CanAccess(req ResourceAccessRequest) bool {
	// Super admin can access everything
	if req.Role == RoleSuperAdmin {
		return true
	}

	// Check base permission
	result := rac.checker.Check(req.Role, req.Permission)
	if !result.Allowed {
		return false
	}

	// For patient role, restrict to own resources only
	if req.Role == RolePatient {
		return req.UserID == req.OwnerID
	}

	// Staff roles can access resources in their tenant
	// (tenant check would be done at a higher level)
	return true
}

// PermissionChecker is a convenience function for simple permission checks.
func PermissionChecker(ctx context.Context, role Role, permission Permission) error {
	checker := NewChecker()
	return checker.Require(role, permission)
}

// IsRBACError checks if an error is an RBACError.
func IsRBACError(err error) bool {
	if err == nil {
		return false
	}
	_, ok := err.(*RBACError)
	return ok
}

// GetRBACError extracts RBACError from error if it is one.
func GetRBACError(err error) *RBACError {
	if err == nil {
		return nil
	}
	if rbacErr, ok := err.(*RBACError); ok {
		return rbacErr
	}
	return nil
}

// PermissionSet represents a set of permissions for efficient checking.
type PermissionSet struct {
	permissions map[Permission]struct{}
	role        Role
}

// NewPermissionSet creates a permission set for a role.
func NewPermissionSet(role Role) *PermissionSet {
	ps := &PermissionSet{
		permissions: make(map[Permission]struct{}),
		role:        role,
	}

	for _, perm := range GetPermissionsForRole(role) {
		ps.permissions[perm] = struct{}{}
	}

	return ps
}

// Has checks if the permission set contains a permission.
func (ps *PermissionSet) Has(permission Permission) bool {
	// Super admin has all permissions
	if ps.role == RoleSuperAdmin {
		return true
	}
	_, ok := ps.permissions[permission]
	return ok
}

// HasAny checks if the permission set has any of the permissions.
func (ps *PermissionSet) HasAny(permissions ...Permission) bool {
	for _, perm := range permissions {
		if ps.Has(perm) {
			return true
		}
	}
	return false
}

// HasAll checks if the permission set has all of the permissions.
func (ps *PermissionSet) HasAll(permissions ...Permission) bool {
	for _, perm := range permissions {
		if !ps.Has(perm) {
			return false
		}
	}
	return true
}

// Role returns the role associated with this permission set.
func (ps *PermissionSet) Role() Role {
	return ps.role
}

// WildcardPermission allows checking permissions with wildcards.
// Example: "patient:*" matches all patient permissions.
func MatchWildcardPermission(permission Permission, pattern string) bool {
	permStr := string(permission)

	// Exact match
	if permStr == pattern {
		return true
	}

	// Wildcard match (e.g., "patient:*" matches "patient:view")
	if strings.HasSuffix(pattern, ":*") {
		prefix := strings.TrimSuffix(pattern, ":*")
		return strings.HasPrefix(permStr, prefix+":")
	}

	return false
}

// HasPermissionWildcard checks if a role has a permission matching a wildcard pattern.
func HasPermissionWildcard(role Role, pattern string) bool {
	perms := GetPermissionsForRole(role)
	for _, perm := range perms {
		if MatchWildcardPermission(perm, pattern) {
			return true
		}
	}
	return false
}
