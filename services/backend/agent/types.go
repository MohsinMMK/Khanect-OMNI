package agent

import (
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
)

type CompatRole string

const (
	CompatRoleAdmin    CompatRole = "admin"
	CompatRoleProvider CompatRole = "provider"
	CompatRoleNurse    CompatRole = "nurse"
	CompatRoleStaff    CompatRole = "staff"
	CompatRolePatient  CompatRole = "patient"
)

func NormalizeCompatRole(role string) CompatRole {
	switch strings.ToLower(strings.TrimSpace(role)) {
	case "super_admin", "admin":
		return CompatRoleAdmin
	case "provider":
		return CompatRoleProvider
	case "nurse":
		return CompatRoleNurse
	case "fulfillment", "facilities", "staff":
		return CompatRoleStaff
	case "patient":
		return CompatRolePatient
	default:
		return CompatRolePatient
	}
}

func permissionsForCompatRole(role CompatRole) []string {
	switch role {
	case CompatRoleAdmin:
		return []string{"read:ai", "write:ai", "admin:ai", "read:patients", "write:appointments"}
	case CompatRoleProvider:
		return []string{"read:ai", "write:ai", "read:patients", "write:notes"}
	case CompatRoleNurse:
		return []string{"read:ai", "read:patients", "write:notes"}
	case CompatRoleStaff:
		return []string{"read:ai", "write:appointments"}
	default:
		return []string{"read:ai", "write:self"}
	}
}

type TenantResponse struct {
	TenantID    string   `json:"tenant_id"`
	TenantSlug  string   `json:"tenant_slug"`
	TenantName  string   `json:"tenant_name,omitempty"`
	Role        string   `json:"role"`
	UserID      string   `json:"user_id,omitempty"`
	Permissions []string `json:"permissions"`
}

type ToolCall struct {
	ToolName        string         `json:"tool_name"`
	Arguments       map[string]any `json:"arguments"`
	Result          any            `json:"result,omitempty"`
	Error           string         `json:"error,omitempty"`
	ExecutionTimeMS float64        `json:"execution_time_ms,omitempty"`
}

type AgentQueryRequest struct {
	Query     string         `json:"query"`
	Context   map[string]any `json:"context,omitempty"`
	SessionID string         `json:"session_id,omitempty"`
	Stream    bool           `json:"stream,omitempty"`
}

type AgentQueryResponse struct {
	Content            string     `json:"content"`
	SessionID          string     `json:"session_id"`
	ToolCalls          []ToolCall `json:"tool_calls"`
	TokensUsed         int        `json:"tokens_used"`
	PromptTokens       int        `json:"prompt_tokens"`
	CompletionTokens   int        `json:"completion_tokens"`
	Model              string     `json:"model"`
	AgentName          string     `json:"agent_name,omitempty"`
	Provider           string     `json:"provider,omitempty"`
	ProviderModel      string     `json:"provider_model,omitempty"`
	TraceID            string     `json:"trace_id,omitempty"`
	SafetyChecksPassed bool       `json:"safety_checks_passed"`
	ProcessingTimeMS   float64    `json:"processing_time_ms"`
	CreatedAt          time.Time  `json:"created_at"`
}

type StreamChunk struct {
	Type     string    `json:"type"`
	Content  string    `json:"content,omitempty"`
	ToolCall *ToolCall `json:"tool_call,omitempty"`
	Error    string    `json:"error,omitempty"`
}

type ToolInfo struct {
	Name         string         `json:"name"`
	Description  string         `json:"description"`
	RequiredRole string         `json:"required_role,omitempty"`
	ReadOnly     bool           `json:"read_only"`
	Parameters   map[string]any `json:"parameters,omitempty"`
}

type ToolsListResponse struct {
	Tools []ToolInfo `json:"tools"`
	Total int        `json:"total"`
}

type SafetyCheckResponse struct {
	OriginalLength    int      `json:"original_length"`
	HasPII            bool     `json:"has_pii"`
	HasBlockedContent bool     `json:"has_blocked_content"`
	SensitiveKeywords []string `json:"sensitive_keywords"`
	Warnings          []string `json:"warnings"`
	Redacted          *string  `json:"redacted"`
}

type DepartmentRecommendation struct {
	RecommendedDepartment  string   `json:"recommended_department"`
	AlternativeDepartments []string `json:"alternative_departments"`
	Confidence             float64  `json:"confidence"`
	Rationale              string   `json:"rationale"`
}

type TriageRequest struct {
	Symptoms           []string `json:"symptoms"`
	PatientContextJSON string   `json:"patient_context_json,omitempty"`
}

