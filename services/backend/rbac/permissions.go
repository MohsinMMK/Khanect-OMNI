// Package rbac provides Role-Based Access Control for the Khanect backend.
package rbac

// Permission represents a specific action that can be performed.
type Permission string

// Permission categories.
const (
	// Patient management permissions
	PermPatientView   Permission = "patient:view"
	PermPatientCreate Permission = "patient:create"
	PermPatientUpdate Permission = "patient:update"
	PermPatientDelete Permission = "patient:delete"
	PermPatientExport Permission = "patient:export"

	// Appointment permissions
	PermAppointmentView   Permission = "appointment:view"
	PermAppointmentCreate Permission = "appointment:create"
	PermAppointmentUpdate Permission = "appointment:update"
	PermAppointmentDelete Permission = "appointment:delete"
	PermAppointmentManage Permission = "appointment:manage"

	// Medical record permissions
	PermRecordView   Permission = "record:view"
	PermRecordCreate Permission = "record:create"
	PermRecordUpdate Permission = "record:update"
	PermRecordDelete Permission = "record:delete"
	PermRecordSign   Permission = "record:sign"

	// Prescription permissions
	PermPrescriptionView   Permission = "prescription:view"
	PermPrescriptionCreate Permission = "prescription:create"
	PermPrescriptionUpdate Permission = "prescription:update"
	PermPrescriptionFill   Permission = "prescription:fill"

	// Lab permissions
	PermLabView    Permission = "lab:view"
	PermLabCreate  Permission = "lab:create"
	PermLabUpdate  Permission = "lab:update"
	PermLabProcess Permission = "lab:process"
	PermLabResults Permission = "lab:results"

	// Billing permissions
	PermBillingView    Permission = "billing:view"
	PermBillingCreate  Permission = "billing:create"
	PermBillingUpdate  Permission = "billing:update"
	PermBillingProcess Permission = "billing:process"
	PermBillingRefund  Permission = "billing:refund"

	// Task/Facilities permissions
	PermTaskView     Permission = "task:view"
	PermTaskCreate   Permission = "task:create"
	PermTaskUpdate   Permission = "task:update"
	PermTaskAssign   Permission = "task:assign"
	PermTaskComplete Permission = "task:complete"

	// Shift permissions
	PermShiftView   Permission = "shift:view"
	PermShiftCreate Permission = "shift:create"
	PermShiftUpdate Permission = "shift:update"
	PermShiftDelete Permission = "shift:delete"
	PermShiftClock  Permission = "shift:clock"

	// Inpatient / Ward permissions
	PermWardView        Permission = "ward:view"
	PermWardCreate      Permission = "ward:create"
	PermWardUpdate      Permission = "ward:update"
	PermWardDelete      Permission = "ward:delete"
	PermBedView         Permission = "bed:view"
	PermBedUpdate       Permission = "bed:update"
	PermAdmissionCreate Permission = "admission:create"
	PermAdmissionView   Permission = "admission:view"
	PermDischargeCreate Permission = "discharge:create"

	// Document permissions
	PermDocumentView   Permission = "document:view"
	PermDocumentCreate Permission = "document:create"
	PermDocumentUpdate Permission = "document:update"
	PermDocumentDelete Permission = "document:delete"
	PermDocumentSign   Permission = "document:sign"

	// User management permissions
	PermUserView   Permission = "user:view"
	PermUserCreate Permission = "user:create"
	PermUserUpdate Permission = "user:update"
	PermUserDelete Permission = "user:delete"
	PermUserManage Permission = "user:manage"

	// Tenant management permissions
	PermTenantView   Permission = "tenant:view"
	PermTenantUpdate Permission = "tenant:update"
	PermTenantManage Permission = "tenant:manage"

	// Settings permissions
	PermSettingsView   Permission = "settings:view"
	PermSettingsUpdate Permission = "settings:update"

	// Analytics/Reporting permissions
	PermAnalyticsView  Permission = "analytics:view"
	PermAnalyticsWrite Permission = "analytics:write"
	PermReportsView    Permission = "reports:view"
	PermReportsCreate  Permission = "reports:create"

	// Supply chain permissions
	PermSupplyChainView  Permission = "supply_chain:view"
	PermSupplyChainWrite Permission = "supply_chain:write"

	// Audit permissions
	PermAuditView Permission = "audit:view"

	// ABDM/Integration permissions
	PermAbdmManage        Permission = "abdm:manage"
	PermIntegrationManage Permission = "integration:manage"

	// System permissions (super admin only)
	PermSystemAdmin  Permission = "system:admin"
	PermSystemConfig Permission = "system:config"
)

