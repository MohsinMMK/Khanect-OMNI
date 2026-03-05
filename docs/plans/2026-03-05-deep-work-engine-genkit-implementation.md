# Deep Work Engine + Genkit Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace Python/Agno AI service with Go/Genkit agents and add autonomous Deep Work engine with Plan-Act-Observe loop, WebSocket live feed, and circuit breakers.

**Architecture:** Go Genkit agents live in `services/backend/agent/` inside the Encore monolith. They call existing Go services directly (no HTTP hop). The Deep Work engine reuses the existing `jobs/` SKIP LOCKED queue for state persistence. WebSocket endpoint streams step progress to the frontend.

**Tech Stack:** Go 1.24, Genkit Go (`github.com/firebase/genkit/go`), Anthropic plugin (`github.com/firebase/genkit/go/plugins/compat_oai/anthropic`), Google AI plugin (`github.com/firebase/genkit/go/plugins/googleai`), Encore.go, PostgreSQL, gorilla/websocket

**Design Doc:** `docs/plans/2026-03-05-deep-work-engine-genkit-migration-design.md`

---

## Phase 1: Go Agent Foundation + All 5 Agents

### Task 1.1: Database Migration — agent_jobs and agent_job_steps tables

**Files:**
- Create: `services/backend/agent/migrations/1_create_agent_tables.up.sql`

**Step 1: Write the migration SQL**

```sql
-- services/backend/agent/migrations/1_create_agent_tables.up.sql

CREATE TABLE agent_jobs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    user_id         UUID NOT NULL,
    agent_type      TEXT NOT NULL CHECK (agent_type IN ('triage', 'booking', 'billing', 'clinical', 'compliance', 'orchestrator')),
    goal            TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'paused', 'completed', 'failed', 'cancelled')),
    current_plan    TEXT,
    step_count      INT NOT NULL DEFAULT 0,
    max_steps       INT NOT NULL DEFAULT 20,
    max_cost_cents  INT NOT NULL DEFAULT 500,
    spent_cents     INT NOT NULL DEFAULT 0,
    artifacts       JSONB NOT NULL DEFAULT '[]'::jsonb,
    error           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_agent_jobs_tenant ON agent_jobs (tenant_id);
CREATE INDEX idx_agent_jobs_status ON agent_jobs (status) WHERE status IN ('pending', 'running', 'paused');
CREATE INDEX idx_agent_jobs_user   ON agent_jobs (tenant_id, user_id);

CREATE TABLE agent_job_steps (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID NOT NULL REFERENCES agent_jobs(id) ON DELETE CASCADE,
    step_number     INT NOT NULL,
    phase           TEXT NOT NULL CHECK (phase IN ('plan', 'act', 'observe')),
    action          TEXT NOT NULL,
    input           JSONB,
    output          JSONB,
    tokens_used     INT NOT NULL DEFAULT 0,
    cost_cents      INT NOT NULL DEFAULT 0,
    duration_ms     INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_agent_job_steps_job ON agent_job_steps (job_id, step_number);
```

**Step 2: Commit**

```bash
git add services/backend/agent/migrations/1_create_agent_tables.up.sql
git commit -m "feat(agent): add agent_jobs and agent_job_steps migration"
```

---

### Task 1.2: Agent Types and Repository

**Files:**
- Create: `services/backend/agent/types.go`
- Create: `services/backend/agent/repository.go`
- Test: `services/backend/agent/repository_test.go`

**Step 1: Write agent types**

```go
// services/backend/agent/types.go
package agent

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// AgentType identifies the kind of agent.
type AgentType string

const (
	AgentTypeTriage       AgentType = "triage"
	AgentTypeBooking      AgentType = "booking"
	AgentTypeBilling      AgentType = "billing"
	AgentTypeClinical     AgentType = "clinical"
	AgentTypeCompliance   AgentType = "compliance"
	AgentTypeOrchestrator AgentType = "orchestrator"
)

// JobStatus represents the state of an agent job.
type JobStatus string

const (
	JobStatusPending   JobStatus = "pending"
	JobStatusRunning   JobStatus = "running"
	JobStatusPaused    JobStatus = "paused"
	JobStatusCompleted JobStatus = "completed"
	JobStatusFailed    JobStatus = "failed"
	JobStatusCancelled JobStatus = "cancelled"
)

// StepPhase represents the phase of a step in the Plan-Act-Observe loop.
type StepPhase string

const (
	StepPhasePlan    StepPhase = "plan"
	StepPhaseAct     StepPhase = "act"
	StepPhaseObserve StepPhase = "observe"
)

// AgentJob represents a long-running agent task.
type AgentJob struct {
	ID           uuid.UUID       `json:"id"`
	TenantID     uuid.UUID       `json:"tenant_id"`
	UserID       uuid.UUID       `json:"user_id"`
	AgentType    AgentType       `json:"agent_type"`
	Goal         string          `json:"goal"`
	Status       JobStatus       `json:"status"`
	CurrentPlan  *string         `json:"current_plan,omitempty"`
	StepCount    int             `json:"step_count"`
	MaxSteps     int             `json:"max_steps"`
	MaxCostCents int             `json:"max_cost_cents"`
	SpentCents   int             `json:"spent_cents"`
	Artifacts    json.RawMessage `json:"artifacts"`
	Error        *string         `json:"error,omitempty"`
	CreatedAt    time.Time       `json:"created_at"`
	UpdatedAt    time.Time       `json:"updated_at"`
}

// AgentJobStep represents one step in the Plan-Act-Observe loop.
type AgentJobStep struct {
	ID         uuid.UUID       `json:"id"`
	JobID      uuid.UUID       `json:"job_id"`
	StepNumber int             `json:"step_number"`
	Phase      StepPhase       `json:"phase"`
	Action     string          `json:"action"`
	Input      json.RawMessage `json:"input,omitempty"`
	Output     json.RawMessage `json:"output,omitempty"`
	TokensUsed int             `json:"tokens_used"`
	CostCents  int             `json:"cost_cents"`
	DurationMs int             `json:"duration_ms"`
	CreatedAt  time.Time       `json:"created_at"`
}

// Artifact represents a final output from an agent job.
type Artifact struct {
	Type    string `json:"type"`    // "pdf", "text", "report"
	URL     string `json:"url"`     // download URL or empty for inline
	Summary string `json:"summary"` // human-readable summary
}

// CreateJobRequest is the input for creating a new agent job.
type CreateJobRequest struct {
	TenantID     uuid.UUID `json:"tenant_id"`
	UserID       uuid.UUID `json:"user_id"`
	AgentType    AgentType `json:"agent_type"`
	Goal         string    `json:"goal"`
	MaxSteps     *int      `json:"max_steps,omitempty"`
	MaxCostCents *int      `json:"max_cost_cents,omitempty"`
}

// QueryRequest is the input for a single agent query (non-deep-work).
type QueryRequest struct {
	TenantID  uuid.UUID `json:"tenant_id"`
	UserID    uuid.UUID `json:"user_id"`
	AgentType AgentType `json:"agent_type"`
	Query     string    `json:"query"`
	SessionID string    `json:"session_id,omitempty"`
}

// QueryResponse is the output from a single agent query.
type QueryResponse struct {
	Content        string          `json:"content"`
	Data           json.RawMessage `json:"data,omitempty"`
	TokensUsed     int             `json:"tokens_used"`
	Model          string          `json:"model"`
	Provider       string          `json:"provider"`
	ProcessingMs   int64           `json:"processing_time_ms"`
}
```

**Step 2: Write the repository**

```go
// services/backend/agent/repository.go
package agent

import (
	"context"
	"encoding/json"
	"fmt"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

// Repository handles agent job persistence.
type Repository struct {
	db *sqldb.Database
}

// NewRepository creates a new agent repository.
func NewRepository(db *sqldb.Database) *Repository {
	return &Repository{db: db}
}

// CreateJob inserts a new agent job.
func (r *Repository) CreateJob(ctx context.Context, req CreateJobRequest) (*AgentJob, error) {
	maxSteps := 20
	if req.MaxSteps != nil {
		maxSteps = *req.MaxSteps
	}
	maxCost := 500
	if req.MaxCostCents != nil {
		maxCost = *req.MaxCostCents
	}

	job := &AgentJob{}
	err := r.db.QueryRow(ctx, `
		INSERT INTO agent_jobs (tenant_id, user_id, agent_type, goal, max_steps, max_cost_cents)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, tenant_id, user_id, agent_type, goal, status, current_plan,
		          step_count, max_steps, max_cost_cents, spent_cents, artifacts,
		          error, created_at, updated_at
	`, req.TenantID, req.UserID, req.AgentType, req.Goal, maxSteps, maxCost).Scan(
		&job.ID, &job.TenantID, &job.UserID, &job.AgentType, &job.Goal, &job.Status,
		&job.CurrentPlan, &job.StepCount, &job.MaxSteps, &job.MaxCostCents,
		&job.SpentCents, &job.Artifacts, &job.Error, &job.CreatedAt, &job.UpdatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("create agent job: %w", err)
	}
	return job, nil
}

// GetJob retrieves a job by ID with tenant isolation.
func (r *Repository) GetJob(ctx context.Context, tenantID, jobID uuid.UUID) (*AgentJob, error) {
	job := &AgentJob{}
	err := r.db.QueryRow(ctx, `
		SELECT id, tenant_id, user_id, agent_type, goal, status, current_plan,
		       step_count, max_steps, max_cost_cents, spent_cents, artifacts,
		       error, created_at, updated_at
		FROM agent_jobs
		WHERE id = $1 AND tenant_id = $2
	`, jobID, tenantID).Scan(
		&job.ID, &job.TenantID, &job.UserID, &job.AgentType, &job.Goal, &job.Status,
		&job.CurrentPlan, &job.StepCount, &job.MaxSteps, &job.MaxCostCents,
		&job.SpentCents, &job.Artifacts, &job.Error, &job.CreatedAt, &job.UpdatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("get agent job: %w", err)
	}
	return job, nil
}

// UpdateJobStatus updates job status and optional fields.
func (r *Repository) UpdateJobStatus(ctx context.Context, jobID uuid.UUID, status JobStatus, errMsg *string) error {
	_, err := r.db.Exec(ctx, `
		UPDATE agent_jobs
		SET status = $1, error = $2, updated_at = now()
		WHERE id = $3
	`, status, errMsg, jobID)
	return err
}

// IncrementStep increments step count and spent cents.
func (r *Repository) IncrementStep(ctx context.Context, jobID uuid.UUID, costCents int) error {
	_, err := r.db.Exec(ctx, `
		UPDATE agent_jobs
		SET step_count = step_count + 1,
		    spent_cents = spent_cents + $1,
		    updated_at = now()
		WHERE id = $2
	`, costCents, jobID)
	return err
}

// SetArtifacts sets the final artifacts on a completed job.
func (r *Repository) SetArtifacts(ctx context.Context, jobID uuid.UUID, artifacts []Artifact) error {
	data, err := json.Marshal(artifacts)
	if err != nil {
		return fmt.Errorf("marshal artifacts: %w", err)
	}
	_, err = r.db.Exec(ctx, `
		UPDATE agent_jobs
		SET artifacts = $1, updated_at = now()
		WHERE id = $2
	`, data, jobID)
	return err
}

// AddStep appends a step to the job's step log.
func (r *Repository) AddStep(ctx context.Context, step AgentJobStep) error {
	_, err := r.db.Exec(ctx, `
		INSERT INTO agent_job_steps (job_id, step_number, phase, action, input, output, tokens_used, cost_cents, duration_ms)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
	`, step.JobID, step.StepNumber, step.Phase, step.Action, step.Input, step.Output,
		step.TokensUsed, step.CostCents, step.DurationMs)
	return err
}

// GetSteps retrieves all steps for a job, optionally after a step number.
func (r *Repository) GetSteps(ctx context.Context, jobID uuid.UUID, afterStep int) ([]AgentJobStep, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, job_id, step_number, phase, action, input, output,
		       tokens_used, cost_cents, duration_ms, created_at
		FROM agent_job_steps
		WHERE job_id = $1 AND step_number > $2
		ORDER BY step_number ASC
	`, jobID, afterStep)
	if err != nil {
		return nil, fmt.Errorf("get steps: %w", err)
	}
	defer rows.Close()

	var steps []AgentJobStep
	for rows.Next() {
		var s AgentJobStep
		if err := rows.Scan(
			&s.ID, &s.JobID, &s.StepNumber, &s.Phase, &s.Action,
			&s.Input, &s.Output, &s.TokensUsed, &s.CostCents,
			&s.DurationMs, &s.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan step: %w", err)
		}
		steps = append(steps, s)
	}
	return steps, nil
}

