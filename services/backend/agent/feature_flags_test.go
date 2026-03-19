package agent

import (
	"os"
	"testing"
)

func TestLoadFeatureFlagsFromEnv_Defaults(t *testing.T) {
	// Clear relevant env vars
	os.Unsetenv("AGENT_VOICE_ENABLED")
	os.Unsetenv("AGENT_CLINICAL_ENABLED")

	flags := LoadFeatureFlagsFromEnv()

	if !flags.VoiceEnabled {
		t.Error("Expected VoiceEnabled=true by default")
	}
	if flags.ClinicalEnabled {
		t.Error("Expected ClinicalEnabled=false by default")
	}
	if flags.BillingEnabled {
		t.Error("Expected BillingEnabled=false by default")
	}
	if flags.ComplianceEnabled {
		t.Error("Expected ComplianceEnabled=false by default")
	}
	if flags.AIProviderMode != "live" {
		t.Errorf("Expected AIProviderMode='live', got %q", flags.AIProviderMode)
	}
}

func TestIsAgentEnabled_Voice(t *testing.T) {
	flags := &FeatureFlags{VoiceEnabled: true}

	if !flags.IsAgentEnabled("voice", CompatRolePatient) {
		t.Error("Expected voice enabled for patient when VoiceEnabled=true")
	}

	flags.VoiceEnabled = false
	if flags.IsAgentEnabled("voice", CompatRolePatient) {
		t.Error("Expected voice disabled when VoiceEnabled=false")
	}
}

func TestIsAgentEnabled_Clinical(t *testing.T) {
	flags := &FeatureFlags{ClinicalEnabled: true}

	// Should work for Patient (READ), Provider, Nurse, Admin
	if !flags.IsAgentEnabled("clinical", CompatRolePatient) {
		t.Error("Expected clinical enabled for Patient when flag is true")
	}
	if !flags.IsAgentEnabled("clinical", CompatRoleProvider) {
		t.Error("Expected clinical enabled for Provider when flag is true")
	}
	if !flags.IsAgentEnabled("clinical", CompatRoleNurse) {
		t.Error("Expected clinical enabled for Nurse when flag is true")
	}
	if !flags.IsAgentEnabled("clinical", CompatRoleAdmin) {
		t.Error("Expected clinical enabled for Admin when flag is true")
	}

	// Should NOT work for Staff
	if flags.IsAgentEnabled("clinical", CompatRoleStaff) {
		t.Error("Expected clinical disabled for Staff")
	}

	// Should NOT work when flag is false
	flags.ClinicalEnabled = false
	if flags.IsAgentEnabled("clinical", CompatRoleProvider) {
		t.Error("Expected clinical disabled when flag is false")
	}
}

func TestIsAgentEnabled_Billing(t *testing.T) {
	flags := &FeatureFlags{BillingEnabled: true}

	// Should work for Patient (READ), Nurse (READ), Staff, Provider, Admin
	if !flags.IsAgentEnabled("billing", CompatRolePatient) {
		t.Error("Expected billing enabled for Patient when flag is true")
	}
	if !flags.IsAgentEnabled("billing", CompatRoleNurse) {
		t.Error("Expected billing enabled for Nurse when flag is true")
	}
	if !flags.IsAgentEnabled("billing", CompatRoleStaff) {
		t.Error("Expected billing enabled for Staff when flag is true")
	}
	if !flags.IsAgentEnabled("billing", CompatRoleProvider) {
		t.Error("Expected billing enabled for Provider when flag is true")
	}
}

func TestIsAgentEnabled_Compliance(t *testing.T) {
	flags := &FeatureFlags{ComplianceEnabled: true}

	// Should work for Provider (READ) and Admin (FULL)
	if !flags.IsAgentEnabled("compliance", CompatRoleAdmin) {
		t.Error("Expected compliance enabled for Admin when flag is true")
	}
	if !flags.IsAgentEnabled("compliance", CompatRoleProvider) {
		t.Error("Expected compliance enabled for Provider")
	}
	if flags.IsAgentEnabled("compliance", CompatRolePatient) {
		t.Error("Expected compliance disabled for Patient")
	}

	// Should NOT work when flag is false
	flags.ComplianceEnabled = false
	if flags.IsAgentEnabled("compliance", CompatRoleAdmin) {
		t.Error("Expected compliance disabled when flag is false")
	}
}

func TestAgentAccessLevel(t *testing.T) {
	flags := &FeatureFlags{
		ClinicalEnabled:   true,
		BillingEnabled:    true,
		ComplianceEnabled: true,
	}

	tests := []struct {
		name      string
		agentType string
		role      CompatRole
		want      AgentAccessLevel
	}{
		{name: "patient clinical read", agentType: "clinical", role: CompatRolePatient, want: AgentAccessRead},
		{name: "nurse clinical full", agentType: "clinical", role: CompatRoleNurse, want: AgentAccessFull},
		{name: "staff clinical none", agentType: "clinical", role: CompatRoleStaff, want: AgentAccessNone},
		{name: "patient billing read", agentType: "billing", role: CompatRolePatient, want: AgentAccessRead},
		{name: "staff billing full", agentType: "billing", role: CompatRoleStaff, want: AgentAccessFull},
		{name: "provider compliance read", agentType: "compliance", role: CompatRoleProvider, want: AgentAccessRead},
		{name: "admin compliance full", agentType: "compliance", role: CompatRoleAdmin, want: AgentAccessFull},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := flags.AgentAccessLevel(tt.agentType, tt.role); got != tt.want {
				t.Fatalf("AgentAccessLevel(%q, %q) = %q, want %q", tt.agentType, tt.role, got, tt.want)
			}
		})
	}
}

func TestFeatureFlagsIsMockMode(t *testing.T) {
	flags := &FeatureFlags{AIProviderMode: "mock"}
	if !flags.IsMockMode() {
		t.Error("Expected IsMockMode=true when AI_PROVIDER_MODE=mock")
	}

	flags.AIProviderMode = "live"
	if flags.IsMockMode() {
		t.Error("Expected IsMockMode=false when AI_PROVIDER_MODE=live")
	}
}

func TestGetBoolEnv(t *testing.T) {
	os.Setenv("TEST_BOOL_VAR", "true")
	defer os.Unsetenv("TEST_BOOL_VAR")

	if !getBoolEnv("TEST_BOOL_VAR", false) {
		t.Error("Expected true from env var")
	}

	if !getBoolEnv("NONEXISTENT_VAR", true) {
		t.Error("Expected default value true")
	}
}
