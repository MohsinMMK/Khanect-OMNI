package agent

import "testing"

func TestToolCatalogFiltersByRole(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{
		ClinicalEnabled:   true,
		BillingEnabled:    true,
		ComplianceEnabled: true,
	})

	patientTools := catalog.List(CompatRolePatient, "", nil)
	forbidden := map[string]struct{}{
		"create_invoice_draft":   {},
		"run_compliance_audit":   {},
		"get_patient_count":      {},
		"calculate_gst":          {},
	}
	for _, tool := range patientTools {
		if _, blocked := forbidden[tool.Name]; blocked {
			t.Fatalf("patient should not see elevated tool %q", tool.Name)
		}
	}

	assertContainsTool(t, patientTools, "view_clinical_summary")
	assertContainsTool(t, patientTools, "get_invoice_status")

	providerTools := catalog.List(CompatRoleProvider, "", nil)
	assertContainsTool(t, providerTools, "get_patient_count")
	assertContainsTool(t, providerTools, "get_compliance_report")
	assertContainsTool(t, providerTools, "check_drug_interactions")
	assertNotContainsTool(t, providerTools, "run_compliance_audit")
}

func TestToolCatalogFiltersByCategoryAndReadOnly(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{
		BillingEnabled: true,
	})
	readOnly := true
	tools := catalog.List(CompatRoleAdmin, "billing", &readOnly)

	// calculate_gst + get_invoice_status + get_payment_history + verify_insurance = 4
	if len(tools) != 4 {
		t.Fatalf("len(tools) = %d, want 4", len(tools))
	}
	assertContainsTool(t, tools, "calculate_gst")
	assertContainsTool(t, tools, "get_invoice_status")
	assertContainsTool(t, tools, "get_payment_history")
	assertContainsTool(t, tools, "verify_insurance")
}

func TestToolCatalogCategoriesSorted(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{
		ClinicalEnabled:   true,
		BillingEnabled:    true,
		ComplianceEnabled: true,
	})
	categories := catalog.Categories()

	if len(categories) == 0 {
		t.Fatal("expected categories")
	}
	for i := 1; i < len(categories); i++ {
		if categories[i-1] > categories[i] {
			t.Fatal("expected categories to be sorted")
		}
	}
}

func TestComplianceToolsInCatalog(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{ComplianceEnabled: true})

	// All compliance tools should be defined
	complianceTools := []string{
		"get_compliance_report",
		"get_consent_audit_log",
		"verify_dpdp_compliance",
		"check_abdm_status",
		"generate_compliance_report",
		"run_compliance_audit",
	}

	for _, toolName := range complianceTools {
		def, ok := catalog.Definition(toolName)
		if !ok {
			t.Errorf("expected tool %q to be in catalog", toolName)
			continue
		}
		if def.AgentType != "compliance" {
			t.Errorf("tool %q should have AgentType='compliance', got %q", toolName, def.AgentType)
		}
		if def.Category != "compliance" {
			t.Errorf("tool %q should have Category='compliance', got %q", toolName, def.Category)
		}
	}
}

func TestComplianceToolsCategoryFiltering(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{ComplianceEnabled: true})
	complianceTools := catalog.List(CompatRoleAdmin, "compliance", nil)

	// Admin should see all 6 compliance tools
	if len(complianceTools) != 6 {
		t.Fatalf("expected 6 compliance tools for admin, got %d", len(complianceTools))
	}

	// Provider should see only 4 read-only tools
	providerComplianceTools := catalog.List(CompatRoleProvider, "compliance", nil)
	if len(providerComplianceTools) != 4 {
		t.Fatalf("expected 4 compliance tools for provider, got %d", len(providerComplianceTools))
	}

	// Patient should see 0 compliance tools
	patientComplianceTools := catalog.List(CompatRolePatient, "compliance", nil)
	if len(patientComplianceTools) != 0 {
		t.Fatalf("expected 0 compliance tools for patient, got %d", len(patientComplianceTools))
	}
}

func TestComplianceToolDefinitions(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{ComplianceEnabled: true})

	tests := []struct {
		name     string
		toolName string
		readOnly bool
		riskLevel string
	}{
		{"get_compliance_report", "get_compliance_report", true, "medium"},
		{"get_consent_audit_log", "get_consent_audit_log", true, "medium"},
		{"verify_dpdp_compliance", "verify_dpdp_compliance", true, "medium"},
		{"check_abdm_status", "check_abdm_status", true, "medium"},
		{"generate_compliance_report", "generate_compliance_report", false, "high"},
		{"run_compliance_audit", "run_compliance_audit", false, "high"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			def, ok := catalog.Definition(tt.toolName)
			if !ok {
				t.Fatalf("tool %q not found in catalog", tt.toolName)
			}
			if def.ReadOnly != tt.readOnly {
				t.Errorf("tool %q ReadOnly = %v, want %v", tt.toolName, def.ReadOnly, tt.readOnly)
			}
			if def.RiskLevel != tt.riskLevel {
				t.Errorf("tool %q RiskLevel = %q, want %q", tt.toolName, def.RiskLevel, tt.riskLevel)
			}
		})
	}
}

func assertContainsTool(t *testing.T, tools []ToolInfo, name string) {
	t.Helper()
	for _, tool := range tools {
		if tool.Name == name {
			return
		}
	}
	t.Fatalf("expected tool %q to be present", name)
}

func assertNotContainsTool(t *testing.T, tools []ToolInfo, name string) {
	t.Helper()
	for _, tool := range tools {
		if tool.Name == name {
			t.Fatalf("expected tool %q to be absent", name)
		}
	}
}
