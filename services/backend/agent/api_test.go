package agent

import (
	"context"
	"testing"
	"time"

	authctx "backend/auth"
	"backend/tenant"
)

func TestBuildTenantResponse(t *testing.T) {
	identity := &Identity{
		TenantID:    "e62c5952-b470-47a2-a982-f107f1dd0ca0",
		TenantSlug:  "city-hospital",
		TenantName:  "City Hospital",
		UserID:      "user-123",
		Role:        "provider",
		Permissions: []string{"read:ai"},
	}

	response := buildTenantResponse(identity)
	if response.TenantID != identity.TenantID {
		t.Fatalf("TenantID = %q, want %q", response.TenantID, identity.TenantID)
	}
	if response.Role != "provider" {
		t.Fatalf("Role = %q, want provider", response.Role)
	}
}

func TestBuildServiceStatsResponse(t *testing.T) {
	identity := &Identity{
		TenantID:   "e62c5952-b470-47a2-a982-f107f1dd0ca0",
		TenantSlug: "city-hospital",
	}

	stats := buildServiceStatsResponse(testStartedAt(), NewToolCatalog(), identity)
	if stats.Service["version"] != "1.0.0" {
		t.Fatalf("version = %v, want 1.0.0", stats.Service["version"])
	}
	if stats.Tools["total_tools"] == nil {
		t.Fatal("expected total_tools stat")
	}
}

func TestNewAgentJob(t *testing.T) {
	req := &DeepWorkRequest{
		Goal:         "Draft operational summary",
		AgentName:    "orchestrator",
		Context:      map[string]any{"department": "ops"},
		MaxSteps:     5,
		MaxCostCents: 1000,
	}
	identity := &Identity{
		TenantID: "e62c5952-b470-47a2-a982-f107f1dd0ca0",
		UserID:   "user-123",
	}

	job, step, err := newAgentJob(identity, req)
	if err != nil {
		t.Fatalf("newAgentJob() error = %v", err)
	}
	if job.Status != JobStatusPending {
		t.Fatalf("job.Status = %q, want pending", job.Status)
	}
	if step.Phase != StepPhasePlan {
		t.Fatalf("step.Phase = %q, want plan", step.Phase)
	}
}

func TestResolveIdentityFromContext(t *testing.T) {
	ctx := tenant.WithTenantContext(context.Background(), &tenant.TenantContext{
		TenantID:   "e62c5952-b470-47a2-a982-f107f1dd0ca0",
		TenantName: "City Hospital",
	})
	ctx = authctx.WithUserContext(ctx, &authctx.UserContext{
		UserID:   "user-123",
		TenantID: "e62c5952-b470-47a2-a982-f107f1dd0ca0",
		Role:     "provider",
	})

	identity, err := resolveIdentity(ctx)
	if err != nil {
		t.Fatalf("resolveIdentity() error = %v", err)
	}
	if identity.TenantSlug != "city-hospital" {
		t.Fatalf("TenantSlug = %q, want city-hospital", identity.TenantSlug)
	}
	if identity.Role != "provider" {
		t.Fatalf("Role = %q, want provider", identity.Role)
	}
}

func testStartedAt() time.Time {
	return time.Now().Add(-5 * time.Minute)
}