type BookingDraft struct {
	PatientID       string `json:"patient_id,omitempty"`
	DoctorID        string `json:"doctor_id,omitempty"`
	DoctorName      string `json:"doctor_name,omitempty"`
	Department      string `json:"department,omitempty"`
	ScheduledAt     string `json:"scheduled_at,omitempty"`
	DurationMinutes int    `json:"duration_minutes,omitempty"`
	Reason          string `json:"reason,omitempty"`
	Status          string `json:"status,omitempty"`
}

type BookingDetails struct {
	Status          string `json:"status,omitempty"`
	ScheduledAt     string `json:"scheduled_at,omitempty"`
	DurationMinutes int    `json:"duration_minutes,omitempty"`
	ProviderID      string `json:"provider_id,omitempty"`
	DepartmentID    string `json:"department_id,omitempty"`
}

type TriageResponse struct {
	Urgency                  string                    `json:"urgency"`
	Confidence               float64                   `json:"confidence"`
	RoutingRecommendation    string                    `json:"routing_recommendation"`
	RedFlags                 []string                  `json:"red_flags"`
	Disclaimer               string                    `json:"disclaimer"`
	DepartmentRecommendation *DepartmentRecommendation `json:"department_recommendation,omitempty"`
	ProcessingTimeMS         float64                   `json:"processing_time_ms"`
}

type SlotsRequest struct {
	Department      string `json:"department"`
	Date            string `json:"date"`
	DoctorID        string `json:"doctor_id,omitempty"`
	DurationMinutes int    `json:"duration_minutes,omitempty"`
}

type SlotInfo struct {
	SlotID          string `json:"slot_id"`
	DoctorID        string `json:"doctor_id"`
	DoctorName      string `json:"doctor_name"`
	Department      string `json:"department"`
	StartTime       string `json:"start_time"`
	EndTime         string `json:"end_time"`
	DurationMinutes int    `json:"duration_minutes"`
	Date            string `json:"date"`
}

type SlotsResponse struct {
	Slots      []SlotInfo `json:"slots"`
	Total      int        `json:"total"`
	Department string     `json:"department"`
	Date       string     `json:"date"`
}

type BookingRequest struct {
	PatientID            string   `json:"patient_id"`
	Slot                 SlotInfo `json:"slot"`
	Reason               string   `json:"reason"`
	ConfirmationRequired *bool    `json:"confirmation_required,omitempty"`
	Notes                *string  `json:"notes,omitempty"`
}

type BookingResponse struct {
	Status            string          `json:"status"`
	AppointmentID     string          `json:"appointment_id,omitempty"`
	ConfirmationToken string          `json:"confirmation_token,omitempty"`
	Draft             *BookingDraft   `json:"draft,omitempty"`
	Message           string          `json:"message"`
	Details           *BookingDetails `json:"details,omitempty"`
}

type CancelBookingRequest struct {
	AppointmentID string `json:"appointment_id"`
	Reason        string `json:"reason,omitempty"`
}

type RescheduleRequest struct {
	AppointmentID        string   `json:"appointment_id"`
	NewSlot              SlotInfo `json:"new_slot"`
	ConfirmationRequired *bool    `json:"confirmation_required,omitempty"`
}

type ConfirmationRequest struct {
	ConfirmationToken string `json:"confirmation_token"`
	Confirmed         *bool  `json:"confirmed,omitempty"`
}

type BookingConfirmationAction string

const (
	BookingConfirmationActionCreate     BookingConfirmationAction = "create"
	BookingConfirmationActionReschedule BookingConfirmationAction = "reschedule"
)

type BookingConfirmationStatus string

const (
	BookingConfirmationStatusPending   BookingConfirmationStatus = "pending"
	BookingConfirmationStatusConfirmed BookingConfirmationStatus = "confirmed"
	BookingConfirmationStatusCancelled BookingConfirmationStatus = "cancelled"
	BookingConfirmationStatusExpired   BookingConfirmationStatus = "expired"
)

type BookingConfirmation struct {
	ID            uuid.UUID                 `json:"id"`
	Token         string                    `json:"token"`
	TenantID      uuid.UUID                 `json:"tenant_id"`
	UserID        string                    `json:"user_id"`
	Action        BookingConfirmationAction `json:"action"`
	AppointmentID *string                   `json:"appointment_id,omitempty"`
	Payload       json.RawMessage           `json:"payload"`
	Status        BookingConfirmationStatus `json:"status"`
	ExpiresAt     time.Time                 `json:"expires_at"`
	CreatedAt     time.Time                 `json:"created_at"`
	UpdatedAt     time.Time                 `json:"updated_at"`
	ResolvedAt    *time.Time                `json:"resolved_at,omitempty"`
}