// PermissionMatrix defines which roles have which permissions.
// This is the source of truth for RBAC in the system.
var PermissionMatrix = map[Role][]Permission{
	RolePatient: {
		PermPatientView, // Own records only
		PermAppointmentView,
		PermAppointmentCreate,
		PermAppointmentUpdate,
		PermRecordView,       // Own records only
		PermPrescriptionView, // Own prescriptions only
		PermLabView,          // Own results only
		PermBillingView,      // Own bills only
		PermDocumentView,     // Own documents only
	},
	RoleFacilities: {
		PermTaskView,
		PermTaskCreate,
		PermTaskUpdate,
		PermTaskAssign,
		PermTaskComplete,
		PermShiftView,
		PermShiftCreate,
		PermShiftUpdate,
		PermShiftClock,
		PermSettingsView,
		PermWardView,
		PermBedView,
		PermBedUpdate,
	},
	RoleFulfillment: {
		// Pharmacy
		PermPrescriptionView,
		PermPrescriptionFill,
		// Lab
		PermLabView,
		PermLabProcess,
		PermLabResults,
		// Billing
		PermBillingView,
		PermBillingCreate,
		PermBillingUpdate,
		PermBillingProcess,
		PermBillingRefund,
		// Patient (limited)
		PermPatientView,
		// Appointments (view only)
		PermAppointmentView,
		// Documents
		PermDocumentView,
		PermDocumentCreate,
	},
	RoleProvider: {
		// Patient management
		PermPatientView,
		PermPatientCreate,
		PermPatientUpdate,
		// Appointments
		PermAppointmentView,
		PermAppointmentCreate,
		PermAppointmentUpdate,
		PermAppointmentManage,
		// Medical records
		PermRecordView,
		PermRecordCreate,
		PermRecordUpdate,
		PermRecordSign,
		// Prescriptions
		PermPrescriptionView,
		PermPrescriptionCreate,
		PermPrescriptionUpdate,
		// Lab
		PermLabView,
		PermLabCreate,
		PermLabUpdate,
		// Documents
		PermDocumentView,
		PermDocumentCreate,
		PermDocumentUpdate,
		PermDocumentSign,
		// Tasks (view/complete assigned)
		PermTaskView,
		PermTaskComplete,
		// Shifts
		PermShiftView,
		PermShiftClock,
		// Inpatient
		PermWardView,
		PermBedView,
		PermAdmissionCreate,
		PermAdmissionView,
		PermDischargeCreate,
	},
	RoleAdmin: {
		// All patient permissions
		PermPatientView,
		PermPatientCreate,
		PermPatientUpdate,
		PermPatientDelete,
		PermPatientExport,
		// All appointment permissions
		PermAppointmentView,
		PermAppointmentCreate,
		PermAppointmentUpdate,
		PermAppointmentDelete,
		PermAppointmentManage,
		// All record permissions (except delete)
		PermRecordView,
		PermRecordCreate,
		PermRecordUpdate,
		// All prescription permissions
		PermPrescriptionView,
		PermPrescriptionCreate,
		PermPrescriptionUpdate,
		// All lab permissions
		PermLabView,
		PermLabCreate,
		PermLabUpdate,
		PermLabProcess,
		PermLabResults,
		// All billing permissions
		PermBillingView,
		PermBillingCreate,
		PermBillingUpdate,
		PermBillingProcess,
		PermBillingRefund,
		// All task permissions
		PermTaskView,
		PermTaskCreate,
		PermTaskUpdate,
		PermTaskAssign,
		PermTaskComplete,
		// All shift permissions
		PermShiftView,
		PermShiftCreate,
		PermShiftUpdate,
		PermShiftDelete,
		PermShiftClock,
		// All document permissions
		PermDocumentView,
		PermDocumentCreate,
		PermDocumentUpdate,
		PermDocumentDelete,
		// User management
		PermUserView,
		PermUserCreate,
		PermUserUpdate,
		PermUserDelete,
		PermUserManage,
		// Tenant management (view/update own tenant)
		PermTenantView,
		PermTenantUpdate,
		// Settings
		PermSettingsView,
		PermSettingsUpdate,
		// Analytics and reports
		PermAnalyticsView,
		PermAnalyticsWrite,
		PermReportsView,
		PermReportsCreate,
		// Supply chain
		PermSupplyChainView,
		PermSupplyChainWrite,
		// Audit
		PermAuditView,
		// ABDM
		PermAbdmManage,
		// Inpatient
		PermWardView,
		PermWardCreate,
		PermWardUpdate,
		PermWardDelete,
		PermBedView,
		PermBedUpdate,
		PermAdmissionCreate,
		PermAdmissionView,
		PermDischargeCreate,
	},
	RoleSuperAdmin: {
		// All permissions
		PermPatientView,
		PermPatientCreate,
		PermPatientUpdate,
		PermPatientDelete,
		PermPatientExport,
		PermAppointmentView,
		PermAppointmentCreate,
		PermAppointmentUpdate,
		PermAppointmentDelete,
		PermAppointmentManage,
		PermRecordView,
		PermRecordCreate,
		PermRecordUpdate,
		PermRecordDelete,
		PermRecordSign,
		PermPrescriptionView,
		PermPrescriptionCreate,
		PermPrescriptionUpdate,
		PermPrescriptionFill,
		PermLabView,
		PermLabCreate,
		PermLabUpdate,
		PermLabProcess,
		PermLabResults,
		PermBillingView,
		PermBillingCreate,
		PermBillingUpdate,
		PermBillingProcess,
		PermBillingRefund,
		PermTaskView,
		PermTaskCreate,
		PermTaskUpdate,
		PermTaskAssign,
		PermTaskComplete,
		PermShiftView,
		PermShiftCreate,
		PermShiftUpdate,
		PermShiftDelete,
		PermShiftClock,
		PermDocumentView,
		PermDocumentCreate,
		PermDocumentUpdate,
		PermDocumentDelete,
		PermDocumentSign,
		PermUserView,
		PermUserCreate,
		PermUserUpdate,
		PermUserDelete,
		PermUserManage,
		PermTenantView,
		PermTenantUpdate,
		PermTenantManage,
		PermSettingsView,
		PermSettingsUpdate,
		PermAnalyticsView,
		PermAnalyticsWrite,
		PermReportsView,
		PermReportsCreate,
		// Supply chain
		PermSupplyChainView,
		PermSupplyChainWrite,
		PermAuditView,
		PermAbdmManage,
		PermIntegrationManage,
		// Inpatient
		PermWardView,
		PermWardCreate,
		PermWardUpdate,
		PermWardDelete,
		PermBedView,
		PermBedUpdate,
		PermAdmissionCreate,
		PermAdmissionView,
		PermDischargeCreate,
		// System permissions (super admin only)
		PermSystemAdmin,
		PermSystemConfig,
	},
}

