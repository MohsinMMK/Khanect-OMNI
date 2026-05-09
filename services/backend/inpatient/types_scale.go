package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type ScaleTenantQuota struct {
	ID                     uuid.UUID `json:"id"`
	TenantID               uuid.UUID `json:"tenant_id"`
	MaxUsers               int       `json:"max_users"`
	MaxPatients            int       `json:"max_patients"`
	MaxStorageGB           int       `json:"max_storage_gb"`
	MaxAPICallsPerMinute   int       `json:"max_api_calls_per_minute"`
	MaxConcurrentSessions  int       `json:"max_concurrent_sessions"`
	CurrentUsers           int       `json:"current_users"`
	CurrentPatients        int       `json:"current_patients"`
	CurrentStorageGB       float64   `json:"current_storage_gb"`
	QuotaEnforced          bool      `json:"quota_enforced"`
	PlanTier               string    `json:"plan_tier"`
	CreatedAt              time.Time `json:"created_at"`
	UpdatedAt              time.Time `json:"updated_at"`
}

type ScaleFeatureFlag struct {
	ID                uuid.UUID       `json:"id"`
	TenantID          uuid.UUID       `json:"tenant_id"`
	FeatureName       string          `json:"feature_name"`
	FeatureKey        string          `json:"feature_key"`
	Enabled           bool            `json:"enabled"`
	RolloutPercentage int             `json:"rollout_percentage"`
	TargetRoles       []string        `json:"target_roles,omitempty"`
	TargetTiers       []string        `json:"target_tiers,omitempty"`
	Description       *string         `json:"description,omitempty"`
	CreatedBy         *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt         time.Time       `json:"created_at"`
	UpdatedAt         time.Time       `json:"updated_at"`
}

type ScaleWebhook struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	WebhookName       string     `json:"webhook_name"`
	EndpointURL       string     `json:"endpoint_url"`
	EventTypes        []string   `json:"event_types"`
	SecretKey         *string    `json:"secret_key,omitempty"`
	IsActive          bool       `json:"is_active"`
	RetryCount        int        `json:"retry_count"`
	TimeoutSeconds    int        `json:"timeout_seconds"`
	LastTriggeredAt   *time.Time `json:"last_triggered_at,omitempty"`
	LastStatusCode    *int       `json:"last_status_code,omitempty"`
	FailureCount      int        `json:"failure_count"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type ScaleRateLimit struct {
	ID                uuid.UUID `json:"id"`
	TenantID          uuid.UUID `json:"tenant_id"`
	ResourceType      string    `json:"resource_type"`
	LimitPerMinute    int       `json:"limit_per_minute"`
	LimitPerHour      int       `json:"limit_per_hour"`
	LimitPerDay       int       `json:"limit_per_day"`
	BurstAllowance    int       `json:"burst_allowance"`
	CurrentMinuteUsage int      `json:"current_minute_usage"`
	CurrentHourUsage  int       `json:"current_hour_usage"`
	CurrentDayUsage   int       `json:"current_day_usage"`
	IsActive          bool      `json:"is_active"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

type ScaleSSOConfig struct {
	ID                  uuid.UUID       `json:"id"`
	TenantID            uuid.UUID       `json:"tenant_id"`
	Provider            string          `json:"provider"`
	ProviderName        string          `json:"provider_name"`
	MetadataURL         *string         `json:"metadata_url,omitempty"`
	MetadataXML         *string         `json:"metadata_xml,omitempty"`
	EntityID            *string         `json:"entity_id,omitempty"`
	SSOURL              *string         `json:"sso_url,omitempty"`
	SLOURL              *string         `json:"slo_url,omitempty"`
	Certificate         *string         `json:"certificate,omitempty"`
	AttributeMappings   json.RawMessage `json:"attribute_mappings,omitempty"`
	IsActive            bool            `json:"is_active"`
	CreatedAt           time.Time       `json:"created_at"`
	UpdatedAt           time.Time       `json:"updated_at"`
}

type ScaleAPIGateway struct {
	ID                    uuid.UUID `json:"id"`
	TenantID              uuid.UUID `json:"tenant_id"`
	RoutePath             string    `json:"route_path"`
	UpstreamURL           string    `json:"upstream_url"`
	Methods               []string  `json:"methods"`
	AuthRequired          bool      `json:"auth_required"`
	CachingEnabled        bool      `json:"caching_enabled"`
	CacheTTLSeconds       int       `json:"cache_ttl_seconds"`
	RateLimitEnabled      bool      `json:"rate_limit_enabled"`
	RequestTimeoutMs      int       `json:"request_timeout_ms"`
	CircuitBreakerEnabled bool      `json:"circuit_breaker_enabled"`
	IsActive              bool      `json:"is_active"`
	CreatedAt             time.Time `json:"created_at"`
	UpdatedAt             time.Time `json:"updated_at"`
}

