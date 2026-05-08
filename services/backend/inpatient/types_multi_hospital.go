package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type CrossHospitalTransfer struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	FromHospitalID  uuid.UUID  `json:"from_hospital_id"`
	ToHospitalID    uuid.UUID  `json:"to_hospital_id"`
	TransferReason  *string    `json:"transfer_reason,omitempty"`
	Status          string     `json:"status"`
	TransferredAt   *time.Time `json:"transferred_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type SharedResource struct {
	ID                    uuid.UUID `json:"id"`
	TenantID              uuid.UUID `json:"tenant_id"`
	ResourceType          string    `json:"resource_type"`
	ResourceID            uuid.UUID `json:"resource_id"`
	OwningHospitalID      uuid.UUID `json:"owning_hospital_id"`
	SharedWithHospitalID  uuid.UUID `json:"shared_with_hospital_id"`
	Status                string    `json:"status"`
	CreatedAt             time.Time `json:"created_at"`
	UpdatedAt             time.Time `json:"updated_at"`
}

type GroupReport struct {
	ID                uuid.UUID `json:"id"`
	TenantID          uuid.UUID `json:"tenant_id"`
	ReportType        string    `json:"report_type"`
	HospitalsIncluded []string  `json:"hospitals_included,omitempty"`
	ReportData        []byte    `json:"report_data"`
	GeneratedBy       *uuid.UUID `json:"generated_by,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
}

type HospitalGroup struct {
	ID           uuid.UUID  `json:"id"`
	GroupName    string     `json:"group_name"`
	AdminUserID  *uuid.UUID `json:"admin_user_id,omitempty"`
	Status       string     `json:"status"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type WhiteLabelConfig struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	HospitalName     string     `json:"hospital_name"`
	LogoURL          *string    `json:"logo_url,omitempty"`
	PrimaryColor     *string    `json:"primary_color,omitempty"`
	SecondaryColor   *string    `json:"secondary_color,omitempty"`
	CustomDomain     *string    `json:"custom_domain,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type TenantOnboarding struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	HospitalName      string     `json:"hospital_name"`
	AdminEmail        string     `json:"admin_email"`
	OnboardingStatus  string     `json:"onboarding_status"`
	Config            []byte     `json:"config,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type DRConfig struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PrimaryRegion  string     `json:"primary_region"`
	DRRegion       string     `json:"dr_region"`
	RPOMinutes     int        `json:"rpo_minutes"`
	RTOMinutes     int        `json:"rto_minutes"`
	LastDRTest     *time.Time `json:"last_dr_test,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type LBConfig struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	TrafficRule    string    `json:"traffic_rule"`
	Weight         int       `json:"weight"`
	TargetRegion   string    `json:"target_region"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type ShardMapping struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	ShardKey   string    `json:"shard_key"`
	ShardID    int       `json:"shard_id"`
	DBHost     string    `json:"db_host"`
	Status     string    `json:"status"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type MonitoringAlert struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AlertType       string     `json:"alert_type"`
	Severity        string     `json:"severity"`
	Message         string     `json:"message"`
	AcknowledgedBy  *uuid.UUID `json:"acknowledged_by,omitempty"`
	AcknowledgedAt  *time.Time `json:"acknowledged_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
}

type GroupBillingInvoice struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	HospitalID      uuid.UUID `json:"hospital_id"`
	InvoicePeriod   string    `json:"invoice_period"`
	Amount          float64   `json:"amount"`
	Status          string    `json:"status"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type GroupSecurityAudit struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	AuditType  string    `json:"audit_type"`
	Findings   []byte    `json:"findings,omitempty"`
	Status     string    `json:"status"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type CrossHospitalTransferListResponse struct{ Data []CrossHospitalTransfer `json:"data"` }
type SharedResourceListResponse struct{ Data []SharedResource `json:"data"` }
type GroupReportListResponse struct{ Data []GroupReport `json:"data"` }
type HospitalGroupListResponse struct{ Data []HospitalGroup `json:"data"` }
type WhiteLabelConfigListResponse struct{ Data []WhiteLabelConfig `json:"data"` }
type TenantOnboardingListResponse struct{ Data []TenantOnboarding `json:"data"` }
type DRConfigListResponse struct{ Data []DRConfig `json:"data"` }
type LBConfigListResponse struct{ Data []LBConfig `json:"data"` }
type ShardMappingListResponse struct{ Data []ShardMapping `json:"data"` }
type MonitoringAlertListResponse struct{ Data []MonitoringAlert `json:"data"` }
type GroupBillingInvoiceListResponse struct{ Data []GroupBillingInvoice `json:"data"` }
type GroupSecurityAuditListResponse struct{ Data []GroupSecurityAudit `json:"data"` }