// GetPermissionsForRole returns all permissions for a given role.
func GetPermissionsForRole(role Role) []Permission {
	return PermissionMatrix[role]
}

// HasPermission checks if a role has a specific permission.
func HasPermission(role Role, permission Permission) bool {
	perms, ok := PermissionMatrix[role]
	if !ok {
		return false
	}
	for _, p := range perms {
		if p == permission {
			return true
		}
	}
	return false
}

// HasAnyPermission checks if a role has any of the specified permissions.
func HasAnyPermission(role Role, permissions ...Permission) bool {
	for _, perm := range permissions {
		if HasPermission(role, perm) {
			return true
		}
	}
	return false
}

// HasAllPermissions checks if a role has all of the specified permissions.
func HasAllPermissions(role Role, permissions ...Permission) bool {
	for _, perm := range permissions {
		if !HasPermission(role, perm) {
			return false
		}
	}
	return true
}

// PermissionInfo contains human-readable information about a permission.
type PermissionInfo struct {
	Permission  Permission
	DisplayName string
	Description string
	Category    string
	Scope       string // "own" or "all" or "tenant"
}

// GetPermissionInfo returns information about a permission.
func GetPermissionInfo(perm Permission) PermissionInfo {
	info := PermissionInfo{
		Permission: perm,
		Scope:      "tenant", // default scope
	}

	switch perm {
	case PermPatientView:
		info.DisplayName = "View Patients"
		info.Description = "View patient records"
		info.Category = "Patient"
	case PermPatientCreate:
		info.DisplayName = "Create Patients"
		info.Description = "Create new patient records"
		info.Category = "Patient"
	case PermPatientUpdate:
		info.DisplayName = "Update Patients"
		info.Description = "Update patient information"
		info.Category = "Patient"
	case PermPatientDelete:
		info.DisplayName = "Delete Patients"
		info.Description = "Delete patient records"
		info.Category = "Patient"
	case PermPatientExport:
		info.DisplayName = "Export Patients"
		info.Description = "Export patient data"
		info.Category = "Patient"
	case PermAppointmentView:
		info.DisplayName = "View Appointments"
		info.Description = "View appointments"
		info.Category = "Appointment"
	case PermAppointmentCreate:
		info.DisplayName = "Create Appointments"
		info.Description = "Create new appointments"
		info.Category = "Appointment"
	case PermAppointmentUpdate:
		info.DisplayName = "Update Appointments"
		info.Description = "Update appointment details"
		info.Category = "Appointment"
	case PermAppointmentDelete:
		info.DisplayName = "Delete Appointments"
		info.Description = "Delete appointments"
		info.Category = "Appointment"
	case PermAppointmentManage:
		info.DisplayName = "Manage Appointments"
		info.Description = "Full appointment management"
		info.Category = "Appointment"
	case PermRecordView:
		info.DisplayName = "View Records"
		info.Description = "View medical records"
		info.Category = "Medical Record"
	case PermRecordCreate:
		info.DisplayName = "Create Records"
		info.Description = "Create medical records"
		info.Category = "Medical Record"
	case PermRecordUpdate:
		info.DisplayName = "Update Records"
		info.Description = "Update medical records"
		info.Category = "Medical Record"
	case PermRecordDelete:
		info.DisplayName = "Delete Records"
		info.Description = "Delete medical records"
		info.Category = "Medical Record"
	case PermRecordSign:
		info.DisplayName = "Sign Records"
		info.Description = "Sign off on medical records"
		info.Category = "Medical Record"
	case PermPrescriptionView:
		info.DisplayName = "View Prescriptions"
		info.Description = "View prescriptions"
		info.Category = "Prescription"
	case PermPrescriptionCreate:
		info.DisplayName = "Create Prescriptions"
		info.Description = "Create prescriptions"
		info.Category = "Prescription"
	case PermPrescriptionUpdate:
		info.DisplayName = "Update Prescriptions"
		info.Description = "Update prescriptions"
		info.Category = "Prescription"
	case PermPrescriptionFill:
		info.DisplayName = "Fill Prescriptions"
		info.Description = "Fill/fulfill prescriptions"
		info.Category = "Prescription"
	case PermLabView:
		info.DisplayName = "View Lab"
		info.Description = "View lab orders and results"
		info.Category = "Lab"
	case PermLabCreate:
		info.DisplayName = "Create Lab Orders"
		info.Description = "Create lab orders"
		info.Category = "Lab"
	case PermLabUpdate:
		info.DisplayName = "Update Lab Orders"
		info.Description = "Update lab orders"
		info.Category = "Lab"
	case PermLabProcess:
		info.DisplayName = "Process Lab Orders"
		info.Description = "Process lab orders"
		info.Category = "Lab"
	case PermLabResults:
		info.DisplayName = "Manage Lab Results"
		info.Description = "Manage lab results"
		info.Category = "Lab"
	case PermBillingView:
		info.DisplayName = "View Billing"
		info.Description = "View billing information"
		info.Category = "Billing"
	case PermBillingCreate:
		info.DisplayName = "Create Billing"
		info.Description = "Create billing records"
		info.Category = "Billing"
	case PermBillingUpdate:
		info.DisplayName = "Update Billing"
		info.Description = "Update billing information"
		info.Category = "Billing"
	case PermBillingProcess:
		info.DisplayName = "Process Billing"
		info.Description = "Process payments"
		info.Category = "Billing"
	case PermBillingRefund:
		info.DisplayName = "Process Refunds"
		info.Description = "Process refunds"
		info.Category = "Billing"
	case PermTaskView:
		info.DisplayName = "View Tasks"
		info.Description = "View tasks"
		info.Category = "Task"
	case PermTaskCreate:
		info.DisplayName = "Create Tasks"
		info.Description = "Create tasks"
		info.Category = "Task"
	case PermTaskUpdate:
		info.DisplayName = "Update Tasks"
		info.Description = "Update tasks"
		info.Category = "Task"
	case PermTaskAssign:
		info.DisplayName = "Assign Tasks"
		info.Description = "Assign tasks to users"
		info.Category = "Task"
	case PermTaskComplete:
		info.DisplayName = "Complete Tasks"
		info.Description = "Complete tasks"
		info.Category = "Task"
	case PermShiftView:
		info.DisplayName = "View Shifts"
		info.Description = "View shift schedules"
		info.Category = "Shift"
	case PermShiftCreate:
		info.DisplayName = "Create Shifts"
		info.Description = "Create shift schedules"
		info.Category = "Shift"
	case PermShiftUpdate:
		info.DisplayName = "Update Shifts"
		info.Description = "Update shift schedules"
		info.Category = "Shift"
	case PermShiftDelete:
		info.DisplayName = "Delete Shifts"
		info.Description = "Delete shift schedules"
		info.Category = "Shift"
	case PermShiftClock:
		info.DisplayName = "Clock In/Out"
		info.Description = "Clock in and out of shifts"
		info.Category = "Shift"
	case PermWardView:
		info.DisplayName = "View Wards"
		info.Description = "View ward information"
		info.Category = "Inpatient"
	case PermWardCreate:
		info.DisplayName = "Create Wards"
		info.Description = "Create new wards"
		info.Category = "Inpatient"
	case PermWardUpdate:
		info.DisplayName = "Update Wards"
		info.Description = "Update ward information"
		info.Category = "Inpatient"
	case PermWardDelete:
		info.DisplayName = "Delete Wards"
		info.Description = "Delete wards"
		info.Category = "Inpatient"
	case PermBedView:
		info.DisplayName = "View Beds"
		info.Description = "View bed information"
		info.Category = "Inpatient"
	case PermBedUpdate:
		info.DisplayName = "Update Beds"
		info.Description = "Update bed information"
		info.Category = "Inpatient"
	case PermAdmissionCreate:
		info.DisplayName = "Create Admissions"
		info.Description = "Create patient admissions"
		info.Category = "Inpatient"
	case PermAdmissionView:
		info.DisplayName = "View Admissions"
		info.Description = "View patient admissions"
		info.Category = "Inpatient"
	case PermDischargeCreate:
		info.DisplayName = "Create Discharges"
		info.Description = "Create patient discharges"
		info.Category = "Inpatient"
	case PermDocumentView:
		info.DisplayName = "View Documents"
		info.Description = "View documents"
		info.Category = "Document"
	case PermDocumentCreate:
		info.DisplayName = "Create Documents"
		info.Description = "Create documents"
		info.Category = "Document"
	case PermDocumentUpdate:
		info.DisplayName = "Update Documents"
		info.Description = "Update documents"
		info.Category = "Document"
	case PermDocumentDelete:
		info.DisplayName = "Delete Documents"
		info.Description = "Delete documents"
		info.Category = "Document"
	case PermDocumentSign:
		info.DisplayName = "Sign Documents"
		info.Description = "Sign documents"
		info.Category = "Document"
	case PermUserView:
		info.DisplayName = "View Users"
		info.Description = "View users"
		info.Category = "User"
	case PermUserCreate:
		info.DisplayName = "Create Users"
		info.Description = "Create new users"
		info.Category = "User"
	case PermUserUpdate:
		info.DisplayName = "Update Users"
		info.Description = "Update user information"
		info.Category = "User"
	case PermUserDelete:
		info.DisplayName = "Delete Users"
		info.Description = "Delete users"
		info.Category = "User"
	case PermUserManage:
		info.DisplayName = "Manage Users"
		info.Description = "Full user management"
		info.Category = "User"
	case PermTenantView:
		info.DisplayName = "View Tenant"
		info.Description = "View tenant information"
		info.Category = "Tenant"
	case PermTenantUpdate:
		info.DisplayName = "Update Tenant"
		info.Description = "Update tenant settings"
		info.Category = "Tenant"
	case PermTenantManage:
		info.DisplayName = "Manage Tenant"
		info.Description = "Full tenant management"
		info.Category = "Tenant"
	case PermSettingsView:
		info.DisplayName = "View Settings"
		info.Description = "View system settings"
		info.Category = "Settings"
	case PermSettingsUpdate:
		info.DisplayName = "Update Settings"
		info.Description = "Update system settings"
		info.Category = "Settings"
	case PermAnalyticsView:
		info.DisplayName = "View Analytics"
		info.Description = "View analytics"
		info.Category = "Analytics"
	case PermAnalyticsWrite:
		info.DisplayName = "Write Analytics"
		info.Description = "Create and update analytics"
		info.Category = "Analytics"
	case PermReportsView:
		info.DisplayName = "View Reports"
		info.Description = "View reports"
		info.Category = "Reports"
	case PermReportsCreate:
		info.DisplayName = "Create Reports"
		info.Description = "Create custom reports"
		info.Category = "Reports"
	case PermSupplyChainView:
		info.DisplayName = "View Supply Chain"
		info.Description = "View supply chain and inventory"
		info.Category = "Supply Chain"
	case PermSupplyChainWrite:
		info.DisplayName = "Manage Supply Chain"
		info.Description = "Create and update supply chain items"
		info.Category = "Supply Chain"
	case PermAuditView:
		info.DisplayName = "View Audit Logs"
		info.Description = "View audit logs"
		info.Category = "Audit"
	case PermAbdmManage:
		info.DisplayName = "Manage ABDM"
		info.Description = "Manage ABDM integration"
		info.Category = "Integration"
	case PermIntegrationManage:
		info.DisplayName = "Manage Integrations"
		info.Description = "Manage system integrations"
		info.Category = "Integration"
	case PermSystemAdmin:
		info.DisplayName = "System Admin"
		info.Description = "System administration"
		info.Category = "System"
		info.Scope = "system"
	case PermSystemConfig:
		info.DisplayName = "System Configuration"
		info.Description = "Configure system settings"
		info.Category = "System"
		info.Scope = "system"
	}

	return info
}

