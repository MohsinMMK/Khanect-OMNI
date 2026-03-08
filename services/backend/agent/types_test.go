package agent

import "testing"

func TestDeepWorkRequestNormalizeDefaults(t *testing.T) {
	req := DeepWorkRequest{Goal: "Prepare discharge summary"}

	req.Normalize()

	if req.AgentName != DefaultDeepWorkAgentName {
		t.Fatalf("AgentName = %q, want %q", req.AgentName, DefaultDeepWorkAgentName)
	}
	if req.MaxSteps != DefaultDeepWorkMaxSteps {
		t.Fatalf("MaxSteps = %d, want %d", req.MaxSteps, DefaultDeepWorkMaxSteps)
	}
	if req.MaxCostCents != DefaultDeepWorkMaxCostCents {
		t.Fatalf("MaxCostCents = %d, want %d", req.MaxCostCents, DefaultDeepWorkMaxCostCents)
	}
	if req.ContextJSON != "{}" {
		t.Fatalf("ContextJSON = %q, want {}", req.ContextJSON)
	}
}

func TestDeepWorkRequestValidateRequiresGoal(t *testing.T) {
	req := DeepWorkRequest{}

	if err := req.Validate(); err == nil {
		t.Fatal("expected validation error for missing goal")
	}
}

func TestNormalizeCompatRole(t *testing.T) {
	tests := []struct {
		name string
		in   string
		want CompatRole
	}{
		{name: "admin", in: "admin", want: CompatRoleAdmin},
		{name: "super admin", in: "super_admin", want: CompatRoleAdmin},
		{name: "provider", in: "provider", want: CompatRoleProvider},
		{name: "fulfillment", in: "fulfillment", want: CompatRoleStaff},
		{name: "facilities", in: "facilities", want: CompatRoleStaff},
		{name: "patient", in: "patient", want: CompatRolePatient},
		{name: "unknown", in: "unknown", want: CompatRolePatient},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := NormalizeCompatRole(tt.in); got != tt.want {
				t.Fatalf("NormalizeCompatRole(%q) = %q, want %q", tt.in, got, tt.want)
			}
		})
	}
}

func TestJobStatusIsValid(t *testing.T) {
	if !JobStatusRunning.IsValid() {
		t.Fatal("expected running status to be valid")
	}
	if JobStatus("bogus").IsValid() {
		t.Fatal("expected bogus status to be invalid")
	}
}
