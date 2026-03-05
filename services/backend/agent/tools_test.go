package agent

import "testing"

func TestToolCatalogFiltersByRole(t *testing.T) {
	catalog := NewToolCatalog()

	patientTools := catalog.List(CompatRolePatient, "", nil)
	for _, tool := range patientTools {
		if tool.RequiredRole == string(CompatRoleStaff) || tool.RequiredRole == string(CompatRoleProvider) || tool.RequiredRole == string(CompatRoleAdmin) {
			t.Fatalf("patient should not see elevated tool %q", tool.Name)
		}
	}

	providerTools := catalog.List(CompatRoleProvider, "", nil)
	foundPatientCount := false
	for _, tool := range providerTools {
		if tool.Name == "get_patient_count" {
			foundPatientCount = true
		}
	}
	if !foundPatientCount {
		t.Fatal("provider should see get_patient_count")
	}
}

func TestToolCatalogFiltersByCategoryAndReadOnly(t *testing.T) {
	catalog := NewToolCatalog()
	readOnly := true
	tools := catalog.List(CompatRoleAdmin, "billing", &readOnly)

	if len(tools) != 1 {
		t.Fatalf("len(tools) = %d, want 1", len(tools))
	}
	if tools[0].Name != "calculate_gst" {
		t.Fatalf("tools[0].Name = %q, want calculate_gst", tools[0].Name)
	}
}

func TestToolCatalogCategoriesSorted(t *testing.T) {
	catalog := NewToolCatalog()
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