type ScaleLoadBalancing struct {
	ID                         uuid.UUID       `json:"id"`
	TenantID                   uuid.UUID       `json:"tenant_id"`
	RuleName                   string          `json:"rule_name"`
	ServiceName                string          `json:"service_name"`
	Algorithm                  string          `json:"algorithm"`
	BackendInstances           json.RawMessage `json:"backend_instances,omitempty"`
	HealthCheckEnabled         bool            `json:"health_check_enabled"`
	HealthCheckIntervalSeconds int             `json:"health_check_interval_seconds"`
	HealthCheckPath            string          `json:"health_check_path"`
	StickySessions             bool            `json:"sticky_sessions"`
	IsActive                   bool            `json:"is_active"`
	CreatedAt                  time.Time       `json:"created_at"`
	UpdatedAt                  time.Time       `json:"updated_at"`
}

type ScaleAutoScaling struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	PolicyName          string    `json:"policy_name"`
	ServiceName         string    `json:"service_name"`
	MetricType          string    `json:"metric_type"`
	ScaleUpThreshold    float64   `json:"scale_up_threshold"`
	ScaleDownThreshold  float64   `json:"scale_down_threshold"`
	MinInstances        int       `json:"min_instances"`
	MaxInstances        int       `json:"max_instances"`
	ScaleUpStep         int       `json:"scale_up_step"`
	ScaleDownStep       int       `json:"scale_down_step"`
	CooldownSeconds     int       `json:"cooldown_seconds"`
	IsActive            bool      `json:"is_active"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

type ScaleDisasterRecovery struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PlanName                string     `json:"plan_name"`
	RecoveryObjectiveRPOMinutes int    `json:"recovery_objective_rpo_minutes"`
	RecoveryObjectiveRTOMinutes int    `json:"recovery_objective_rto_minutes"`
	BackupFrequency         string     `json:"backup_frequency"`
	BackupRetentionDays     int        `json:"backup_retention_days"`
	ReplicationRegions      []string   `json:"replication_regions,omitempty"`
	LastBackupAt            *time.Time `json:"last_backup_at,omitempty"`
	LastDRTestAt            *time.Time `json:"last_dr_test_at,omitempty"`
	DRTestStatus            *string    `json:"dr_test_status,omitempty"`
	IsActive                bool       `json:"is_active"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type ScaleBackupJob struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	JobName             string     `json:"job_name"`
	BackupType          string     `json:"backup_type"`
	TargetResource      string     `json:"target_resource"`
	ScheduleCron        string     `json:"schedule_cron"`
	StorageLocation     string     `json:"storage_location"`
	EncryptionEnabled   bool       `json:"encryption_enabled"`
	CompressionEnabled  bool       `json:"compression_enabled"`
	LastRunAt           *time.Time `json:"last_run_at,omitempty"`
	LastStatus          *string    `json:"last_status,omitempty"`
	LastSizeBytes       *int64     `json:"last_size_bytes,omitempty"`
	RetentionDays       int        `json:"retention_days"`
	IsActive            bool       `json:"is_active"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type ScaleMonitoringMetric struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	MetricName     string    `json:"metric_name"`
	MetricCategory string    `json:"metric_category"`
	MetricValue    float64   `json:"metric_value"`
	MetricUnit     *string   `json:"metric_unit,omitempty"`
	ResourceID     *string   `json:"resource_id,omitempty"`
	ResourceType   *string   `json:"resource_type,omitempty"`
	CollectedAt    time.Time `json:"collected_at"`
	CreatedAt      time.Time `json:"created_at"`
}

type ScaleAlertingRule struct {
	ID                     uuid.UUID `json:"id"`
	TenantID               uuid.UUID `json:"tenant_id"`
	RuleName               string    `json:"rule_name"`
	RuleDescription        *string   `json:"rule_description,omitempty"`
	MetricName             string    `json:"metric_name"`
	ConditionOperator      string    `json:"condition_operator"`
	ThresholdValue         float64   `json:"threshold_value"`
	DurationMinutes        int       `json:"duration_minutes"`
	Severity               string    `json:"severity"`
	NotificationChannels   []string  `json:"notification_channels"`
	AutoResolve            bool      `json:"auto_resolve"`
	IsActive               bool      `json:"is_active"`
	CreatedAt              time.Time `json:"created_at"`
	UpdatedAt              time.Time `json:"updated_at"`
}

// Response wrappers
type ScaleTenantQuotaListResponse struct{ Data []ScaleTenantQuota `json:"data"` }
type ScaleFeatureFlagListResponse struct{ Data []ScaleFeatureFlag `json:"data"` }
type ScaleWebhookListResponse struct{ Data []ScaleWebhook `json:"data"` }
type ScaleRateLimitListResponse struct{ Data []ScaleRateLimit `json:"data"` }
type ScaleSSOConfigListResponse struct{ Data []ScaleSSOConfig `json:"data"` }
type ScaleAPIGatewayListResponse struct{ Data []ScaleAPIGateway `json:"data"` }
type ScaleLoadBalancingListResponse struct{ Data []ScaleLoadBalancing `json:"data"` }
type ScaleAutoScalingListResponse struct{ Data []ScaleAutoScaling `json:"data"` }
type ScaleDisasterRecoveryListResponse struct{ Data []ScaleDisasterRecovery `json:"data"` }
type ScaleBackupJobListResponse struct{ Data []ScaleBackupJob `json:"data"` }
type ScaleMonitoringMetricListResponse struct{ Data []ScaleMonitoringMetric `json:"data"` }
type ScaleAlertingRuleListResponse struct{ Data []ScaleAlertingRule `json:"data"` }
