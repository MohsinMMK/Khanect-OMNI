package agent

import (
	"testing"
)

// TestComplianceToolAccessMatrix validates each role sees the correct compliance tools
func TestComplianceToolAccessMatrix(t *testing.T) {
	flags := FeatureFlags{ComplianceEnabled: true}
	catalog := NewToolCatalog(flags)

	tests := []struct {
		name           string
		role           CompatRole
		wantTools      []string
		forbiddenTools []string
	}{
		{
			name:           "patient has no compliance access",
			role:           CompatRolePatient,
			wantTools:      []string{},
			forbiddenTools: []string{"get_compliance_report", "get_consent_audit_log", "verify_dpdp_compliance", "check_abdm_status", "generate_compliance_report", "run_compliance_audit"},
		},
		{
			name:           "nurse has no compliance access",
			role:           CompatRoleNurse,
			wantTools:      []string{},
			forbiddenTools: []string{"get_compliance_report", "get_consent_audit_log", "verify_dpdp_compliance", "check_abdm_status", "generate_compliance_report", "run_compliance_audit"},
		},
		{
			name:           "provider read-only access",
			role:           CompatRoleProvider,
			wantTools:      []string{"get_compliance_report", "get_consent_audit_log", "verify_dpdp_compliance", "check_abdm_status"},
			forbiddenTools: []string{"generate_compliance_report", "run_compliance_audit"},
		},
		{
			name:           "staff has no compliance access",
			role:           CompatRoleStaff,
			wantTools:      []string{},
			forbiddenTools: []string{"get_compliance_report", "get_consent_audit_log", "verify_dpdp_compliance", "check_abdm_status", "generate_compliance_report", "run_compliance_audit"},
		},
		{
			name:           "admin full access",
			role:           CompatRoleAdmin,
			wantTools:      []string{"get_compliance_report", "get_consent_audit_log", "verify_dpdp_compliance", "check_abdm_status", "generate_compliance_report", "run_compliance_audit"},
			forbiddenTools: []string{},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tools := catalog.List(tt.role, "compliance", nil)
			toolNames := make(map[string]bool)
			for _, tool := range tools {
				toolNames[tool.Name] = true
			}

			// Check wanted tools are present
			for _, want := range tt.wantTools {
				if !toolNames[want] {
					t.Errorf("role %q should have access to tool %q", tt.role, want)
				}
			}

			// Check forbidden tools are absent
			for _, forbidden := range tt.forbiddenTools {
				if toolNames[forbidden] {
					t.Errorf("role %q should NOT have access to tool %q", tt.role, forbidden)
				}
			}
		})
	}
}

// TestCanUseComplianceAgentToolReadVsMutate validates read vs mutate permissions
func TestCanUseComplianceAgentToolReadVsMutate(t *testing.T) {
	flags := FeatureFlags{ComplianceEnabled: true}

	tests := []struct {
		name     string
		role     CompatRole
		readOnly bool
		want     bool
	}{
		// Read-only tools: Only Provider and Admin can use
		{"patient cannot use read-only", CompatRolePatient, true, false},
		{"nurse cannot use read-only", CompatRoleNurse, true, false},
		{"provider can use read-only", CompatRoleProvider, true, true},
		{"staff cannot use read-only", CompatRoleStaff, true, false},
		{"admin can use read-only", CompatRoleAdmin, true, true},

		// Mutating tools: Only Admin can use
		{"patient cannot use mutate", CompatRolePatient, false, false},
		{"nurse cannot use mutate", CompatRoleNurse, false, false},
		{"provider cannot use mutate", CompatRoleProvider, false, false},
		{"staff cannot use mutate", CompatRoleStaff, false, false},
		{"admin can use mutate", CompatRoleAdmin, false, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := flags.CanUseAgentTool("compliance", tt.role, tt.readOnly)
			if got != tt.want {
				t.Errorf("CanUseAgentTool(compliance, %q, readOnly=%v) = %v, want %v", tt.role, tt.readOnly, got, tt.want)
			}
		})
	}
}

// TestCanQueryComplianceAgentByRole validates query access for compliance agent
func TestCanQueryComplianceAgentByRole(t *testing.T) {
	flags := FeatureFlags{ComplianceEnabled: true}

	tests := []struct {
		name string
		role CompatRole
		want bool
	}{
		{"patient cannot query compliance", CompatRolePatient, false},
		{"nurse cannot query compliance", CompatRoleNurse, false},
		{"provider can query compliance", CompatRoleProvider, true},
		{"staff cannot query compliance", CompatRoleStaff, false},
		{"admin can query compliance", CompatRoleAdmin, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := flags.IsAgentEnabled("compliance", tt.role)
			if got != tt.want {
				t.Errorf("IsAgentEnabled(compliance, %q) = %v, want %v", tt.role, got, tt.want)
			}
		})
	}
}

// TestComplianceFeatureFlagGating validates compliance is gated by feature flag
func TestComplianceFeatureFlagGating(t *testing.T) {
	// When compliance is disabled
	disabledFlags := FeatureFlags{ComplianceEnabled: false}
	for _, role := range []CompatRole{CompatRolePatient, CompatRoleNurse, CompatRoleProvider, CompatRoleStaff, CompatRoleAdmin} {
		if disabledFlags.IsAgentEnabled("compliance", role) {
			t.Errorf("compliance should be disabled for role %q when ComplianceEnabled=false", role)
		}
	}

	// When compliance is enabled
	enabledFlags := FeatureFlags{ComplianceEnabled: true}
	// Provider and Admin should have access
	if !enabledFlags.IsAgentEnabled("compliance", CompatRoleProvider) {
		t.Errorf("compliance should be enabled for provider when ComplianceEnabled=true")
	}
	if !enabledFlags.IsAgentEnabled("compliance", CompatRoleAdmin) {
		t.Errorf("compliance should be enabled for admin when ComplianceEnabled=true")
	}
	// Others should not
	for _, role := range []CompatRole{CompatRolePatient, CompatRoleNurse, CompatRoleStaff} {
		if enabledFlags.IsAgentEnabled("compliance", role) {
			t.Errorf("compliance should be disabled for role %q when ComplianceEnabled=true (no access in matrix)", role)
		}
	}
}

// TestComplianceAccessLevels validates correct access levels per role
func TestComplianceAccessLevels(t *testing.T) {
	flags := FeatureFlags{ComplianceEnabled: true}

	tests := []struct {
		name string
		role CompatRole
		want AgentAccessLevel
	}{
		{"patient compliance access", CompatRolePatient, AgentAccessNone},
		{"nurse compliance access", CompatRoleNurse, AgentAccessNone},
		{"provider compliance access", CompatRoleProvider, AgentAccessRead},
		{"staff compliance access", CompatRoleStaff, AgentAccessNone},
		{"admin compliance access", CompatRoleAdmin, AgentAccessFull},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := flags.AgentAccessLevel("compliance", tt.role)
			if got != tt.want {
				t.Errorf("AgentAccessLevel(compliance, %q) = %q, want %q", tt.role, got, tt.want)
			}
		})
	}
}
