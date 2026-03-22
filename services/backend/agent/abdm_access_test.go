package agent

import "testing"

// TestABDMToolAccessByRole verifies that ABDM clinical-read tools are exposed
// to providers and admins and hidden from unsupported roles.
func TestABDMToolAccessByRole(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{ClinicalEnabled: true})

	// Provider must see all three ABDM clinical-read tools.
	providerTools := catalog.List(CompatRoleProvider, "abdm_clinical", nil)
	assertContainsTool(t, providerTools, "get_abdm_health_records")
	assertContainsTool(t, providerTools, "get_abdm_record_status")
	assertContainsTool(t, providerTools, "get_abdm_consent_state")

	// Admin must also see the tools.
	adminTools := catalog.List(CompatRoleAdmin, "abdm_clinical", nil)
	assertContainsTool(t, adminTools, "get_abdm_health_records")
	assertContainsTool(t, adminTools, "get_abdm_record_status")
	assertContainsTool(t, adminTools, "get_abdm_consent_state")

	// Patient must NOT see ABDM clinical tools.
	patientTools := catalog.List(CompatRolePatient, "abdm_clinical", nil)
	assertNotContainsTool(t, patientTools, "get_abdm_health_records")
	assertNotContainsTool(t, patientTools, "get_abdm_record_status")
	assertNotContainsTool(t, patientTools, "get_abdm_consent_state")

	// Nurse must NOT see ABDM clinical tools (read-only ABDM is provider/admin only).
	nurseTools := catalog.List(CompatRoleNurse, "abdm_clinical", nil)
	assertNotContainsTool(t, nurseTools, "get_abdm_health_records")

	// Staff must NOT see ABDM clinical tools.
	staffTools := catalog.List(CompatRoleStaff, "abdm_clinical", nil)
	assertNotContainsTool(t, staffTools, "get_abdm_health_records")
}

// TestABDMToolDefinitions verifies that ABDM clinical tools are read-only and
// correctly categorised.
func TestABDMToolDefinitions(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{ClinicalEnabled: true})

	tools := []string{
		"get_abdm_health_records",
		"get_abdm_record_status",
		"get_abdm_consent_state",
	}

	for _, name := range tools {
		t.Run(name, func(t *testing.T) {
			def, ok := catalog.Definition(name)
			if !ok {
				t.Fatalf("expected ABDM tool %q to be in catalog", name)
			}
			if !def.ReadOnly {
				t.Errorf("ABDM tool %q must be read-only", name)
			}
			if def.Category != "abdm_clinical" {
				t.Errorf("ABDM tool %q Category = %q, want abdm_clinical", name, def.Category)
			}
			if def.AgentType != "clinical" {
				t.Errorf("ABDM tool %q AgentType = %q, want clinical", name, def.AgentType)
			}
		})
	}
}

// TestABDMToolsRequireProviderOrAdmin verifies that the ABDM tools are blocked
// when the clinical feature flag is disabled.
func TestABDMToolsRequireFeatureFlag(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{ClinicalEnabled: false})

	tools := catalog.List(CompatRoleProvider, "abdm_clinical", nil)
	if len(tools) != 0 {
		t.Fatalf("expected 0 ABDM tools when ClinicalEnabled=false, got %d", len(tools))
	}
}
