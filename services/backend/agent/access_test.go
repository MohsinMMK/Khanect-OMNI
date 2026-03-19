package agent

import "testing"

func TestClinicalToolAccessMatrix(t *testing.T) {
	catalog := NewToolCatalog(FeatureFlags{ClinicalEnabled: true})

	patientTools := catalog.List(CompatRolePatient, "", nil)
	assertContainsTool(t, patientTools, "view_clinical_summary")
	assertContainsTool(t, patientTools, "summarize_lab_results")
	assertNotContainsTool(t, patientTools, "record_care_note")
	assertNotContainsTool(t, patientTools, "record_vitals")
	assertNotContainsTool(t, patientTools, "update_care_plan")
	assertNotContainsTool(t, patientTools, "review_care_plan")
	assertNotContainsTool(t, patientTools, "lookup_icd11_code")
	assertNotContainsTool(t, patientTools, "check_drug_interactions")

	nurseTools := catalog.List(CompatRoleNurse, "", nil)
	assertContainsTool(t, nurseTools, "record_care_note")
	assertContainsTool(t, nurseTools, "record_vitals")
	assertContainsTool(t, nurseTools, "update_care_plan")
	assertNotContainsTool(t, nurseTools, "review_care_plan")
	assertNotContainsTool(t, nurseTools, "lookup_icd11_code")
	assertNotContainsTool(t, nurseTools, "check_drug_interactions")

	providerTools := catalog.List(CompatRoleProvider, "", nil)
	assertContainsTool(t, providerTools, "record_care_note")
	assertContainsTool(t, providerTools, "record_vitals")
	assertContainsTool(t, providerTools, "update_care_plan")
	assertContainsTool(t, providerTools, "review_care_plan")
	assertContainsTool(t, providerTools, "lookup_icd11_code")
	assertContainsTool(t, providerTools, "check_drug_interactions")

	adminTools := catalog.List(CompatRoleAdmin, "", nil)
	assertContainsTool(t, adminTools, "review_care_plan")
	assertContainsTool(t, adminTools, "lookup_icd11_code")
	assertContainsTool(t, adminTools, "check_drug_interactions")

	staffTools := catalog.List(CompatRoleStaff, "", nil)
	assertNotContainsTool(t, staffTools, "view_clinical_summary")
	assertNotContainsTool(t, staffTools, "record_care_note")
	assertNotContainsTool(t, staffTools, "record_vitals")
	assertNotContainsTool(t, staffTools, "update_care_plan")
}

func TestCanUseClinicalAgentToolReadVsMutate(t *testing.T) {
	flags := FeatureFlags{ClinicalEnabled: true}

	if !flags.CanUseAgentTool("clinical", CompatRolePatient, true) {
		t.Fatal("expected patient to use read-only clinical tools")
	}
	if flags.CanUseAgentTool("clinical", CompatRolePatient, false) {
		t.Fatal("expected patient to be blocked from mutating clinical tools")
	}
	if !flags.CanUseAgentTool("clinical", CompatRoleNurse, false) {
		t.Fatal("expected nurse to use mutating clinical tools")
	}
	if flags.CanUseAgentTool("clinical", CompatRoleStaff, true) {
		t.Fatal("expected staff to be blocked from clinical tools")
	}
}

func TestCanQueryClinicalAgentByRole(t *testing.T) {
	flags := FeatureFlags{ClinicalEnabled: true}

	if !canQueryAgent("clinical_copilot", CompatRolePatient, flags) {
		t.Fatal("expected patient to access clinical_copilot")
	}
	if !canQueryAgent("clinical_copilot", CompatRoleProvider, flags) {
		t.Fatal("expected provider to access clinical_copilot")
	}
	if !canQueryAgent("clinical_copilot", CompatRoleNurse, flags) {
		t.Fatal("expected nurse to access clinical_copilot")
	}
	if !canQueryAgent("clinical_copilot", CompatRoleAdmin, flags) {
		t.Fatal("expected admin to access clinical_copilot")
	}
	if canQueryAgent("clinical_copilot", CompatRoleStaff, flags) {
		t.Fatal("expected staff to be blocked from clinical_copilot")
	}

	flags.ClinicalEnabled = false
	if canQueryAgent("clinical_copilot", CompatRoleProvider, flags) {
		t.Fatal("expected provider to be blocked when clinical flag is disabled")
	}
}
