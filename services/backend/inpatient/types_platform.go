package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type PlatformAPIGateway struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	GatewayName            string     `json:"gateway_name"`
	GatewayVersion         *string    `json:"gateway_version,omitempty"`
	EndpointURL            *string    `json:"endpoint_url,omitempty"`
	AuthType               *string    `json:"auth_type,omitempty"`
	RateLimitRequests      int        `json:"rate_limit_requests"`
	RateLimitWindowSeconds int        `json:"rate_limit_window_seconds"`
	TimeoutSeconds         int        `json:"timeout_seconds"`
	RetryCount             int        `json:"retry_count"`
	CircuitBreakerEnabled  *bool      `json:"circuit_breaker_enabled,omitempty"`
	LoggingEnabled         *bool      `json:"logging_enabled,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type PlatformDeveloperPortal struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PortalName      string     `json:"portal_name"`
	PortalURL       *string    `json:"portal_url,omitempty"`
	APIDocsURL      *string    `json:"api_docs_url,omitempty"`
	SDKDownloadURL  *string    `json:"sdk_download_url,omitempty"`
	WebhookDocsURL  *string    `json:"webhook_docs_url,omitempty"`
	SampleCodeURL   *string    `json:"sample_code_url,omitempty"`
	ChangelogURL    *string    `json:"changelog_url,omitempty"`
	SupportEmail    *string    `json:"support_email,omitempty"`
	SupportSlack    *string    `json:"support_slack,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PlatformPartnerIntegration struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PartnerName   string     `json:"partner_name"`
	PartnerType   *string    `json:"partner_type,omitempty"`
	IntegrationName *string  `json:"integration_name,omitempty"`
	APIKey        *string    `json:"api_key,omitempty"`
	WebhookURL    *string    `json:"webhook_url,omitempty"`
	EventTypes    *string    `json:"event_types,omitempty"`
	LastSyncDate  *time.Time `json:"last_sync_date,omitempty"`
	SyncStatus    string     `json:"sync_status"`
	ErrorCount    int        `json:"error_count"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type PlatformMarketplace struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AppName         string     `json:"app_name"`
	AppVersion      *string    `json:"app_version,omitempty"`
	DeveloperName   *string    `json:"developer_name,omitempty"`
	Category        *string    `json:"category,omitempty"`
	Description     *string    `json:"description,omitempty"`
	PricingModel    *string    `json:"pricing_model,omitempty"`
	Price           *float64   `json:"price,omitempty"`
	InstallCount    int        `json:"install_count"`
	Rating          *float64   `json:"rating,omitempty"`
	ReviewCount     int        `json:"review_count"`
	AppIconURL      *string    `json:"app_icon_url,omitempty"`
	AppScreenshots  *string    `json:"app_screenshots,omitempty"`
	Changelog       *string    `json:"changelog,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PlatformPlugin struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PluginName     string     `json:"plugin_name"`
	PluginVersion  *string    `json:"plugin_version,omitempty"`
	PluginType     *string    `json:"plugin_type,omitempty"`
	HookPoints     *string    `json:"hook_points,omitempty"`
	ConfigSchema   []byte     `json:"config_schema,omitempty"`
	DefaultConfig  []byte     `json:"default_config,omitempty"`
	Enabled        *bool      `json:"enabled,omitempty"`
	Priority       int        `json:"priority"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type PlatformDeployment struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	DeploymentName  string     `json:"deployment_name"`
	Environment     *string    `json:"environment,omitempty"`
	Region          *string    `json:"region,omitempty"`
	VersionTag      *string    `json:"version_tag,omitempty"`
	GitCommit       *string    `json:"git_commit,omitempty"`
	BuildID         *string    `json:"build_id,omitempty"`
	DeployDate      *time.Time `json:"deploy_date,omitempty"`
	DeployedBy      *string    `json:"deployed_by,omitempty"`
	RollbackVersion *string    `json:"rollback_version,omitempty"`
	HealthCheckURL  *string    `json:"health_check_url,omitempty"`
	MetricsURL      *string    `json:"metrics_url,omitempty"`
	LogsURL         *string    `json:"logs_url,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PlatformFeatureFlag struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	FlagName            string     `json:"flag_name"`
	FlagKey             string     `json:"flag_key"`
	Description         *string    `json:"description,omitempty"`
	DefaultValue        *string    `json:"default_value,omitempty"`
	AllowedValues       *string    `json:"allowed_values,omitempty"`
	RolloutPercentage   int        `json:"rollout_percentage"`
	TargetUserSegments  *string    `json:"target_user_segments,omitempty"`
	TargetTenants       *string    `json:"target_tenants,omitempty"`
	Enabled             *bool      `json:"enabled,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type PlatformWebhook struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	WebhookName      string     `json:"webhook_name"`
	EventType        string     `json:"event_type"`
	EndpointURL      string     `json:"endpoint_url"`
	HTTPMethod       *string    `json:"http_method,omitempty"`
	Headers          []byte     `json:"headers,omitempty"`
	PayloadTemplate  *string    `json:"payload_template,omitempty"`
	Secret           *string    `json:"secret,omitempty"`
	RetryPolicy      *string    `json:"retry_policy,omitempty"`
	MaxRetries       int        `json:"max_retries"`
	TimeoutSeconds   int        `json:"timeout_seconds"`
	LastTriggeredAt  *time.Time `json:"last_triggered_at,omitempty"`
	SuccessCount     int        `json:"success_count"`
	FailureCount     int        `json:"failure_count"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type PlatformAuditLog struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	UserID        *uuid.UUID `json:"user_id,omitempty"`
	Action        string     `json:"action"`
	ResourceType  *string    `json:"resource_type,omitempty"`
	ResourceID    *string    `json:"resource_id,omitempty"`
	OldValues     []byte     `json:"old_values,omitempty"`
	NewValues     []byte     `json:"new_values,omitempty"`
	IPAddress     *string    `json:"ip_address,omitempty"`
	UserAgent     *string    `json:"user_agent,omitempty"`
	SessionID     *string    `json:"session_id,omitempty"`
	Success       *bool      `json:"success,omitempty"`
	ErrorMessage  *string    `json:"error_message,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
}

type PlatformRateLimit struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	LimitName       string     `json:"limit_name"`
	LimitType       *string    `json:"limit_type,omitempty"`
	MaxRequests     int        `json:"max_requests"`
	WindowSeconds   int        `json:"window_seconds"`
	BurstSize       int        `json:"burst_size"`
	Scope           *string    `json:"scope,omitempty"`
	TargetResource  *string    `json:"target_resource,omitempty"`
	CurrentUsage    int        `json:"current_usage"`
	ResetAt         *time.Time `json:"reset_at,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PlatformServiceHealth struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ServiceName        string     `json:"service_name"`
	ServiceVersion     *string    `json:"service_version,omitempty"`
	HealthCheckURL     *string    `json:"health_check_url,omitempty"`
	UptimePercentage   *float64   `json:"uptime_percentage,omitempty"`
	AvgResponseTimeMs  *int       `json:"avg_response_time_ms,omitempty"`
	ErrorRate          *float64   `json:"error_rate,omitempty"`
	LastCheckedAt      *time.Time `json:"last_checked_at,omitempty"`
	LastIncidentAt     *time.Time `json:"last_incident_at,omitempty"`
	IncidentCount      int        `json:"incident_count"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type PlatformChangelog struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	VersionTag           string     `json:"version_tag"`
	ReleaseDate          *time.Time `json:"release_date,omitempty"`
	ReleaseNotes         *string    `json:"release_notes,omitempty"`
	BreakingChanges      *string    `json:"breaking_changes,omitempty"`
	DeprecationNotices   *string    `json:"deprecation_notices,omitempty"`
	SecurityFixes        *string    `json:"security_fixes,omitempty"`
	BugFixes             *string    `json:"bug_fixes,omitempty"`
	Features             *string    `json:"features,omitempty"`
	PublishedBy          *string    `json:"published_by,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type PlatformV1Readiness struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	ChecklistItem string     `json:"checklist_item"`
	Category      *string    `json:"category,omitempty"`
	Priority      *string    `json:"priority,omitempty"`
	Completed     *bool      `json:"completed,omitempty"`
	CompletedBy   *uuid.UUID `json:"completed_by,omitempty"`
	CompletedAt   *time.Time `json:"completed_at,omitempty"`
	Notes         *string    `json:"notes,omitempty"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// Response wrappers
type PlatformAPIGatewayListResponse struct{ Data []PlatformAPIGateway `json:"data"` }
type PlatformDeveloperPortalListResponse struct{ Data []PlatformDeveloperPortal `json:"data"` }
type PlatformPartnerIntegrationListResponse struct{ Data []PlatformPartnerIntegration `json:"data"` }
type PlatformMarketplaceListResponse struct{ Data []PlatformMarketplace `json:"data"` }
type PlatformPluginListResponse struct{ Data []PlatformPlugin `json:"data"` }
type PlatformDeploymentListResponse struct{ Data []PlatformDeployment `json:"data"` }
type PlatformFeatureFlagListResponse struct{ Data []PlatformFeatureFlag `json:"data"` }
type PlatformWebhookListResponse struct{ Data []PlatformWebhook `json:"data"` }
type PlatformAuditLogListResponse struct{ Data []PlatformAuditLog `json:"data"` }
type PlatformRateLimitListResponse struct{ Data []PlatformRateLimit `json:"data"` }
type PlatformServiceHealthListResponse struct{ Data []PlatformServiceHealth `json:"data"` }
type PlatformChangelogListResponse struct{ Data []PlatformChangelog `json:"data"` }
type PlatformV1ReadinessListResponse struct{ Data []PlatformV1Readiness `json:"data"` }