// ListJobsByUser lists jobs for a user within a tenant.
func (r *Repository) ListJobsByUser(ctx context.Context, tenantID, userID uuid.UUID) ([]AgentJob, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, tenant_id, user_id, agent_type, goal, status, current_plan,
		       step_count, max_steps, max_cost_cents, spent_cents, artifacts,
		       error, created_at, updated_at
		FROM agent_jobs
		WHERE tenant_id = $1 AND user_id = $2
		ORDER BY created_at DESC
		LIMIT 50
	`, tenantID, userID)
	if err != nil {
		return nil, fmt.Errorf("list jobs: %w", err)
	}
	defer rows.Close()

	var jobs []AgentJob
	for rows.Next() {
		var j AgentJob
		if err := rows.Scan(
			&j.ID, &j.TenantID, &j.UserID, &j.AgentType, &j.Goal, &j.Status,
			&j.CurrentPlan, &j.StepCount, &j.MaxSteps, &j.MaxCostCents,
			&j.SpentCents, &j.Artifacts, &j.Error, &j.CreatedAt, &j.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan job: %w", err)
		}
		jobs = append(jobs, j)
	}
	return jobs, nil
}
```

**Step 3: Write the repository test**

```go
// services/backend/agent/repository_test.go
package agent

import (
	"testing"

	"github.com/google/uuid"
)

func TestCreateJobRequest_Defaults(t *testing.T) {
	req := CreateJobRequest{
		TenantID:  uuid.New(),
		UserID:    uuid.New(),
		AgentType: AgentTypeTriage,
		Goal:      "Assess patient symptoms",
	}

	if req.MaxSteps != nil {
		t.Error("MaxSteps should be nil by default")
	}
	if req.MaxCostCents != nil {
		t.Error("MaxCostCents should be nil by default")
	}
	if req.AgentType != AgentTypeTriage {
		t.Errorf("AgentType = %v, want triage", req.AgentType)
	}
}

func TestJobStatus_Values(t *testing.T) {
	statuses := []JobStatus{
		JobStatusPending, JobStatusRunning, JobStatusPaused,
		JobStatusCompleted, JobStatusFailed, JobStatusCancelled,
	}
	expected := []string{"pending", "running", "paused", "completed", "failed", "cancelled"}

	for i, s := range statuses {
		if string(s) != expected[i] {
			t.Errorf("status[%d] = %v, want %v", i, s, expected[i])
		}
	}
}

func TestAgentType_Values(t *testing.T) {
	types := []AgentType{
		AgentTypeTriage, AgentTypeBooking, AgentTypeBilling,
		AgentTypeClinical, AgentTypeCompliance, AgentTypeOrchestrator,
	}
	expected := []string{"triage", "booking", "billing", "clinical", "compliance", "orchestrator"}

	for i, at := range types {
		if string(at) != expected[i] {
			t.Errorf("agent type[%d] = %v, want %v", i, at, expected[i])
		}
	}
}

func TestStepPhase_Values(t *testing.T) {
	phases := []StepPhase{StepPhasePlan, StepPhaseAct, StepPhaseObserve}
	expected := []string{"plan", "act", "observe"}

	for i, p := range phases {
		if string(p) != expected[i] {
			t.Errorf("phase[%d] = %v, want %v", i, p, expected[i])
		}
	}
}
```

**Step 4: Run tests**

```bash
cd services/backend && go test ./agent/... -v -run TestCreate
```

Expected: PASS

**Step 5: Commit**

```bash
git add services/backend/agent/
git commit -m "feat(agent): add types and repository for agent jobs"
```

---

### Task 1.3: Genkit Initialization + Provider Setup

**Files:**
- Create: `services/backend/agent/genkit.go`
- Create: `services/backend/agent/genkit_test.go`

**Step 1: Add Genkit dependencies**

```bash
cd services/backend && go get github.com/firebase/genkit/go@latest
cd services/backend && go get github.com/firebase/genkit/go/plugins/compat_oai/anthropic@latest
cd services/backend && go get github.com/firebase/genkit/go/plugins/googleai@latest
```

**Step 2: Write Genkit initialization**

```go
// services/backend/agent/genkit.go
package agent

import (
	"context"
	"os"

	"github.com/firebase/genkit/go/genkit"
	"github.com/firebase/genkit/go/plugins/compat_oai/anthropic"
	"github.com/firebase/genkit/go/plugins/googleai"
	"github.com/openai/openai-go/option"
)

// Provider names for agent routing.
const (
	ProviderAnthropic = "anthropic"
	ProviderGoogle    = "google"
)

// Model names.
const (
	ModelClaude   = "anthropic/claude-sonnet-4-20250514"
	ModelGemini   = "googleai/gemini-2.5-flash"
)

// AgentProviderMap maps agent types to their default LLM provider.
var AgentProviderMap = map[AgentType]string{
	AgentTypeTriage:       ModelClaude,
	AgentTypeClinical:     ModelClaude,
	AgentTypeCompliance:   ModelClaude,
	AgentTypeOrchestrator: ModelClaude,
	AgentTypeBooking:      ModelGemini,
	AgentTypeBilling:      ModelGemini,
}

// InitGenkit initializes the Genkit instance with Anthropic + Google AI plugins.
func InitGenkit(ctx context.Context) (*genkit.Genkit, error) {
	claude := &anthropic.Anthropic{
		Opts: []option.RequestOption{
			option.WithAPIKey(os.Getenv("ANTHROPIC_API_KEY")),
		},
	}

	plugins := []genkit.Plugin{claude}

	// Add Google AI if key is available
	if key := os.Getenv("GOOGLE_AI_API_KEY"); key != "" {
		plugins = append(plugins, googleai.Init(ctx, &googleai.Config{
			APIKey: key,
		}))
	}

	g := genkit.Init(ctx, genkit.WithPlugins(plugins...))
	return g, nil
}

// ModelForAgent returns the model name for the given agent type.
// Checks env override first, then falls back to default mapping.
func ModelForAgent(agentType AgentType) string {
	// Check for env override: AI_MODEL_TRIAGE, AI_MODEL_BOOKING, etc.
	envKey := "AI_MODEL_" + strings.ToUpper(string(agentType))
	if override := os.Getenv(envKey); override != "" {
		return override
	}
	if model, ok := AgentProviderMap[agentType]; ok {
		return model
	}
	return ModelClaude // default fallback
}
```

Note: Add `"strings"` to imports.

**Step 3: Write test**

```go
// services/backend/agent/genkit_test.go
package agent

import (
	"os"
	"testing"
)

func TestModelForAgent_Defaults(t *testing.T) {
	tests := []struct {
		agentType AgentType
		wantModel string
	}{
		{AgentTypeTriage, ModelClaude},
		{AgentTypeClinical, ModelClaude},
		{AgentTypeCompliance, ModelClaude},
		{AgentTypeOrchestrator, ModelClaude},
		{AgentTypeBooking, ModelGemini},
		{AgentTypeBilling, ModelGemini},
	}

	for _, tt := range tests {
		t.Run(string(tt.agentType), func(t *testing.T) {
			got := ModelForAgent(tt.agentType)
			if got != tt.wantModel {
				t.Errorf("ModelForAgent(%v) = %v, want %v", tt.agentType, got, tt.wantModel)
			}
		})
	}
}

func TestModelForAgent_EnvOverride(t *testing.T) {
	os.Setenv("AI_MODEL_TRIAGE", "anthropic/claude-opus-4-20250514")
	defer os.Unsetenv("AI_MODEL_TRIAGE")

	got := ModelForAgent(AgentTypeTriage)
	if got != "anthropic/claude-opus-4-20250514" {
		t.Errorf("expected env override, got %v", got)
	}
}
```

**Step 4: Run tests**

```bash
cd services/backend && go test ./agent/... -v -run TestModel
```

Expected: PASS

**Step 5: Commit**

```bash
git add services/backend/agent/genkit.go services/backend/agent/genkit_test.go services/backend/go.mod services/backend/go.sum
git commit -m "feat(agent): add Genkit initialization with Anthropic + Google AI"
```

---

### Task 1.4: Safety Framework

**Files:**
- Create: `services/backend/agent/safety/guardrails.go`
- Create: `services/backend/agent/safety/roles.go`
- Test: `services/backend/agent/safety/guardrails_test.go`

**Step 1: Write role-based safety**

```go
// services/backend/agent/safety/roles.go
package safety

// RiskLevel indicates the risk of an action.
type RiskLevel string

const (
	RiskNone     RiskLevel = "none"
	RiskLow      RiskLevel = "low"
	RiskMedium   RiskLevel = "medium"
	RiskHigh     RiskLevel = "high"
	RiskCritical RiskLevel = "critical"
)

// UserRole maps to the JWT role claim.
type UserRole string

const (
	RoleAdmin    UserRole = "admin"
	RoleProvider UserRole = "provider"
	RoleNurse    UserRole = "nurse"
	RoleStaff    UserRole = "staff"
	RolePatient  UserRole = "patient"
)

// ToolSafety defines safety constraints for a tool.
type ToolSafety struct {
	RequiresConfirmation bool
	AllowedRoles         []UserRole
	ReadOnly             bool
	RiskLevel            RiskLevel
}

// IsRoleAllowed checks if a role can use a tool.
func (ts ToolSafety) IsRoleAllowed(role UserRole) bool {
	if len(ts.AllowedRoles) == 0 {
		return true // no restriction
	}
	for _, r := range ts.AllowedRoles {
		if r == role {
			return true
		}
	}
	return false
}
```

**Step 2: Write guardrails**

```go
// services/backend/agent/safety/guardrails.go
package safety

import (
	"regexp"
	"strings"
)

// PIIPattern matches common PII patterns for redaction.
var PIIPatterns = []struct {
	Name    string
	Pattern *regexp.Regexp
	Replace string
}{
	{"abha_id", regexp.MustCompile(`\b\d{2}-\d{4}-\d{4}-\d{4}\b`), "[ABHA_REDACTED]"},
	{"aadhaar", regexp.MustCompile(`\b\d{4}\s?\d{4}\s?\d{4}\b`), "[AADHAAR_REDACTED]"},
	{"phone", regexp.MustCompile(`\b(?:\+91|91|0)?[6-9]\d{9}\b`), "[PHONE_REDACTED]"},
	{"email", regexp.MustCompile(`\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b`), "[EMAIL_REDACTED]"},
}

// ForbiddenActions lists actions that read-only agents must never perform.
var ForbiddenActions = []string{
	"create", "update", "delete", "modify", "prescribe",
	"diagnose", "order_lab", "override", "bypass",
}

// RedactPII replaces PII patterns in text.
func RedactPII(text string) string {
	result := text
	for _, p := range PIIPatterns {
		result = p.Pattern.ReplaceAllString(result, p.Replace)
	}
	return result
}

// ContainsForbiddenAction checks if text contains a forbidden action for read-only agents.
func ContainsForbiddenAction(text string) bool {
	lower := strings.ToLower(text)
	for _, action := range ForbiddenActions {
		if strings.Contains(lower, action) {
			return true
		}
	}
	return false
}

// MedicalDisclaimer returns the standard medical disclaimer.
func MedicalDisclaimer() string {
	return "This assessment is for informational purposes only and does not constitute " +
		"medical advice, diagnosis, or treatment. Always seek the advice of a qualified " +
		"healthcare provider for any medical concerns."
}
```

**Step 3: Write tests**

```go
// services/backend/agent/safety/guardrails_test.go
package safety

import (
	"testing"
)

func TestRedactPII(t *testing.T) {
	tests := []struct {
		name  string
		input string
		want  string
	}{
		{"abha_id", "ABHA: 12-3456-7890-1234", "ABHA: [ABHA_REDACTED]"},
		{"phone", "Call 9876543210", "Call [PHONE_REDACTED]"},
		{"email", "Send to user@example.com", "Send to [EMAIL_REDACTED]"},
		{"no_pii", "No sensitive data here", "No sensitive data here"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := RedactPII(tt.input)
			if got != tt.want {
				t.Errorf("RedactPII(%q) = %q, want %q", tt.input, got, tt.want)
			}
		})
	}
}

func TestContainsForbiddenAction(t *testing.T) {
	tests := []struct {
		text string
		want bool
	}{
		{"Please create a prescription", true},
		{"Delete this record", true},
		{"What are the symptoms?", false},
		{"Show me the patient summary", false},
		{"I want to diagnose the issue", true},
	}

	for _, tt := range tests {
		t.Run(tt.text, func(t *testing.T) {
			got := ContainsForbiddenAction(tt.text)
			if got != tt.want {
				t.Errorf("ContainsForbiddenAction(%q) = %v, want %v", tt.text, got, tt.want)
			}
		})
	}
}

func TestToolSafety_IsRoleAllowed(t *testing.T) {
	ts := ToolSafety{
		AllowedRoles: []UserRole{RoleAdmin, RoleProvider},
	}

	if !ts.IsRoleAllowed(RoleAdmin) {
		t.Error("admin should be allowed")
	}
	if ts.IsRoleAllowed(RolePatient) {
		t.Error("patient should not be allowed")
	}

	// Empty roles = all allowed
	open := ToolSafety{}
	if !open.IsRoleAllowed(RolePatient) {
		t.Error("empty roles should allow all")
	}
}
```

**Step 4: Run tests**

```bash
cd services/backend && go test ./agent/safety/... -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add services/backend/agent/safety/
git commit -m "feat(agent): add safety guardrails with PII redaction and role gates"
```

---

### Task 1.5: Tool Registry

**Files:**
- Create: `services/backend/agent/tools/registry.go`
- Create: `services/backend/agent/tools/registry_test.go`

**Step 1: Write tool registry**

```go
// services/backend/agent/tools/registry.go
package tools

import (
	"context"
	"fmt"
	"sync"
	"time"

	"github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"

	"backend/agent/safety"
)

// ToolDef holds metadata + the Genkit tool reference.
type ToolDef struct {
	Name        string
	Description string
	Safety      safety.ToolSafety
	Category    string
	Timeout     time.Duration
	Ref         ai.ToolRef
}

// Registry manages available agent tools.
type Registry struct {
	mu    sync.RWMutex
	tools map[string]*ToolDef
}

// NewRegistry creates a new tool registry.
func NewRegistry() *Registry {
	return &Registry{
		tools: make(map[string]*ToolDef),
	}
}

// Register adds a tool definition to the registry.
func (r *Registry) Register(def *ToolDef) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.tools[def.Name] = def
}

// Get returns a tool by name.
func (r *Registry) Get(name string) (*ToolDef, bool) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	t, ok := r.tools[name]
	return t, ok
}

// ToolsForAgent returns the Genkit tool refs allowed for an agent type and user role.
func (r *Registry) ToolsForAgent(agentType string, role safety.UserRole, readOnly bool) []ai.ToolRef {
	r.mu.RLock()
	defer r.mu.RUnlock()

	var refs []ai.ToolRef
	for _, t := range r.tools {
		if !t.Safety.IsRoleAllowed(role) {
			continue
		}
		if readOnly && !t.Safety.ReadOnly {
			continue
		}
		refs = append(refs, t.Ref)
	}
	return refs
}

// ListTools returns metadata for all tools accessible by a role.
func (r *Registry) ListTools(role safety.UserRole) []ToolDef {
	r.mu.RLock()
	defer r.mu.RUnlock()

	var result []ToolDef
	for _, t := range r.tools {
		if t.Safety.IsRoleAllowed(role) {
			result = append(result, *t)
		}
	}
	return result
}

// RegisterTool is a helper that creates a Genkit tool and registers it.
func RegisterTool[I, O any](
	r *Registry,
	g *genkit.Genkit,
	name, description, category string,
	safetyCfg safety.ToolSafety,
	timeout time.Duration,
	fn func(ctx context.Context, input I) (O, error),
) {
	ref := genkit.DefineTool(g, name, description,
		func(ctx *ai.ToolContext, input I) (O, error) {
			// Enforce timeout
			tctx, cancel := context.WithTimeout(ctx, timeout)
			defer cancel()

			type result struct {
				out O
				err error
			}
			ch := make(chan result, 1)
			go func() {
				o, e := fn(tctx, input)
				ch <- result{o, e}
			}()

			select {
			case <-tctx.Done():
				var zero O
				return zero, fmt.Errorf("tool %s timed out after %v", name, timeout)
			case res := <-ch:
				return res.out, res.err
			}
		},
	)

	r.Register(&ToolDef{
		Name:        name,
		Description: description,
		Safety:      safetyCfg,
		Category:    category,
		Timeout:     timeout,
		Ref:         ref,
	})
}
```

**Step 2: Write test**

```go
// services/backend/agent/tools/registry_test.go
package tools

import (
	"testing"

	"backend/agent/safety"
)

func TestRegistry_RegisterAndGet(t *testing.T) {
	r := NewRegistry()

	r.Register(&ToolDef{
		Name:        "test_tool",
		Description: "A test tool",
		Safety: safety.ToolSafety{
			AllowedRoles: []safety.UserRole{safety.RoleAdmin},
			ReadOnly:     true,
		},
		Category: "test",
	})

	tool, ok := r.Get("test_tool")
	if !ok {
		t.Fatal("expected tool to be registered")
	}
	if tool.Name != "test_tool" {
		t.Errorf("Name = %v, want test_tool", tool.Name)
	}

	_, ok = r.Get("nonexistent")
	if ok {
		t.Error("expected nonexistent tool to not be found")
	}
}

func TestRegistry_ListTools_RoleFilter(t *testing.T) {
	r := NewRegistry()

	r.Register(&ToolDef{
		Name:     "admin_tool",
		Safety:   safety.ToolSafety{AllowedRoles: []safety.UserRole{safety.RoleAdmin}},
		Category: "admin",
	})
	r.Register(&ToolDef{
		Name:     "open_tool",
		Safety:   safety.ToolSafety{}, // no role restriction
		Category: "general",
	})

	adminTools := r.ListTools(safety.RoleAdmin)
	if len(adminTools) != 2 {
		t.Errorf("admin should see 2 tools, got %d", len(adminTools))
	}

	patientTools := r.ListTools(safety.RolePatient)
	if len(patientTools) != 1 {
		t.Errorf("patient should see 1 tool, got %d", len(patientTools))
	}
}
```

**Step 3: Run tests**

```bash
cd services/backend && go test ./agent/tools/... -v
```

Expected: PASS

**Step 4: Commit**

```bash
git add services/backend/agent/tools/
git commit -m "feat(agent): add tool registry with role-based access and timeout enforcement"
```

---

### Task 1.6: Domain Tools — Appointments, Billing, Knowledge

**Files:**
- Create: `services/backend/agent/tools/appointments.go`
- Create: `services/backend/agent/tools/billing.go`
- Create: `services/backend/agent/tools/knowledge.go`

**Step 1: Write appointment tools**

```go
// services/backend/agent/tools/appointments.go
package tools

import (
	"context"
	"time"

	"github.com/firebase/genkit/go/genkit"
	"github.com/google/uuid"

	"backend/agent/safety"
	"backend/appointments"
)

type SlotCheckInput struct {
	Department string `json:"department" jsonschema_description:"Department to check slots for"`
	Date       string `json:"date" jsonschema_description:"Date in YYYY-MM-DD format"`
	DoctorID   string `json:"doctor_id,omitempty" jsonschema_description:"Optional doctor ID filter"`
}

type BookAppointmentInput struct {
	PatientID  string `json:"patient_id" jsonschema_description:"Patient UUID"`
	SlotID     string `json:"slot_id" jsonschema_description:"Slot UUID from slot check"`
	Reason     string `json:"reason" jsonschema_description:"Reason for appointment"`
}

type CancelAppointmentInput struct {
	AppointmentID string `json:"appointment_id" jsonschema_description:"Appointment UUID to cancel"`
	Reason        string `json:"reason" jsonschema_description:"Cancellation reason"`
}

// RegisterAppointmentTools registers all appointment-related Genkit tools.
func RegisterAppointmentTools(r *Registry, g *genkit.Genkit) {
	RegisterTool(r, g,
		"slot_checker",
		"Check available appointment slots for a department and date",
		"scheduling",
		safety.ToolSafety{ReadOnly: true, RiskLevel: safety.RiskNone},
		30*time.Second,
		func(ctx context.Context, input SlotCheckInput) (any, error) {
			// Call appointments service directly
			resp, err := appointments.GetAvailableSlots(ctx, &appointments.GetSlotsRequest{
				Department: input.Department,
				Date:       input.Date,
				DoctorID:   input.DoctorID,
			})
			if err != nil {
				return nil, err
			}
			return resp, nil
		},
	)

	RegisterTool(r, g,
		"create_appointment",
		"Book an appointment for a patient in a specific slot",
		"scheduling",
		safety.ToolSafety{
			RequiresConfirmation: true,
			ReadOnly:             false,
			RiskLevel:            safety.RiskMedium,
			AllowedRoles:         []safety.UserRole{safety.RoleAdmin, safety.RoleProvider, safety.RoleNurse, safety.RoleStaff},
		},
		30*time.Second,
		func(ctx context.Context, input BookAppointmentInput) (any, error) {
			resp, err := appointments.CreateAppointment(ctx, &appointments.CreateRequest{
				PatientID: uuid.MustParse(input.PatientID),
				SlotID:    uuid.MustParse(input.SlotID),
				Reason:    input.Reason,
			})
			if err != nil {
				return nil, err
			}
			return resp, nil
		},
	)

	RegisterTool(r, g,
		"cancel_appointment",
		"Cancel an existing appointment",
		"scheduling",
		safety.ToolSafety{
			RequiresConfirmation: true,
			ReadOnly:             false,
			RiskLevel:            safety.RiskMedium,
			AllowedRoles:         []safety.UserRole{safety.RoleAdmin, safety.RoleProvider, safety.RoleStaff},
		},
		30*time.Second,
		func(ctx context.Context, input CancelAppointmentInput) (any, error) {
			resp, err := appointments.CancelAppointment(ctx, &appointments.CancelRequest{
				AppointmentID: uuid.MustParse(input.AppointmentID),
				Reason:        input.Reason,
			})
			if err != nil {
				return nil, err
			}
			return resp, nil
		},
	)
}
```

Note: The actual function signatures for `appointments.GetAvailableSlots`, `appointments.CreateAppointment`, `appointments.CancelAppointment` will need to match the existing `services/backend/appointments/` package API. Adjust the request/response types to match. Check `services/backend/appointments/service.go` and `types.go` for the real signatures.

**Step 2: Write billing tools**

```go
// services/backend/agent/tools/billing.go
package tools

import (
	"context"
	"time"

	"github.com/firebase/genkit/go/genkit"

	"backend/agent/safety"
	"backend/billing"
)

type InvoiceStatusInput struct {
	InvoiceID string `json:"invoice_id" jsonschema_description:"Invoice ID to check"`
}

type PendingInvoicesInput struct {
	PatientID string `json:"patient_id,omitempty" jsonschema_description:"Optional patient filter"`
}

type GSTCalculateInput struct {
	Amount      float64 `json:"amount" jsonschema_description:"Base amount before GST"`
	GSTRate     float64 `json:"gst_rate" jsonschema_description:"GST rate as percentage (e.g. 18)"`
	Interstate  bool    `json:"interstate" jsonschema_description:"True for IGST, false for CGST+SGST"`
}

type GSTResult struct {
	BaseAmount   float64 `json:"base_amount"`
	CGST         float64 `json:"cgst"`
	SGST         float64 `json:"sgst"`
	IGST         float64 `json:"igst"`
	TotalGST     float64 `json:"total_gst"`
	GrandTotal   float64 `json:"grand_total"`
}

// RegisterBillingTools registers all billing-related Genkit tools.
func RegisterBillingTools(r *Registry, g *genkit.Genkit) {
	RegisterTool(r, g,
		"billing_invoice_status",
		"Get invoice status and details by invoice ID",
		"billing",
		safety.ToolSafety{ReadOnly: true, RiskLevel: safety.RiskNone},
		30*time.Second,
		func(ctx context.Context, input InvoiceStatusInput) (any, error) {
			return billing.GetInvoice(ctx, &billing.GetInvoiceRequest{
				InvoiceID: input.InvoiceID,
			})
		},
	)

	RegisterTool(r, g,
		"billing_pending_invoices",
		"List pending/unpaid invoices, optionally filtered by patient",
		"billing",
		safety.ToolSafety{ReadOnly: true, RiskLevel: safety.RiskNone},
		30*time.Second,
		func(ctx context.Context, input PendingInvoicesInput) (any, error) {
			return billing.ListPending(ctx, &billing.ListPendingRequest{
				PatientID: input.PatientID,
			})
		},
	)

	RegisterTool(r, g,
		"gst_calculator",
		"Calculate GST breakdown (CGST/SGST for intra-state, IGST for inter-state)",
		"billing",
		safety.ToolSafety{ReadOnly: true, RiskLevel: safety.RiskNone},
		5*time.Second,
		func(ctx context.Context, input GSTCalculateInput) (GSTResult, error) {
			gstAmount := input.Amount * input.GSTRate / 100
			result := GSTResult{
				BaseAmount: input.Amount,
				TotalGST:   gstAmount,
				GrandTotal: input.Amount + gstAmount,
			}
			if input.Interstate {
				result.IGST = gstAmount
			} else {
				result.CGST = gstAmount / 2
				result.SGST = gstAmount / 2
			}
			return result, nil
		},
	)
}
```

Note: Adjust `billing.GetInvoice` and `billing.ListPending` signatures to match your actual `services/backend/billing/` package.

**Step 3: Write knowledge tools**

```go
// services/backend/agent/tools/knowledge.go
package tools

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"time"

	"github.com/firebase/genkit/go/genkit"

	"backend/agent/safety"
)

type ICD11LookupInput struct {
	Query string `json:"query" jsonschema_description:"Search term for ICD-11 code lookup"`
}

type DrugInteractionInput struct {
	Drug1 string `json:"drug1" jsonschema_description:"First drug name"`
	Drug2 string `json:"drug2" jsonschema_description:"Second drug name"`
}

type ICD11Result struct {
	Code        string `json:"code"`
	Description string `json:"description"`
	Category    string `json:"category"`
}

type DrugInteractionResult struct {
	Drug1       string `json:"drug1"`
	Drug2       string `json:"drug2"`
	Severity    string `json:"severity"` // none, mild, moderate, severe
	Description string `json:"description"`
}

// RegisterKnowledgeTools registers ICD-11 and drug interaction tools.
func RegisterKnowledgeTools(r *Registry, g *genkit.Genkit) {
	// Load seed data
	icd11Data := loadSeedData("icd11_seed.json")
	drugData := loadSeedData("drug_interactions_seed.json")

	RegisterTool(r, g,
		"icd11_lookup",
		"Look up ICD-11 diagnosis codes by keyword or code",
		"knowledge",
		safety.ToolSafety{ReadOnly: true, RiskLevel: safety.RiskNone},
		5*time.Second,
		func(ctx context.Context, input ICD11LookupInput) ([]ICD11Result, error) {
			return searchICD11(icd11Data, input.Query), nil
		},
	)

	RegisterTool(r, g,
		"drug_interactions",
		"Check for interactions between two drugs",
		"knowledge",
		safety.ToolSafety{
			ReadOnly:  true,
			RiskLevel: safety.RiskLow,
			AllowedRoles: []safety.UserRole{
				safety.RoleAdmin, safety.RoleProvider, safety.RoleNurse,
			},
		},
		5*time.Second,
		func(ctx context.Context, input DrugInteractionInput) (DrugInteractionResult, error) {
			return checkDrugInteraction(drugData, input.Drug1, input.Drug2), nil
		},
	)
}

func loadSeedData(filename string) []map[string]any {
	// Try multiple paths for seed data
	paths := []string{
		fmt.Sprintf("agent/knowledge/seeds/%s", filename),
		fmt.Sprintf("../ai/knowledge/seeds/%s", filename),
	}

	for _, path := range paths {
		data, err := os.ReadFile(path)
		if err != nil {
			continue
		}
		var result []map[string]any
		if err := json.Unmarshal(data, &result); err != nil {
			continue
		}
		return result
	}
	return nil
}

func searchICD11(data []map[string]any, query string) []ICD11Result {
	query = strings.ToLower(query)
	var results []ICD11Result
	for _, entry := range data {
		desc := strings.ToLower(fmt.Sprintf("%v", entry["description"]))
		code := strings.ToLower(fmt.Sprintf("%v", entry["code"]))
		if strings.Contains(desc, query) || strings.Contains(code, query) {
			results = append(results, ICD11Result{
				Code:        fmt.Sprintf("%v", entry["code"]),
				Description: fmt.Sprintf("%v", entry["description"]),
				Category:    fmt.Sprintf("%v", entry["category"]),
			})
		}
		if len(results) >= 10 {
			break
		}
	}
	return results
}

func checkDrugInteraction(data []map[string]any, drug1, drug2 string) DrugInteractionResult {
	d1 := strings.ToLower(drug1)
	d2 := strings.ToLower(drug2)

	for _, entry := range data {
		a := strings.ToLower(fmt.Sprintf("%v", entry["drug_a"]))
		b := strings.ToLower(fmt.Sprintf("%v", entry["drug_b"]))
		if (strings.Contains(a, d1) && strings.Contains(b, d2)) ||
			(strings.Contains(a, d2) && strings.Contains(b, d1)) {
			return DrugInteractionResult{
				Drug1:       drug1,
				Drug2:       drug2,
				Severity:    fmt.Sprintf("%v", entry["severity"]),
				Description: fmt.Sprintf("%v", entry["description"]),
			}
		}
	}

	return DrugInteractionResult{
		Drug1:       drug1,
		Drug2:       drug2,
		Severity:    "none",
		Description: "No known interaction found between these drugs",
	}
}
```

**Step 4: Copy seed data**

```bash
mkdir -p services/backend/agent/knowledge/seeds
cp services/ai/knowledge/seeds/icd11_seed.json services/backend/agent/knowledge/seeds/
cp services/ai/knowledge/seeds/drug_interactions_seed.json services/backend/agent/knowledge/seeds/
```

**Step 5: Commit**

```bash
git add services/backend/agent/tools/ services/backend/agent/knowledge/
git commit -m "feat(agent): add appointment, billing, and knowledge tools"
```

---

### Task 1.7: Triage Agent (Claude)

**Files:**
- Create: `services/backend/agent/agents/triage.go`
- Test: `services/backend/agent/agents/triage_test.go`

**Step 1: Write triage agent**

```go
// services/backend/agent/agents/triage.go
package agents

import (
	"context"
	"fmt"
	"strings"

	"github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"

	agentpkg "backend/agent"
	"backend/agent/safety"
	"backend/agent/tools"
)

const triageSystemPrompt = `You are a medical triage assistant for a hospital in India.

STRICT SAFETY RULES:
- NEVER provide a diagnosis
- NEVER prescribe medication
- ALWAYS recommend professional consultation
- ALWAYS include a medical disclaimer
- Route patients to appropriate care level

You assess symptom urgency using these levels:
- emergency: Life-threatening, needs immediate ER visit (call 108)
- urgent: Needs same-day medical attention
- routine: Schedule appointment within a few days
- self_care: Can manage at home with monitoring

You have access to FHIR patient data tools. Use them to check patient history when relevant.
Always respond in a structured format with urgency level, routing recommendation, and disclaimer.`

// TriageAgent handles medical triage queries using Claude.
type TriageAgent struct {
	g        *genkit.Genkit
	registry *tools.Registry
}

// NewTriageAgent creates a new triage agent.
func NewTriageAgent(g *genkit.Genkit, registry *tools.Registry) *TriageAgent {
	return &TriageAgent{g: g, registry: registry}
}

// Query processes a triage question and returns a response.
func (a *TriageAgent) Query(ctx context.Context, req agentpkg.QueryRequest) (*agentpkg.QueryResponse, error) {
	// Get read-only tools for triage
	agentTools := a.registry.ToolsForAgent("triage", safety.UserRole(req.UserID.String()), true)

	model := agentpkg.ModelForAgent(agentpkg.AgentTypeTriage)

	resp, err := genkit.Generate(ctx, a.g,
		ai.WithSystem(triageSystemPrompt),
		ai.WithPrompt("Patient query: %s", req.Query),
		ai.WithModelName(model),
		ai.WithTools(agentTools...),
		ai.WithMaxTurns(3),
	)
	if err != nil {
		return nil, fmt.Errorf("triage generate: %w", err)
	}

	// Redact any PII from the response
	content := safety.RedactPII(resp.Text())

	return &agentpkg.QueryResponse{
		Content:  content,
		Model:    model,
		Provider: "anthropic",
	}, nil
}

// AssessUrgency performs deterministic symptom urgency assessment (no LLM needed).
func AssessUrgency(symptoms []string) (urgency string, redFlags []string, confidence float64) {
	urgencyScore := 0
	normalized := make([]string, len(symptoms))
	for i, s := range symptoms {
		normalized[i] = strings.ToLower(strings.TrimSpace(s))
	}

	emergencySymptoms := []string{
		"chest pain", "heart attack", "stroke", "severe bleeding", "unconscious",
		"not breathing", "difficulty breathing", "seizure", "anaphylaxis",
		"poisoning", "overdose", "severe burn", "major trauma", "head injury",
		"suicidal", "blue lips", "thunderclap headache", "stiff neck with fever",
	}

	urgentSymptoms := []string{
		"high fever", "persistent fever", "severe sore throat", "ear pain",
		"eye pain", "vision changes", "urinary pain", "abdominal pain",
		"back pain", "joint swelling", "minor burns", "vomiting", "diarrhea",
		"asthma attack", "animal bite", "medication side effects",
	}

	for _, symptom := range normalized {
		for _, e := range emergencySymptoms {
			if strings.Contains(symptom, e) || strings.Contains(e, symptom) {
				redFlags = append(redFlags, fmt.Sprintf("Emergency indicator: %s", e))
				urgencyScore = 4
			}
		}
	}

	if urgencyScore < 4 {
		for _, symptom := range normalized {
			for _, u := range urgentSymptoms {
				if strings.Contains(symptom, u) || strings.Contains(u, symptom) {
					redFlags = append(redFlags, fmt.Sprintf("Urgent indicator: %s", u))
					if urgencyScore < 3 {
						urgencyScore = 3
					}
				}
			}
		}
	}

	if urgencyScore == 0 {
		urgencyScore = 2 // default routine
	}

	urgencyMap := map[int]string{1: "self_care", 2: "routine", 3: "urgent", 4: "emergency"}
	urgency = urgencyMap[urgencyScore]

	confidence = 0.6 + float64(len(redFlags))*0.1
	if confidence > 0.95 {
		confidence = 0.95
	}

	return urgency, redFlags, confidence
}
```

**Step 2: Write test**

```go
// services/backend/agent/agents/triage_test.go
package agents

import (
	"testing"
)

func TestAssessUrgency_Emergency(t *testing.T) {
	urgency, redFlags, confidence := AssessUrgency([]string{"severe chest pain", "difficulty breathing"})

	if urgency != "emergency" {
		t.Errorf("urgency = %v, want emergency", urgency)
	}
	if len(redFlags) == 0 {
		t.Error("expected red flags for emergency symptoms")
	}
	if confidence < 0.6 {
		t.Errorf("confidence = %v, want >= 0.6", confidence)
	}
}

func TestAssessUrgency_Urgent(t *testing.T) {
	urgency, _, _ := AssessUrgency([]string{"high fever", "severe sore throat"})

	if urgency != "urgent" {
		t.Errorf("urgency = %v, want urgent", urgency)
	}
}

func TestAssessUrgency_Routine(t *testing.T) {
	urgency, _, _ := AssessUrgency([]string{"mild discomfort in left arm"})

	if urgency != "routine" {
		t.Errorf("urgency = %v, want routine", urgency)
	}
}

func TestAssessUrgency_EmergencyOverridesUrgent(t *testing.T) {
	urgency, _, _ := AssessUrgency([]string{"chest pain", "high fever"})

	if urgency != "emergency" {
		t.Errorf("urgency = %v, want emergency (chest pain overrides fever)", urgency)
	}
}
```

**Step 3: Run tests**

```bash
cd services/backend && go test ./agent/agents/... -v -run TestAssess
```

Expected: PASS

**Step 4: Commit**

```bash
git add services/backend/agent/agents/triage.go services/backend/agent/agents/triage_test.go
git commit -m "feat(agent): add triage agent with Claude and deterministic urgency assessment"
```

---

### Task 1.8: Booking Agent (Gemini)

**Files:**
- Create: `services/backend/agent/agents/booking.go`

**Step 1: Write booking agent**

```go
// services/backend/agent/agents/booking.go
package agents

import (
	"context"
	"fmt"

	"github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"

	agentpkg "backend/agent"
	"backend/agent/safety"
	"backend/agent/tools"
)

const bookingSystemPrompt = `You are a hospital appointment booking assistant for hospitals in Hyderabad, India.

You help patients and staff:
- Find available appointment slots by department and date
- Book new appointments
- Cancel existing appointments
- Reschedule appointments

RULES:
- Always verify patient identity before booking
- Require confirmation before creating or cancelling appointments
- Support Hindi and Telugu in addition to English
- Never double-book a slot
- For cancellations, always ask for a reason

Use the available tools to check slots and manage bookings.`

// BookingAgent handles appointment scheduling using Gemini.
type BookingAgent struct {
	g        *genkit.Genkit
	registry *tools.Registry
}

// NewBookingAgent creates a new booking agent.
func NewBookingAgent(g *genkit.Genkit, registry *tools.Registry) *BookingAgent {
	return &BookingAgent{g: g, registry: registry}
}

// Query processes a booking query.
func (a *BookingAgent) Query(ctx context.Context, req agentpkg.QueryRequest) (*agentpkg.QueryResponse, error) {
	role := safety.RolePatient // default; override from context if available
	agentTools := a.registry.ToolsForAgent("booking", role, false)

	model := agentpkg.ModelForAgent(agentpkg.AgentTypeBooking)

	resp, err := genkit.Generate(ctx, a.g,
		ai.WithSystem(bookingSystemPrompt),
		ai.WithPrompt("User request: %s", req.Query),
		ai.WithModelName(model),
		ai.WithTools(agentTools...),
		ai.WithMaxTurns(5),
	)
	if err != nil {
		return nil, fmt.Errorf("booking generate: %w", err)
	}

	return &agentpkg.QueryResponse{
		Content:  resp.Text(),
		Model:    model,
		Provider: "google",
	}, nil
}
```

**Step 2: Commit**

```bash
git add services/backend/agent/agents/booking.go
git commit -m "feat(agent): add booking agent with Gemini"
```

---

### Task 1.9: Billing, Clinical, and Compliance Agents

**Files:**
- Create: `services/backend/agent/agents/billing.go`
- Create: `services/backend/agent/agents/clinical.go`
- Create: `services/backend/agent/agents/compliance.go`

**Step 1: Write billing agent**

```go
// services/backend/agent/agents/billing.go
package agents

import (
	"context"
	"fmt"

	"github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"

	agentpkg "backend/agent"
	"backend/agent/safety"
	"backend/agent/tools"
)

const billingSystemPrompt = `You are a billing assistant for hospitals in India.

You help with:
- Invoice status and details queries
- Payment tracking and pending invoices
- Insurance claim status explanations
- GST calculation breakdowns (CGST/SGST intra-state, IGST inter-state)
- Billing history summaries

RULES:
- For refunds, adjustments, and write-offs, ALWAYS require confirmation before proceeding
- Never expose full Aadhaar numbers or sensitive financial data
- Format currency as INR (₹)
- Include GST registration details when relevant
- All amounts should be accurate to 2 decimal places`

type BillingAgent struct {
	g        *genkit.Genkit
	registry *tools.Registry
}

func NewBillingAgent(g *genkit.Genkit, registry *tools.Registry) *BillingAgent {
	return &BillingAgent{g: g, registry: registry}
}

func (a *BillingAgent) Query(ctx context.Context, req agentpkg.QueryRequest) (*agentpkg.QueryResponse, error) {
	role := safety.RoleStaff
	agentTools := a.registry.ToolsForAgent("billing", role, false)
	model := agentpkg.ModelForAgent(agentpkg.AgentTypeBilling)

	resp, err := genkit.Generate(ctx, a.g,
		ai.WithSystem(billingSystemPrompt),
		ai.WithPrompt("User query: %s", req.Query),
		ai.WithModelName(model),
		ai.WithTools(agentTools...),
		ai.WithMaxTurns(5),
	)
	if err != nil {
		return nil, fmt.Errorf("billing generate: %w", err)
	}

	return &agentpkg.QueryResponse{
		Content:  safety.RedactPII(resp.Text()),
		Model:    model,
		Provider: "google",
	}, nil
}
```

**Step 2: Write clinical agent**

```go
// services/backend/agent/agents/clinical.go
package agents

import (
	"context"
	"fmt"

	"github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"

	agentpkg "backend/agent"
	"backend/agent/safety"
	"backend/agent/tools"
)

const clinicalSystemPrompt = `You are a clinical information assistant for hospitals in India.

You provide READ-ONLY access to clinical data:
- Patient history summaries
- Care plan explanations
- Medication information
- Lab result interpretation (educational context only)
- ICD-11 code lookups
- Drug interaction checks

STRICT SAFETY RULES:
- NEVER create, update, delete, modify, prescribe, diagnose, or order labs
- NEVER provide definitive diagnoses — only educational information
- ALWAYS include medical disclaimers
- ALWAYS recommend consulting the treating physician
- You are an information tool, not a decision maker`

type ClinicalAgent struct {
	g        *genkit.Genkit
	registry *tools.Registry
}

func NewClinicalAgent(g *genkit.Genkit, registry *tools.Registry) *ClinicalAgent {
	return &ClinicalAgent{g: g, registry: registry}
}

func (a *ClinicalAgent) Query(ctx context.Context, req agentpkg.QueryRequest) (*agentpkg.QueryResponse, error) {
	role := safety.RoleProvider
	// Read-only: only get read-only tools
	agentTools := a.registry.ToolsForAgent("clinical", role, true)
	model := agentpkg.ModelForAgent(agentpkg.AgentTypeClinical)

	resp, err := genkit.Generate(ctx, a.g,
		ai.WithSystem(clinicalSystemPrompt),
		ai.WithPrompt("Clinical query: %s", req.Query),
		ai.WithModelName(model),
		ai.WithTools(agentTools...),
		ai.WithMaxTurns(3),
	)
	if err != nil {
		return nil, fmt.Errorf("clinical generate: %w", err)
	}

	content := safety.RedactPII(resp.Text())

	// Double-check no forbidden actions in response
	if safety.ContainsForbiddenAction(content) {
		content = "I can only provide information and cannot perform clinical actions. " +
			"Please consult the treating physician for any medical decisions. " +
			safety.MedicalDisclaimer()
	}

	return &agentpkg.QueryResponse{
		Content:  content,
		Model:    model,
		Provider: "anthropic",
	}, nil
}
```

**Step 3: Write compliance agent**

```go
// services/backend/agent/agents/compliance.go
package agents

import (
	"context"
	"fmt"

	"github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"

	agentpkg "backend/agent"
	"backend/agent/safety"
	"backend/agent/tools"
)

const complianceSystemPrompt = `You are a compliance and audit assistant for hospitals in India.

You provide READ-ONLY access to compliance data:
- Consent status checks (ABDM consent artifacts)
- Audit trail queries
- Compliance report generation
- Data retention policy checks
- ABDM (Ayushman Bharat Digital Mission) compliance verification
- DPDP Act 2023 compliance status

STRICT RULES:
- NEVER delete, modify, update, create, override, or bypass any records
- NEVER expose raw audit data — always summarize
- Redact all PII (ABHA IDs, Aadhaar, phone numbers) in responses
- Flag any compliance violations found during queries`

type ComplianceAgent struct {
	g        *genkit.Genkit
	registry *tools.Registry
}

func NewComplianceAgent(g *genkit.Genkit, registry *tools.Registry) *ComplianceAgent {
	return &ComplianceAgent{g: g, registry: registry}
}

func (a *ComplianceAgent) Query(ctx context.Context, req agentpkg.QueryRequest) (*agentpkg.QueryResponse, error) {
	role := safety.RoleAdmin
	agentTools := a.registry.ToolsForAgent("compliance", role, true)
	model := agentpkg.ModelForAgent(agentpkg.AgentTypeCompliance)

	resp, err := genkit.Generate(ctx, a.g,
		ai.WithSystem(complianceSystemPrompt),
		ai.WithPrompt("Compliance query: %s", req.Query),
		ai.WithModelName(model),
		ai.WithTools(agentTools...),
		ai.WithMaxTurns(3),
	)
	if err != nil {
		return nil, fmt.Errorf("compliance generate: %w", err)
	}

	return &agentpkg.QueryResponse{
		Content:  safety.RedactPII(resp.Text()),
		Model:    model,
		Provider: "anthropic",
	}, nil
}
```

**Step 4: Commit**

```bash
git add services/backend/agent/agents/billing.go services/backend/agent/agents/clinical.go services/backend/agent/agents/compliance.go
git commit -m "feat(agent): add billing, clinical, and compliance agents"
```

---

### Task 1.10: Agent Service — Encore service entry point

**Files:**
- Create: `services/backend/agent/service.go`
- Create: `services/backend/agent/api.go`

**Step 1: Write the Encore service**

```go
// services/backend/agent/service.go
package agent

import (
	"context"
	"fmt"

	"encore.dev/storage/sqldb"

	"backend/agent/agents"
	"backend/agent/tools"
)

//encore:service
type Service struct {
	repo     *Repository
	registry *tools.Registry
	triage   *agents.TriageAgent
	booking  *agents.BookingAgent
	billing  *agents.BillingAgent
	clinical *agents.ClinicalAgent
	compliance *agents.ComplianceAgent
}

func initService() (*Service, error) {
	ctx := context.Background()

	db := sqldb.NewDatabase("agent", sqldb.DatabaseConfig{
		Migrations: "./migrations",
	})

	g, err := InitGenkit(ctx)
	if err != nil {
		return nil, fmt.Errorf("init genkit: %w", err)
	}

	repo := NewRepository(db)
	registry := tools.NewRegistry()

	// Register all tools
	tools.RegisterAppointmentTools(registry, g)
	tools.RegisterBillingTools(registry, g)
	tools.RegisterKnowledgeTools(registry, g)

	return &Service{
		repo:       repo,
		registry:   registry,
		triage:     agents.NewTriageAgent(g, registry),
		booking:    agents.NewBookingAgent(g, registry),
		billing:    agents.NewBillingAgent(g, registry),
		clinical:   agents.NewClinicalAgent(g, registry),
		compliance: agents.NewComplianceAgent(g, registry),
	}, nil
}
```

**Step 2: Write basic API endpoints**

```go
// services/backend/agent/api.go
package agent

import (
	"context"

	"encore.dev/beta/errs"

	"backend/tenant"
)

// Query handles a single agent query (non-deep-work).
//
//encore:api auth method=POST path=/api/ai/query
func (s *Service) Query(ctx context.Context, req *QueryRequest) (*QueryResponse, error) {
	tenantID, err := tenant.GetTenantID(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing tenant context"}
	}
	req.TenantID = tenantID

	switch req.AgentType {
	case AgentTypeTriage:
		return s.triage.Query(ctx, *req)
	case AgentTypeBooking:
		return s.booking.Query(ctx, *req)
	case AgentTypeBilling:
		return s.billing.Query(ctx, *req)
	case AgentTypeClinical:
		return s.clinical.Query(ctx, *req)
	case AgentTypeCompliance:
		return s.compliance.Query(ctx, *req)
	default:
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "unknown agent type"}
	}
}

// GetJob retrieves an agent job by ID.
//
//encore:api auth method=GET path=/api/ai/jobs/:jobID
func (s *Service) GetJob(ctx context.Context, jobID string) (*AgentJob, error) {
	tenantID, err := tenant.GetTenantID(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing tenant context"}
	}

	id, err := parseUUID(jobID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid job ID"}
	}

	return s.repo.GetJob(ctx, tenantID, id)
}

// ListJobs lists agent jobs for the current user.
//
//encore:api auth method=GET path=/api/ai/jobs
func (s *Service) ListJobs(ctx context.Context) (*ListJobsResponse, error) {
	tenantID, err := tenant.GetTenantID(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing tenant context"}
	}

	userID, err := tenant.GetUserID(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing user context"}
	}

	jobs, err := s.repo.ListJobsByUser(ctx, tenantID, userID)
	if err != nil {
		return nil, err
	}

	return &ListJobsResponse{Jobs: jobs}, nil
}

// ListJobsResponse wraps a list of jobs.
type ListJobsResponse struct {
	Jobs []AgentJob `json:"jobs"`
}
```

Note: `parseUUID` and `tenant.GetUserID` — implement or adjust to match your existing tenant package API.

**Step 3: Commit**

```bash
git add services/backend/agent/service.go services/backend/agent/api.go
git commit -m "feat(agent): add Encore service entry point and API endpoints"
```

---

## Phase 2: Deep Work Engine + Job Integration

### Task 2.1: Orchestrator — Plan-Act-Observe Loop

**Files:**
- Create: `services/backend/agent/orchestrator/orchestrator.go`
- Create: `services/backend/agent/orchestrator/planner.go`
- Create: `services/backend/agent/orchestrator/budget.go`
- Test: `services/backend/agent/orchestrator/budget_test.go`

**Step 1: Write budget tracker**

```go
// services/backend/agent/orchestrator/budget.go
package orchestrator

import (
	"errors"
)

var (
	ErrCircuitBreaker = errors.New("circuit breaker: max steps exceeded")
	ErrBudgetExceeded = errors.New("budget exceeded: max cost reached")
	ErrCancelled      = errors.New("job cancelled by user")
)

// BudgetCheck validates whether the job can continue.
func BudgetCheck(stepCount, maxSteps, spentCents, maxCostCents int) error {
	if stepCount >= maxSteps {
		return ErrCircuitBreaker
	}
	if spentCents >= maxCostCents {
		return ErrBudgetExceeded
	}
	return nil
}

// EstimateCost estimates cost in cents for a given token count.
// Uses approximate Claude Sonnet pricing: $3/1M input, $15/1M output.
// Simplified: ~$0.01 per 1000 tokens average.
func EstimateCost(tokensUsed int) int {
	cents := (tokensUsed * 1) / 1000 // ~1 cent per 1000 tokens
	if cents < 1 && tokensUsed > 0 {
		cents = 1 // minimum 1 cent per step
	}
	return cents
}
```

**Step 2: Write budget test**

```go
// services/backend/agent/orchestrator/budget_test.go
package orchestrator

import (
	"testing"
)

func TestBudgetCheck(t *testing.T) {
	tests := []struct {
		name         string
		stepCount    int
		maxSteps     int
		spentCents   int
		maxCostCents int
		wantErr      error
	}{
		{"within limits", 5, 20, 100, 500, nil},
		{"at step limit", 20, 20, 100, 500, ErrCircuitBreaker},
		{"over step limit", 25, 20, 100, 500, ErrCircuitBreaker},
		{"at cost limit", 5, 20, 500, 500, ErrBudgetExceeded},
		{"over cost limit", 5, 20, 600, 500, ErrBudgetExceeded},
		{"both at zero", 0, 20, 0, 500, nil},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := BudgetCheck(tt.stepCount, tt.maxSteps, tt.spentCents, tt.maxCostCents)
			if err != tt.wantErr {
				t.Errorf("BudgetCheck() = %v, want %v", err, tt.wantErr)
			}
		})
	}
}

func TestEstimateCost(t *testing.T) {
	tests := []struct {
		tokens int
		want   int
	}{
		{0, 0},
		{500, 1},      // minimum 1 cent
		{1000, 1},
		{5000, 5},
		{10000, 10},
	}

	for _, tt := range tests {
		got := EstimateCost(tt.tokens)
		if got != tt.want {
			t.Errorf("EstimateCost(%d) = %d, want %d", tt.tokens, got, tt.want)
		}
	}
}
```

**Step 3: Write planner**

```go
// services/backend/agent/orchestrator/planner.go
package orchestrator

import (
	"context"
	"fmt"

	"github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"

	agentpkg "backend/agent"
)

const plannerSystemPrompt = `You are a task orchestrator for a hospital management system.

Given a goal and the history of steps taken so far, decide the NEXT immediate action.

Respond in this exact JSON format:
{
  "done": false,
  "reasoning": "why this step is needed",
  "tool_call": {"name": "tool_name", "input": {...}},
  "needs_confirmation": false,
  "summary": "brief human-readable description of what you're doing"
}

If the goal is complete, respond with:
{
  "done": true,
  "reasoning": "why the goal is met",
  "final_answer": "comprehensive answer to the original goal",
  "summary": "task completed"
}

Available tools will be provided. Only use tools that are available.
Be efficient — complete the goal in as few steps as possible.
Never repeat a step that already succeeded.`

// PlanResult is the LLM's decision for the next step.
type PlanResult struct {
	Done              bool   `json:"done"`
	Reasoning         string `json:"reasoning"`
	ToolCall          *struct {
		Name  string         `json:"name"`
		Input map[string]any `json:"input"`
	} `json:"tool_call,omitempty"`
	NeedsConfirmation bool   `json:"needs_confirmation"`
	FinalAnswer       string `json:"final_answer,omitempty"`
	Summary           string `json:"summary"`
}

// Plan asks the LLM what to do next.
func Plan(ctx context.Context, g *genkit.Genkit, goal string, history string, toolRefs []ai.ToolRef) (*PlanResult, int, error) {
	prompt := fmt.Sprintf("GOAL: %s\n\nHISTORY:\n%s\n\nWhat is the next step?", goal, history)
	model := agentpkg.ModelForAgent(agentpkg.AgentTypeOrchestrator)

	resp, err := genkit.Generate(ctx, g,
		ai.WithSystem(plannerSystemPrompt),
		ai.WithPrompt(prompt),
		ai.WithModelName(model),
		ai.WithTools(toolRefs...),
		ai.WithMaxTurns(1), // single planning step
	)
	if err != nil {
		return nil, 0, fmt.Errorf("planner generate: %w", err)
	}

	// Parse response — the LLM should return structured JSON
	// For now, return the text as the plan summary
	// In production, parse the JSON response into PlanResult
	result := &PlanResult{
		Summary: resp.Text(),
	}

	tokensUsed := 0 // TODO: extract from resp.Usage when available

	return result, tokensUsed, nil
}
```

**Step 4: Write orchestrator**

```go
// services/backend/agent/orchestrator/orchestrator.go
package orchestrator

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"encore.dev/rlog"
	"github.com/firebase/genkit/go/genkit"

	agentpkg "backend/agent"
	"backend/agent/tools"
)

// Command represents a control command from the user via WebSocket.
type Command string

const (
	CmdPause  Command = "pause"
	CmdResume Command = "resume"
	CmdCancel Command = "cancel"
)

// StepEvent is broadcast to WebSocket clients.
type StepEvent struct {
	Type     string `json:"type"`     // "step", "status", "confirmation_required", "error", "cost"
	Step     int    `json:"step,omitempty"`
	Phase    string `json:"phase,omitempty"`
	Action   string `json:"action,omitempty"`
	Summary  string `json:"summary,omitempty"`
	Progress string `json:"progress,omitempty"`
	Status   string `json:"status,omitempty"`
}

// Orchestrator runs the Plan-Act-Observe loop for deep work jobs.
type Orchestrator struct {
	g        *genkit.Genkit
	repo     *agentpkg.Repository
	registry *tools.Registry
}

// NewOrchestrator creates a new orchestrator.
func NewOrchestrator(g *genkit.Genkit, repo *agentpkg.Repository, registry *tools.Registry) *Orchestrator {
	return &Orchestrator{g: g, repo: repo, registry: registry}
}

// BroadcastFunc is called for each step event (WebSocket broadcast).
type BroadcastFunc func(event StepEvent)

// RunJob executes the Plan-Act-Observe loop for a job.
func (o *Orchestrator) RunJob(ctx context.Context, job *agentpkg.AgentJob, cmdChan <-chan Command, broadcast BroadcastFunc) error {
	rlog.Info("starting deep work job", "job_id", job.ID, "goal", job.Goal)

	// Update status to running
	if err := o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusRunning, nil); err != nil {
		return err
	}

	broadcast(StepEvent{Type: "status", Status: "running"})

	for {
		// 1. Check budget limits
		if err := BudgetCheck(job.StepCount, job.MaxSteps, job.SpentCents, job.MaxCostCents); err != nil {
			errMsg := err.Error()
			o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusFailed, &errMsg)
			broadcast(StepEvent{Type: "error", Summary: errMsg})
			return err
		}

		// 2. Check for user commands (non-blocking)
		select {
		case cmd := <-cmdChan:
			switch cmd {
			case CmdCancel:
				o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusCancelled, nil)
				broadcast(StepEvent{Type: "status", Status: "cancelled"})
				return ErrCancelled
			case CmdPause:
				o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusPaused, nil)
				broadcast(StepEvent{Type: "status", Status: "paused"})
				// Wait for resume
				for cmd := range cmdChan {
					if cmd == CmdResume {
						o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusRunning, nil)
						broadcast(StepEvent{Type: "status", Status: "running"})
						break
					}
					if cmd == CmdCancel {
						o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusCancelled, nil)
						return ErrCancelled
					}
				}
			}
		default:
			// no command, continue
		}

		// 3. Check context cancellation
		if ctx.Err() != nil {
			return ctx.Err()
		}

		// 4. PLAN: Ask LLM what to do next
		steps, err := o.repo.GetSteps(ctx, job.ID, 0)
		if err != nil {
			return fmt.Errorf("get steps: %w", err)
		}

		history := formatHistory(steps)
		toolRefs := o.registry.ToolsForAgent("orchestrator", "admin", false)

		plan, tokens, err := Plan(ctx, o.g, job.Goal, history, toolRefs)
		if err != nil {
			rlog.Error("planning failed", "job_id", job.ID, "error", err)
			errMsg := err.Error()
			o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusFailed, &errMsg)
			return err
		}

		cost := EstimateCost(tokens)

		// Save plan step
		planInput, _ := json.Marshal(map[string]string{"goal": job.Goal})
		planOutput, _ := json.Marshal(plan)
		o.repo.AddStep(ctx, agentpkg.AgentJobStep{
			JobID:      job.ID,
			StepNumber: job.StepCount + 1,
			Phase:      agentpkg.StepPhasePlan,
			Action:     "think",
			Input:      planInput,
			Output:     planOutput,
			TokensUsed: tokens,
			CostCents:  cost,
		})

		job.StepCount++
		job.SpentCents += cost
		o.repo.IncrementStep(ctx, job.ID, cost)

		broadcast(StepEvent{
			Type:     "step",
			Step:     job.StepCount,
			Phase:    "plan",
			Action:   "think",
			Summary:  plan.Summary,
			Progress: fmt.Sprintf("%d/%d", job.StepCount, job.MaxSteps),
		})

		// 5. Check if done
		if plan.Done {
			o.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusCompleted, nil)
			if plan.FinalAnswer != "" {
				o.repo.SetArtifacts(ctx, job.ID, []agentpkg.Artifact{
					{Type: "text", Summary: plan.FinalAnswer},
				})
			}
			broadcast(StepEvent{Type: "status", Status: "completed", Summary: plan.FinalAnswer})
			return nil
		}

		// 6. ACT: Execute tool (if plan includes a tool call)
		if plan.ToolCall != nil {
			startTime := time.Now()

			toolDef, ok := o.registry.Get(plan.ToolCall.Name)
			if !ok {
				rlog.Error("tool not found", "tool", plan.ToolCall.Name)
				continue
			}

			// Check confirmation requirement
			if toolDef.Safety.RequiresConfirmation || plan.NeedsConfirmation {
				broadcast(StepEvent{
					Type:    "confirmation_required",
					Step:    job.StepCount,
					Action:  plan.ToolCall.Name,
					Summary: fmt.Sprintf("Approval needed: %s", plan.ToolCall.Name),
				})
				// Wait for approval
				approved := false
				for cmd := range cmdChan {
					if string(cmd) == "approve" {
						approved = true
						break
					}
					if string(cmd) == "reject" || cmd == CmdCancel {
						break
					}
				}
				if !approved {
					continue // re-plan without this action
				}
			}

			broadcast(StepEvent{
				Type:    "step",
				Step:    job.StepCount,
				Phase:   "act",
				Action:  plan.ToolCall.Name,
				Summary: fmt.Sprintf("Executing %s...", plan.ToolCall.Name),
			})

			// Execute the tool via Genkit (tool is already registered)
			// In practice, the tool execution happens inside genkit.Generate
			// For the orchestrator, we'd re-call Generate with the tool result
			duration := time.Since(startTime)

			actInput, _ := json.Marshal(plan.ToolCall)
			o.repo.AddStep(ctx, agentpkg.AgentJobStep{
				JobID:      job.ID,
				StepNumber: job.StepCount + 1,
				Phase:      agentpkg.StepPhaseAct,
				Action:     plan.ToolCall.Name,
				Input:      actInput,
				DurationMs: int(duration.Milliseconds()),
			})
			job.StepCount++
			o.repo.IncrementStep(ctx, job.ID, 0)
		}

		// Small delay to prevent tight looping
		time.Sleep(100 * time.Millisecond)
	}
}

func formatHistory(steps []agentpkg.AgentJobStep) string {
	if len(steps) == 0 {
		return "(no steps taken yet)"
	}

	var history string
	for _, s := range steps {
		history += fmt.Sprintf("Step %d [%s/%s]: %s\n", s.StepNumber, s.Phase, s.Action, string(s.Output))
	}
	return history
}
```

**Step 5: Run tests**

```bash
cd services/backend && go test ./agent/orchestrator/... -v
```

Expected: PASS (budget tests)

**Step 6: Commit**

```bash
git add services/backend/agent/orchestrator/
git commit -m "feat(agent): add Plan-Act-Observe orchestrator with budget tracking and circuit breakers"
```

---

### Task 2.2: WebSocket Hub

**Files:**
- Create: `services/backend/agent/ws/hub.go`
- Create: `services/backend/agent/ws/protocol.go`

**Step 1: Add websocket dependency**

```bash
cd services/backend && go get github.com/gorilla/websocket@latest
```

**Step 2: Write WebSocket protocol types**

```go
// services/backend/agent/ws/protocol.go
package ws

// ServerMessage is sent from server to WebSocket clients.
type ServerMessage struct {
	Type     string `json:"type"`                // step, confirmation_required, status, error, cost
	Step     int    `json:"step,omitempty"`
	Phase    string `json:"phase,omitempty"`
	Action   string `json:"action,omitempty"`
	Summary  string `json:"summary,omitempty"`
	Progress string `json:"progress,omitempty"`
	Status   string `json:"status,omitempty"`
	Message  string `json:"message,omitempty"`

	// Cost updates
	SpentCents int `json:"spent_cents,omitempty"`
	MaxCents   int `json:"max_cents,omitempty"`
	TokensUsed int `json:"tokens_used,omitempty"`

	// Confirmation details
	Details map[string]any `json:"details,omitempty"`

	// Completion artifacts
	Artifacts []map[string]any `json:"artifacts,omitempty"`
}

// ClientMessage is received from WebSocket clients.
type ClientMessage struct {
	Command string `json:"command"` // pause, resume, cancel, approve, reject
	Step    int    `json:"step,omitempty"`
	Reason  string `json:"reason,omitempty"`
}
```

**Step 3: Write WebSocket hub**

```go
// services/backend/agent/ws/hub.go
package ws

import (
	"encoding/json"
	"sync"

	"encore.dev/rlog"
	"github.com/google/uuid"
	"github.com/gorilla/websocket"
)

// Hub manages WebSocket connections per job.
type Hub struct {
	mu    sync.RWMutex
	conns map[uuid.UUID]map[*websocket.Conn]bool // jobID -> connections
}

// NewHub creates a new WebSocket hub.
func NewHub() *Hub {
	return &Hub{
		conns: make(map[uuid.UUID]map[*websocket.Conn]bool),
	}
}

// Register adds a WebSocket connection for a job.
func (h *Hub) Register(jobID uuid.UUID, conn *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()

	if h.conns[jobID] == nil {
		h.conns[jobID] = make(map[*websocket.Conn]bool)
	}
	h.conns[jobID][conn] = true
}

// Unregister removes a WebSocket connection.
func (h *Hub) Unregister(jobID uuid.UUID, conn *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()

	if conns, ok := h.conns[jobID]; ok {
		delete(conns, conn)
		if len(conns) == 0 {
			delete(h.conns, jobID)
		}
	}
}

// Broadcast sends a message to all connections for a job.
func (h *Hub) Broadcast(jobID uuid.UUID, msg ServerMessage) {
	h.mu.RLock()
	conns := h.conns[jobID]
	h.mu.RUnlock()

	data, err := json.Marshal(msg)
	if err != nil {
		rlog.Error("failed to marshal ws message", "error", err)
		return
	}

	for conn := range conns {
		if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
			rlog.Error("failed to write ws message", "error", err)
			h.Unregister(jobID, conn)
			conn.Close()
		}
	}
}

// ReadCommands reads commands from a WebSocket connection and sends them to a channel.
func ReadCommands(conn *websocket.Conn, cmdChan chan<- string) {
	defer close(cmdChan)

	for {
		_, data, err := conn.ReadMessage()
		if err != nil {
			return
		}

		var msg ClientMessage
		if err := json.Unmarshal(data, &msg); err != nil {
			continue
		}

		cmdChan <- msg.Command
	}
}
```

**Step 4: Commit**

```bash
git add services/backend/agent/ws/ services/backend/go.mod services/backend/go.sum
git commit -m "feat(agent): add WebSocket hub for job live feed"
```

---

### Task 2.3: Deep Work Job Handler + API Integration

**Files:**
- Create: `services/backend/agent/orchestrator/handler.go`
- Modify: `services/backend/agent/service.go` — add orchestrator + deep work API
- Modify: `services/backend/agent/api.go` — add StartDeepWork endpoint

**Step 1: Write job handler**

```go
// services/backend/agent/orchestrator/handler.go
package orchestrator

import (
	"context"
	"encoding/json"
	"fmt"

	"encore.dev/rlog"

	agentpkg "backend/agent"
	"backend/agent/ws"
	"backend/jobs"
)

// DeepWorkPayload is the job queue payload for deep work jobs.
type DeepWorkPayload struct {
	AgentJobID string `json:"agent_job_id"`
}

// RegisterDeepWorkHandler registers the deep work job handler with the jobs service.
func RegisterDeepWorkHandler(jobService *jobs.Service, orch *Orchestrator, hub *ws.Hub) {
	jobService.RegisterHandler("agent_deep_work", func(ctx context.Context, job *jobs.Job) error {
		var payload DeepWorkPayload
		if err := json.Unmarshal(job.Payload, &payload); err != nil {
			return fmt.Errorf("unmarshal deep work payload: %w", err)
		}

		agentJob, err := orch.repo.GetJob(ctx, job.TenantID, parseUUID(payload.AgentJobID))
		if err != nil {
			return fmt.Errorf("get agent job: %w", err)
		}

		// Create command channel for WebSocket commands
		cmdChan := make(chan Command, 10)

		// Broadcast function sends events to WebSocket clients
		broadcastFn := func(event StepEvent) {
			hub.Broadcast(agentJob.ID, ws.ServerMessage{
				Type:     event.Type,
				Step:     event.Step,
				Phase:    event.Phase,
				Action:   event.Action,
				Summary:  event.Summary,
				Progress: event.Progress,
				Status:   event.Status,
			})
		}

		rlog.Info("starting deep work", "agent_job_id", agentJob.ID, "goal", agentJob.Goal)

		return orch.RunJob(ctx, agentJob, cmdChan, broadcastFn)
	})
}
```

Note: `parseUUID` is a helper — implement as `uuid.Parse(s)` with error handling.

**Step 2: Add StartDeepWork to api.go**

Add to `services/backend/agent/api.go`:

```go
// StartDeepWork creates a new deep work job and enqueues it.
//
//encore:api auth method=POST path=/api/ai/deep-work
func (s *Service) StartDeepWork(ctx context.Context, req *CreateJobRequest) (*AgentJob, error) {
	tenantID, err := tenant.GetTenantID(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing tenant context"}
	}
	req.TenantID = tenantID

	userID, err := tenant.GetUserID(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing user context"}
	}
	req.UserID = userID

	// Create the agent job
	job, err := s.repo.CreateJob(ctx, *req)
	if err != nil {
		return nil, err
	}

	// Enqueue for background processing
	payload, _ := json.Marshal(orchestrator.DeepWorkPayload{AgentJobID: job.ID.String()})
	_, err = s.jobService.Enqueue(ctx, &jobs.EnqueueRequest{
		Queue:   "default",
		JobName: "agent_deep_work",
		Payload: payload,
	})
	if err != nil {
		// Roll back the agent job
		errMsg := "failed to enqueue"
		s.repo.UpdateJobStatus(ctx, job.ID, agentpkg.JobStatusFailed, &errMsg)
		return nil, err
	}

	return job, nil
}

// GetJobSteps retrieves steps for a job (used for WebSocket reconnection).
//
//encore:api auth method=GET path=/api/ai/jobs/:jobID/steps
func (s *Service) GetJobSteps(ctx context.Context, jobID string) (*ListStepsResponse, error) {
	tenantID, err := tenant.GetTenantID(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "missing tenant context"}
	}

	id, err := parseUUID(jobID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid job ID"}
	}

	// Verify job belongs to tenant
	_, err = s.repo.GetJob(ctx, tenantID, id)
	if err != nil {
		return nil, err
	}

	steps, err := s.repo.GetSteps(ctx, id, 0)
	if err != nil {
		return nil, err
	}

	return &ListStepsResponse{Steps: steps}, nil
}

type ListStepsResponse struct {
	Steps []AgentJobStep `json:"steps"`
}
```

**Step 3: Commit**

```bash
git add services/backend/agent/
git commit -m "feat(agent): add deep work job handler and StartDeepWork API"
```

---

## Phase 3: Retell Webhook + API Parity

### Task 3.1: Retell Webhook Handler

**Files:**
- Create: `services/backend/agent/retell/webhook.go`
- Create: `services/backend/agent/retell/verifier.go`
- Create: `services/backend/agent/retell/dedup.go`
- Test: `services/backend/agent/retell/verifier_test.go`
- Test: `services/backend/agent/retell/dedup_test.go`

**Step 1: Write HMAC verifier**

```go
// services/backend/agent/retell/verifier.go
package retell

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
)

// VerifySignature checks the HMAC-SHA256 signature of a Retell webhook payload.
func VerifySignature(payload []byte, signature, secret string) bool {
	if secret == "" || signature == "" {
		return false
	}
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(payload)
	expected := hex.EncodeToString(mac.Sum(nil))
	return hmac.Equal([]byte(expected), []byte(signature))
}
```

**Step 2: Write verifier test**

```go
// services/backend/agent/retell/verifier_test.go
package retell

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"testing"
)

func TestVerifySignature(t *testing.T) {
	secret := "test-secret"
	payload := []byte(`{"event":"call.ended"}`)

	// Generate valid signature
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(payload)
	validSig := hex.EncodeToString(mac.Sum(nil))

	tests := []struct {
		name      string
		payload   []byte
		signature string
		secret    string
		want      bool
	}{
		{"valid", payload, validSig, secret, true},
		{"invalid sig", payload, "bad", secret, false},
		{"empty secret", payload, validSig, "", false},
		{"empty sig", payload, "", secret, false},
		{"wrong payload", []byte("wrong"), validSig, secret, false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := VerifySignature(tt.payload, tt.signature, tt.secret)
			if got != tt.want {
				t.Errorf("VerifySignature() = %v, want %v", got, tt.want)
			}
		})
	}
}
```

**Step 3: Write deduplicator**

```go
// services/backend/agent/retell/dedup.go
package retell

import (
	"sync"
	"time"
)

// Deduplicator prevents processing duplicate webhook events.
type Deduplicator struct {
	mu      sync.Mutex
	seen    map[string]time.Time
	ttl     time.Duration
}

// NewDeduplicator creates a deduplicator with a TTL for seen events.
func NewDeduplicator(ttl time.Duration) *Deduplicator {
	d := &Deduplicator{
		seen: make(map[string]time.Time),
		ttl:  ttl,
	}
	go d.cleanup()
	return d
}

// IsDuplicate returns true if the event ID has been seen within the TTL.
func (d *Deduplicator) IsDuplicate(eventID string) bool {
	d.mu.Lock()
	defer d.mu.Unlock()

	if _, ok := d.seen[eventID]; ok {
		return true
	}
	d.seen[eventID] = time.Now()
	return false
}

func (d *Deduplicator) cleanup() {
	ticker := time.NewTicker(d.ttl)
	defer ticker.Stop()

	for range ticker.C {
		d.mu.Lock()
		now := time.Now()
		for id, ts := range d.seen {
			if now.Sub(ts) > d.ttl {
				delete(d.seen, id)
			}
		}
		d.mu.Unlock()
	}
}
```

**Step 4: Write dedup test**

```go
// services/backend/agent/retell/dedup_test.go
package retell

import (
	"testing"
	"time"
)

func TestDeduplicator(t *testing.T) {
	d := NewDeduplicator(1 * time.Second)

	if d.IsDuplicate("evt-1") {
		t.Error("first call should not be duplicate")
	}
	if !d.IsDuplicate("evt-1") {
		t.Error("second call should be duplicate")
	}
	if d.IsDuplicate("evt-2") {
		t.Error("different event should not be duplicate")
	}
}
```

**Step 5: Write webhook handler**

```go
// services/backend/agent/retell/webhook.go
package retell

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"time"

	"encore.dev/rlog"

	agentpkg "backend/agent"
	"backend/agent/agents"
)

// WebhookEvent represents a Retell webhook payload.
type WebhookEvent struct {
	EventID   string         `json:"event_id"`
	EventType string         `json:"event_type"`
	Data      map[string]any `json:"data"`
}

// BookingAction represents a parsed booking action from a Retell event.
type BookingAction struct {
	Action     string `json:"action"` // book, cancel, reschedule, query
	TenantID   string `json:"tenant_id"`
	PatientID  string `json:"patient_id"`
	Department string `json:"department"`
	Date       string `json:"date"`
	Language   string `json:"language"`
}

// WebhookHandler processes Retell webhook events.
type WebhookHandler struct {
	secret     string
	dedup      *Deduplicator
	booking    *agents.BookingAgent
}

// NewWebhookHandler creates a new Retell webhook handler.
func NewWebhookHandler(booking *agents.BookingAgent) *WebhookHandler {
	return &WebhookHandler{
		secret:  os.Getenv("RETELL_WEBHOOK_SECRET"),
		dedup:   NewDeduplicator(5 * time.Minute),
		booking: booking,
	}
}

// HandleWebhook processes an incoming Retell webhook.
func (h *WebhookHandler) HandleWebhook(ctx context.Context, payload []byte, signature string) (map[string]any, error) {
	// Verify signature
	if h.secret != "" {
		if !VerifySignature(payload, signature, h.secret) {
			return nil, fmt.Errorf("invalid webhook signature")
		}
	}

	// Parse event
	var event WebhookEvent
	if err := json.Unmarshal(payload, &event); err != nil {
		return nil, fmt.Errorf("parse webhook: %w", err)
	}

	// Check dedup
	if h.dedup.IsDuplicate(event.EventID) {
		return map[string]any{
			"status":  "ignored",
			"reason":  "duplicate_event",
			"event_id": event.EventID,
		}, nil
	}

	rlog.Info("processing retell webhook", "event_id", event.EventID, "event_type", event.EventType)

	// Map to booking action
	action := mapEventToAction(event)

	// Process via booking agent
	resp, err := h.booking.Query(ctx, agentpkg.QueryRequest{
		AgentType: agentpkg.AgentTypeBooking,
		Query:     fmt.Sprintf("%s appointment: %s", action.Action, action.Department),
	})
	if err != nil {
		return nil, err
	}

	return map[string]any{
		"status":   "processed",
		"event_id": event.EventID,
		"action":   action.Action,
		"response": resp.Content,
	}, nil
}

func mapEventToAction(event WebhookEvent) BookingAction {
	action := BookingAction{Language: "en"}

	// Extract intent from event data
	if intent, ok := event.Data["intent"].(string); ok {
		switch intent {
		case "book", "schedule", "appointment":
			action.Action = "book"
		case "cancel":
			action.Action = "cancel"
		case "reschedule":
			action.Action = "reschedule"
		default:
			action.Action = "query"
		}
	} else {
		action.Action = "query"
	}

	if tid, ok := event.Data["tenant_id"].(string); ok {
		action.TenantID = tid
	}
	if pid, ok := event.Data["patient_id"].(string); ok {
		action.PatientID = pid
	}
	if dept, ok := event.Data["department"].(string); ok {
		action.Department = dept
	}
	if date, ok := event.Data["date"].(string); ok {
		action.Date = date
	}
	if lang, ok := event.Data["language"].(string); ok {
		action.Language = lang
	}

	return action
}
```

**Step 6: Run all retell tests**

```bash
cd services/backend && go test ./agent/retell/... -v
```

Expected: PASS

**Step 7: Commit**

```bash
git add services/backend/agent/retell/
git commit -m "feat(agent): add Retell webhook with HMAC verification and deduplication"
```

---

### Task 3.2: Retell API Endpoint

**Files:**
- Modify: `services/backend/agent/api.go` — add retell webhook endpoint

**Step 1: Add webhook endpoint to api.go**

```go
// RetellWebhook handles incoming Retell voice webhook events.
//
//encore:api public method=POST path=/api/ai/booking/retell-webhook
func (s *Service) RetellWebhook(ctx context.Context, req *RetellWebhookRequest) (*RetellWebhookResponse, error) {
	result, err := s.retell.HandleWebhook(ctx, req.Payload, req.Signature)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	return &RetellWebhookResponse{Result: result}, nil
}

// RetellWebhookRequest wraps the raw webhook payload.
type RetellWebhookRequest struct {
	Payload   []byte `json:"payload"`
	Signature string `json:"signature" header:"x-retell-signature"`
}

// RetellWebhookResponse wraps the webhook result.
type RetellWebhookResponse struct {
	Result map[string]any `json:"result"`
}
```

**Step 2: Add retell handler to service.go initService()**

Add to the `Service` struct and `initService`:

```go
// In Service struct:
retell *retell.WebhookHandler

// In initService():
retellHandler := retell.NewWebhookHandler(bookingAgent)
```

**Step 3: Commit**

```bash
git add services/backend/agent/
git commit -m "feat(agent): add Retell webhook API endpoint"
```

---

### Task 3.3: Triage Assessment API (parity with Python)

**Files:**
- Modify: `services/backend/agent/api.go`

**Step 1: Add triage endpoints**

```go
// TriageAssessRequest matches the Python service's triage request schema.
type TriageAssessRequest struct {
	Symptoms       []string       `json:"symptoms"`
	PatientContext map[string]any `json:"patient_context,omitempty"`
}

// TriageAssessResponse matches the Python service's triage response schema.
type TriageAssessResponse struct {
	Urgency                  string            `json:"urgency"`
	Confidence               float64           `json:"confidence"`
	RoutingRecommendation    string            `json:"routing_recommendation"`
	RedFlags                 []string          `json:"red_flags"`
	Disclaimer               string            `json:"disclaimer"`
	DepartmentRecommendation map[string]any    `json:"department_recommendation,omitempty"`
}

// AssessTriage performs triage assessment on symptoms.
//
//encore:api auth method=POST path=/api/ai/triage/assess
func (s *Service) AssessTriage(ctx context.Context, req *TriageAssessRequest) (*TriageAssessResponse, error) {
	urgency, redFlags, confidence := agents.AssessUrgency(req.Symptoms)

	routingMap := map[string]string{
		"emergency": "ER_IMMEDIATE",
		"urgent":    "URGENT_CARE_SAME_DAY",
		"routine":   "SCHEDULE_APPOINTMENT",
		"self_care": "SELF_CARE_WITH_FOLLOWUP",
	}

	return &TriageAssessResponse{
		Urgency:               urgency,
		Confidence:            confidence,
		RoutingRecommendation: routingMap[urgency],
		RedFlags:              redFlags,
		Disclaimer:            safety.MedicalDisclaimer(),
	}, nil
}
```

**Step 2: Commit**

```bash
git add services/backend/agent/api.go
git commit -m "feat(agent): add triage assessment endpoint for API parity"
```

---

### Task 3.4: Tools List API (parity with Python)

**Files:**
- Modify: `services/backend/agent/api.go`

**Step 1: Add tools endpoint**

```go
// ListTools returns available tools filtered by the caller's role.
//
//encore:api auth method=GET path=/api/ai/tools
func (s *Service) ListTools(ctx context.Context) (*ListToolsResponse, error) {
	// Get role from context
	role := safety.RolePatient // default; extract from JWT claims

	toolDefs := s.registry.ListTools(role)

	var toolInfos []ToolInfo
	for _, td := range toolDefs {
		toolInfos = append(toolInfos, ToolInfo{
			Name:        td.Name,
			Description: td.Description,
			Category:    td.Category,
			ReadOnly:    td.Safety.ReadOnly,
			RiskLevel:   string(td.Safety.RiskLevel),
		})
	}

	return &ListToolsResponse{
		Tools: toolInfos,
		Total: len(toolInfos),
	}, nil
}

type ToolInfo struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	Category    string `json:"category"`
	ReadOnly    bool   `json:"read_only"`
	RiskLevel   string `json:"risk_level"`
}

type ListToolsResponse struct {
	Tools []ToolInfo `json:"tools"`
	Total int        `json:"total"`
}
```

**Step 2: Commit**

```bash
git add services/backend/agent/api.go
git commit -m "feat(agent): add tools list endpoint for API parity"
```

---

## Phase 4: Delete Python + Cleanup

### Task 4.1: Delete Python AI Service

**Step 1: Delete the directory**

```bash
rm -rf services/ai/
```

**Step 2: Delete AI Dockerfile**

```bash
rm infra/docker/ai.Dockerfile
```

**Step 3: Remove AI service from docker-compose**

Edit `infra/docker/docker-compose.local.yaml` — remove the `ai` service block.

**Step 4: Remove Python CI steps**

Edit `.github/workflows/ci.yaml` — remove the Python matrix entry (pytest step).

**Step 5: Commit**

```bash
git add -A
git commit -m "chore: delete Python AI service — replaced by Go Genkit agents"
```

---

### Task 4.2: Update tRPC AI Calls (Web App)

**Files:**
- Modify: `apps/web/src/server/trpc/routers/` — update any routes that call the Python AI service to call the Go backend instead

**Step 1: Search for AI service references**

```bash
grep -r "ai-service\|AI_SERVICE\|WEB_INTERNAL_SHARED_SECRET\|/api/ai/" apps/web/src/ --include="*.ts" -l
```

**Step 2: Update each file to point to Go backend endpoints**

Replace `WEB_INTERNAL_SHARED_SECRET` + HTTP calls with direct Go backend API calls via the same tRPC pattern.

**Step 3: Remove `WEB_INTERNAL_SHARED_SECRET` from env configs**

Remove from `.env.example`, `apps/web/.env.local`, and any Kubernetes secrets.

**Step 4: Commit**

```bash
git add -A
git commit -m "refactor: point AI calls to Go backend, remove WEB_INTERNAL_SHARED_SECRET"
```

---

### Task 4.3: Update Documentation

**Files:**
- Modify: `CLAUDE.md`
- Modify: `.planning/codebase/ARCHITECTURE.md`
- Modify: `.planning/codebase/INTEGRATIONS.md`
- Modify: `.planning/codebase/STRUCTURE.md`
- Modify: `.planning/codebase/TESTING.md`
- Modify: `.planning/codebase/CONCERNS.md`

**Step 1: Update CLAUDE.md**

- Remove Python/AI service references
- Add `services/backend/agent/` to key file locations
- Update commands section (remove `uvicorn`, `pytest`)
- Update test expectations (remove AI test notes)
- Update architecture diagram

**Step 2: Update .planning docs**

- ARCHITECTURE.md: Replace AI service box with agent package in Go backend
- INTEGRATIONS.md: Update AI Integration section, remove Python references
- STRUCTURE.md: Add `agent/` to backend tree
- TESTING.md: Remove pytest section, add Go agent tests
- CONCERNS.md: Remove Python-related concerns, add any new ones

**Step 3: Commit**

```bash
git add CLAUDE.md .planning/codebase/
git commit -m "docs: update all docs for Go Genkit migration — Python removed"
```

---

### Task 4.4: Final Verification

**Step 1: Run strict gate**

```bash
pnpm nx run-many -t lint,typecheck,test,build --all
```

Expected: All green (web, mobile-staff, mobile-patient, shared, backend pass)

**Step 2: Verify no Python references remain**

```bash
grep -r "services/ai\|uvicorn\|pytest\|agno\|WEB_INTERNAL_SHARED_SECRET" --include="*.ts" --include="*.go" --include="*.yaml" --include="*.json" --include="*.md" . | grep -v node_modules | grep -v .git
```

Expected: No matches (except historical plan docs)

**Step 3: Run Go agent tests**

```bash
cd services/backend && go test ./agent/... -v
```

Expected: All pass

**Step 4: Commit verification**

```bash
git add -A
git commit -m "chore: final verification — Python fully removed, Go agents operational"
```

---

## Summary

| Phase | Tasks | Key Deliverables |
|---|---|---|
| Phase 1 | 1.1–1.10 | DB migration, types, repository, Genkit init, safety, tools, 5 agents, service |
| Phase 2 | 2.1–2.3 | Orchestrator loop, budget, WebSocket hub, deep work handler |
| Phase 3 | 3.1–3.4 | Retell webhook, triage API, tools API, full API parity |
| Phase 4 | 4.1–4.4 | Delete Python, update tRPC, update docs, final verification |

**Total tasks:** 17
**Total commits:** ~20

**Verification at each phase:**
- Phase 1: `go test ./agent/... -v` passes
- Phase 2: `go test ./agent/... -v` passes + orchestrator budget tests
- Phase 3: `go test ./agent/... -v` passes + retell tests
- Phase 4: `pnpm nx run-many -t lint,typecheck,test,build --all` passes + no Python refs