type DeepWorkRequest struct {
	Goal         string `json:"goal"`
	AgentName    string `json:"agent_name,omitempty"`
	ContextJSON  string `json:"context_json,omitempty"`
	MaxSteps     int    `json:"max_steps,omitempty"`
	MaxCostCents int    `json:"max_cost_cents,omitempty"`
}

const (
	DefaultDeepWorkAgentName    = "orchestrator"
	DefaultDeepWorkMaxSteps     = 10
	DefaultDeepWorkMaxCostCents = 2500
)

func (r *DeepWorkRequest) Normalize() {
	if strings.TrimSpace(r.AgentName) == "" {
		r.AgentName = DefaultDeepWorkAgentName
	}
	if r.MaxSteps <= 0 {
		r.MaxSteps = DefaultDeepWorkMaxSteps
	}
	if r.MaxCostCents <= 0 {
		r.MaxCostCents = DefaultDeepWorkMaxCostCents
	}
	if strings.TrimSpace(r.ContextJSON) == "" {
		r.ContextJSON = "{}"
	}
}

func (r DeepWorkRequest) Validate() error {
	if strings.TrimSpace(r.Goal) == "" {
		return fmt.Errorf("goal is required")
	}
	if r.MaxSteps < 0 {
		return fmt.Errorf("max_steps must be positive")
	}
	if r.MaxCostCents < 0 {
		return fmt.Errorf("max_cost_cents must be positive")
	}
	return nil
}

type JobStatus string

const (
	JobStatusPending   JobStatus = "pending"
	JobStatusRunning   JobStatus = "running"
	JobStatusPaused    JobStatus = "paused"
	JobStatusCompleted JobStatus = "completed"
	JobStatusFailed    JobStatus = "failed"
	JobStatusCancelled JobStatus = "cancelled"
)

func (s JobStatus) IsValid() bool {
	switch s {
	case JobStatusPending, JobStatusRunning, JobStatusPaused, JobStatusCompleted, JobStatusFailed, JobStatusCancelled:
		return true
	default:
		return false
	}
}

type StepPhase string

const (
	StepPhasePlan    StepPhase = "plan"
	StepPhaseAct     StepPhase = "act"
	StepPhaseObserve StepPhase = "observe"
)

type AgentJob struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	UserID           string          `json:"user_id"`
	Status           JobStatus       `json:"status"`
	Goal             string          `json:"goal"`
	AgentName        string          `json:"agent_name"`
	Context          json.RawMessage `json:"context,omitempty"`
	CurrentPlan      json.RawMessage `json:"current_plan,omitempty"`
	Artifacts        json.RawMessage `json:"artifacts,omitempty"`
	MaxSteps         int             `json:"max_steps"`
	StepCount        int             `json:"step_count"`
	MaxCostCents     int             `json:"max_cost_cents"`
	SpentCostCents   int             `json:"spent_cost_cents"`
	ConfirmationMode *string         `json:"confirmation_mode,omitempty"`
	LastError        *string         `json:"last_error,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
	StartedAt        *time.Time      `json:"started_at,omitempty"`
	CompletedAt      *time.Time      `json:"completed_at,omitempty"`
}

type AgentJobStep struct {
	ID         uuid.UUID       `json:"id"`
	JobID      uuid.UUID       `json:"job_id"`
	TenantID   uuid.UUID       `json:"tenant_id"`
	StepIndex  int             `json:"step_index"`
	Phase      StepPhase       `json:"phase"`
	Title      string          `json:"title"`
	Summary    string          `json:"summary"`
	Input      json.RawMessage `json:"input,omitempty"`
	Output     json.RawMessage `json:"output,omitempty"`
	TokensUsed int             `json:"tokens_used"`
	CostCents  int             `json:"cost_cents"`
	DurationMS int             `json:"duration_ms"`
	CreatedAt  time.Time       `json:"created_at"`
}

type JobsListResponse struct {
	Jobs  []AgentJob `json:"jobs"`
	Total int        `json:"total"`
}

type JobStepsResponse struct {
	Steps []AgentJobStep `json:"steps"`
	Total int            `json:"total"`
}

type ServiceStatsResponse struct {
	Service map[string]any `json:"service"`
	Tools   map[string]any `json:"tools"`
	Tenant  map[string]any `json:"tenant"`
}
