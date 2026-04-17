package agent

import (
	"testing"
)

// TestBillingToolAccessMatrix validates each role sees the correct billing tools
func TestBillingToolAccessMatrix(t *testing.T) {
	flags := FeatureFlags{BillingEnabled: true}
	catalog := NewToolCatalog(flags)

	tests := []struct {
		name           string
		role           CompatRole
		wantTools      []string
		forbiddenTools []string
	}{
		{
			name:           "patient read-only access",
			role:           CompatRolePatient,
			wantTools:      []string{"get_invoice_status", "get_payment_history", "verify_insurance"},
			forbiddenTools: []string{"create_invoice_draft", "process_payment"},
		},
		{
			name:           "nurse read-only access",
			role:           CompatRoleNurse,
			wantTools:      []string{"get_invoice_status", "get_payment_history", "verify_insurance"},
			forbiddenTools: []string{"create_invoice_draft", "process_payment"},
		},
		{
			name:           "provider read-only access",
			role:           CompatRoleProvider,
			wantTools:      []string{"get_invoice_status", "get_payment_history", "verify_insurance"},
			forbiddenTools: []string{"create_invoice_draft", "process_payment"},
		},
		{
			name:           "staff full access",
			role:           CompatRoleStaff,
			wantTools:      []string{"get_invoice_status", "get_payment_history", "verify_insurance", "create_invoice_draft", "process_payment"},
			forbiddenTools: []string{},
		},
		{
			name:           "admin full access",
			role:           CompatRoleAdmin,
			wantTools:      []string{"get_invoice_status", "get_payment_history", "verify_insurance", "create_invoice_draft", "process_payment"},
			forbiddenTools: []string{},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tools := catalog.List(tt.role, "billing", nil)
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

// TestCanUseBillingAgentToolReadVsMutate validates read vs mutate permissions
func TestCanUseBillingAgentToolReadVsMutate(t *testing.T) {
	flags := FeatureFlags{BillingEnabled: true}

	tests := []struct {
		name     string
		role     CompatRole
		readOnly bool
		want     bool
	}{
		// Read-only tools: Patient, Nurse, Provider, Staff, Admin can all use
		{"patient can use read-only", CompatRolePatient, true, true},
		{"nurse can use read-only", CompatRoleNurse, true, true},
		{"provider can use read-only", CompatRoleProvider, true, true},
		{"staff can use read-only", CompatRoleStaff, true, true},
		{"admin can use read-only", CompatRoleAdmin, true, true},

		// Mutating tools: Only Staff and Admin can use
		{"patient cannot use mutate", CompatRolePatient, false, false},
		{"nurse cannot use mutate", CompatRoleNurse, false, false},
		{"provider cannot use mutate", CompatRoleProvider, false, false},
		{"staff can use mutate", CompatRoleStaff, false, true},
		{"admin can use mutate", CompatRoleAdmin, false, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := flags.CanUseAgentTool("billing", tt.role, tt.readOnly)
			if got != tt.want {
				t.Errorf("CanUseAgentTool(billing, %q, readOnly=%v) = %v, want %v", tt.role, tt.readOnly, got, tt.want)
			}
		})
	}
}

// TestCanQueryBillingAgentByRole validates query access for billing agent
func TestCanQueryBillingAgentByRole(t *testing.T) {
	flags := FeatureFlags{BillingEnabled: true}

	tests := []struct {
		name string
		role CompatRole
		want bool
	}{
		{"patient can query billing", CompatRolePatient, true},
		{"nurse can query billing", CompatRoleNurse, true},
		{"provider can query billing", CompatRoleProvider, true},
		{"staff can query billing", CompatRoleStaff, true},
		{"admin can query billing", CompatRoleAdmin, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := flags.IsAgentEnabled("billing", tt.role)
			if got != tt.want {
				t.Errorf("IsAgentEnabled(billing, %q) = %v, want %v", tt.role, got, tt.want)
			}
		})
	}
}

// TestBillingFeatureFlagGating validates billing is gated by feature flag
func TestBillingFeatureFlagGating(t *testing.T) {
	// When billing is disabled
	disabledFlags := FeatureFlags{BillingEnabled: false}
	for _, role := range []CompatRole{CompatRolePatient, CompatRoleNurse, CompatRoleProvider, CompatRoleStaff, CompatRoleAdmin} {
		if disabledFlags.IsAgentEnabled("billing", role) {
			t.Errorf("billing should be disabled for role %q when BillingEnabled=false", role)
		}
	}

	// When billing is enabled
	enabledFlags := FeatureFlags{BillingEnabled: true}
	for _, role := range []CompatRole{CompatRolePatient, CompatRoleNurse, CompatRoleProvider, CompatRoleStaff, CompatRoleAdmin} {
		if !enabledFlags.IsAgentEnabled("billing", role) {
			t.Errorf("billing should be enabled for role %q when BillingEnabled=true", role)
		}
	}
}

// TestBillingAccessLevels validates correct access levels per role
func TestBillingAccessLevels(t *testing.T) {
	flags := FeatureFlags{BillingEnabled: true}

	tests := []struct {
		name string
		role CompatRole
		want AgentAccessLevel
	}{
		{"patient billing access", CompatRolePatient, AgentAccessRead},
		{"nurse billing access", CompatRoleNurse, AgentAccessRead},
		{"provider billing access", CompatRoleProvider, AgentAccessRead},
		{"staff billing access", CompatRoleStaff, AgentAccessFull},
		{"admin billing access", CompatRoleAdmin, AgentAccessFull},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := flags.AgentAccessLevel("billing", tt.role)
			if got != tt.want {
				t.Errorf("AgentAccessLevel(billing, %q) = %q, want %q", tt.role, got, tt.want)
			}
		})
	}
}
