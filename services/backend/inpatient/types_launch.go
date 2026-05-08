package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type E2ETestResult struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	TestSuite     string     `json:"test_suite"`
	TestName      string     `json:"test_name"`
	Status        string     `json:"status"`
	DurationMs    *int       `json:"duration_ms,omitempty"`
	ErrorMessage  *string    `json:"error_message,omitempty"`
	ScreenshotURL *string    `json:"screenshot_url,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
}

type PerformanceBenchmark struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	BenchmarkName string `json:"benchmark_name"`
	Metric     string    `json:"metric"`
	Value      float64   `json:"value"`
	Unit       string    `json:"unit"`
	Threshold  *float64  `json:"threshold,omitempty"`
	Status     string    `json:"status"`
	CreatedAt  time.Time `json:"created_at"`
}

type SecurityAudit struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	AuditName    string     `json:"audit_name"`
	Severity     string     `json:"severity"`
	Finding      string     `json:"finding"`
	Remediation  *string    `json:"remediation,omitempty"`
	Status       string     `json:"status"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type LoadTestResult struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	TestName            string    `json:"test_name"`
	ConcurrentUsers     int       `json:"concurrent_users"`
	RequestsPerSecond   *float64  `json:"requests_per_second,omitempty"`
	AvgResponseMs       *int      `json:"avg_response_ms,omitempty"`
	P95ResponseMs       *int      `json:"p95_response_ms,omitempty"`
	ErrorRatePercent    *float64  `json:"error_rate_percent,omitempty"`
	Status              string    `json:"status"`
	CreatedAt           time.Time `json:"created_at"`
}

type ChaosExperiment struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	ExperimentName   string     `json:"experiment_name"`
	TargetService    string     `json:"target_service"`
	FaultType        string     `json:"fault_type"`
	DurationSeconds  int        `json:"duration_seconds"`
	Status           string     `json:"status"`
	ResultSummary    *string    `json:"result_summary,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type ProjectDocument struct {
	ID         uuid.UUID  `json:"id"`
	TenantID   uuid.UUID  `json:"tenant_id"`
	DocType    string     `json:"doc_type"`
	Title      string     `json:"title"`
	Content    *string    `json:"content,omitempty"`
	Version    string     `json:"version"`
	Status     string     `json:"status"`
	CreatedAt  time.Time  `json:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at"`
}

type TrainingMaterial struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	MaterialType string    `json:"material_type"`
	Title       string     `json:"title"`
	ContentURL  *string    `json:"content_url,omitempty"`
	TargetRole  *string    `json:"target_role,omitempty"`
	Status      string     `json:"status"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type PilotChecklist struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	ChecklistName    string     `json:"checklist_name"`
	Items            []byte     `json:"items,omitempty"`
	CompletedItems   int        `json:"completed_items"`
	TotalItems       int        `json:"total_items"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type GoLiveRunbook struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	RunbookName   string     `json:"runbook_name"`
	Steps         []byte     `json:"steps,omitempty"`
	RollbackPlan  []byte     `json:"rollback_plan,omitempty"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type MonitoringDashboard struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	DashboardName   string     `json:"dashboard_name"`
	DashboardConfig []byte     `json:"dashboard_config,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type AlertingRule struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	RuleName               string     `json:"rule_name"`
	Condition              string     `json:"condition"`
	ThresholdValue         *float64   `json:"threshold_value,omitempty"`
	NotificationChannels   []string   `json:"notification_channels,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type SupportEscalation struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	IssueType        string     `json:"issue_type"`
	Severity         string     `json:"severity"`
	Description      string     `json:"description"`
	AssignedTo       *uuid.UUID `json:"assigned_to,omitempty"`
	EscalationLevel  int        `json:"escalation_level"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// Response wrappers
type E2ETestResultListResponse struct{ Data []E2ETestResult `json:"data"` }
type PerformanceBenchmarkListResponse struct{ Data []PerformanceBenchmark `json:"data"` }
type SecurityAuditListResponse struct{ Data []SecurityAudit `json:"data"` }
type LoadTestResultListResponse struct{ Data []LoadTestResult `json:"data"` }
type ChaosExperimentListResponse struct{ Data []ChaosExperiment `json:"data"` }
type ProjectDocumentListResponse struct{ Data []ProjectDocument `json:"data"` }
type TrainingMaterialListResponse struct{ Data []TrainingMaterial `json:"data"` }
type PilotChecklistListResponse struct{ Data []PilotChecklist `json:"data"` }
type GoLiveRunbookListResponse struct{ Data []GoLiveRunbook `json:"data"` }
type MonitoringDashboardListResponse struct{ Data []MonitoringDashboard `json:"data"` }
type AlertingRuleListResponse struct{ Data []AlertingRule `json:"data"` }
type SupportEscalationListResponse struct{ Data []SupportEscalation `json:"data"` }