// PermissionGroup groups related permissions for easier management.
type PermissionGroup struct {
	Name        string
	Description string
	Permissions []Permission
}

// GetPermissionGroups returns all permissions organized by category.
func GetPermissionGroups() []PermissionGroup {
	return []PermissionGroup{
		{
			Name:        "Patient",
			Description: "Patient management permissions",
			Permissions: []Permission{
				PermPatientView, PermPatientCreate, PermPatientUpdate,
				PermPatientDelete, PermPatientExport,
			},
		},
		{
			Name:        "Appointment",
			Description: "Appointment management permissions",
			Permissions: []Permission{
				PermAppointmentView, PermAppointmentCreate, PermAppointmentUpdate,
				PermAppointmentDelete, PermAppointmentManage,
			},
		},
		{
			Name:        "Medical Record",
			Description: "Medical record permissions",
			Permissions: []Permission{
				PermRecordView, PermRecordCreate, PermRecordUpdate,
				PermRecordDelete, PermRecordSign,
			},
		},
		{
			Name:        "Prescription",
			Description: "Prescription management permissions",
			Permissions: []Permission{
				PermPrescriptionView, PermPrescriptionCreate,
				PermPrescriptionUpdate, PermPrescriptionFill,
			},
		},
		{
			Name:        "Lab",
			Description: "Lab order and result permissions",
			Permissions: []Permission{
				PermLabView, PermLabCreate, PermLabUpdate,
				PermLabProcess, PermLabResults,
			},
		},
		{
			Name:        "Billing",
			Description: "Billing and payment permissions",
			Permissions: []Permission{
				PermBillingView, PermBillingCreate, PermBillingUpdate,
				PermBillingProcess, PermBillingRefund,
			},
		},
		{
			Name:        "Task",
			Description: "Task management permissions",
			Permissions: []Permission{
				PermTaskView, PermTaskCreate, PermTaskUpdate,
				PermTaskAssign, PermTaskComplete,
			},
		},
		{
			Name:        "Shift",
			Description: "Shift scheduling permissions",
			Permissions: []Permission{
				PermShiftView, PermShiftCreate, PermShiftUpdate,
				PermShiftDelete, PermShiftClock,
			},
		},
		{
			Name:        "Document",
			Description: "Document management permissions",
			Permissions: []Permission{
				PermDocumentView, PermDocumentCreate, PermDocumentUpdate,
				PermDocumentDelete, PermDocumentSign,
			},
		},
		{
			Name:        "User",
			Description: "User management permissions",
			Permissions: []Permission{
				PermUserView, PermUserCreate, PermUserUpdate,
				PermUserDelete, PermUserManage,
			},
		},
		{
			Name:        "Tenant",
			Description: "Tenant management permissions",
			Permissions: []Permission{
				PermTenantView, PermTenantUpdate, PermTenantManage,
			},
		},
		{
			Name:        "Inpatient",
			Description: "Inpatient and ward management permissions",
			Permissions: []Permission{
				PermWardView, PermWardCreate, PermWardUpdate, PermWardDelete,
				PermBedView, PermBedUpdate,
				PermAdmissionCreate, PermAdmissionView,
				PermDischargeCreate,
			},
		},
		{
			Name:        "Supply Chain",
			Description: "Supply chain and inventory permissions",
			Permissions: []Permission{
				PermSupplyChainView, PermSupplyChainWrite,
			},
		},
		{
			Name:        "System",
			Description: "System administration permissions",
			Permissions: []Permission{
				PermSettingsView, PermSettingsUpdate,
				PermAnalyticsView, PermAnalyticsWrite, PermReportsView, PermReportsCreate,
				PermSupplyChainView, PermSupplyChainWrite,
				PermAuditView, PermSystemAdmin, PermSystemConfig,
			},
		},
	}
}
