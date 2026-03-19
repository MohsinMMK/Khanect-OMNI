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

	if len(tools) != 2 {
		t.Fatalf("len(tools) = %d, want 2", len(tools))
	}
	assertContainsTool(t, tools, "calculate_gst")
	assertContainsTool(t, tools, "get_invoice_status")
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
