package agent

import (
	"sort"
)

type ToolDefinition struct {
	Name           string
	Description    string
	RequiredRole   CompatRole
	AllowedRoles   []CompatRole
	AgentType      string
	ReadOnly       bool
	Category       string
	RiskLevel      string
	SafetyTags     []string
	TimeoutSeconds int
}

func (t ToolDefinition) ToInfo() ToolInfo {
	info := ToolInfo{
		Name:        t.Name,
		Description: t.Description,
		ReadOnly:    t.ReadOnly,
	}
	if t.RequiredRole != "" {
		info.RequiredRole = string(t.RequiredRole)
	}
	return info
}

type ToolCatalog struct {
	tools []ToolDefinition
	flags FeatureFlags
}

func NewToolCatalog(flags ...FeatureFlags) *ToolCatalog {
	catalogFlags := LoadFeatureFlagsFromEnv()
	if len(flags) > 0 {
		catalogFlags = flags[0]
	}
	return &ToolCatalog{
		tools: defaultTools(),
		flags: catalogFlags,
	}
}

func (c *ToolCatalog) List(role CompatRole, category string, readOnly *bool) []ToolInfo {
	var filtered []ToolInfo
	for _, tool := range c.tools {
		if !c.canAccessTool(tool, role) {
			continue
		}
		if category != "" && tool.Category != category {
			continue
		}
		if readOnly != nil && tool.ReadOnly != *readOnly {
			continue
		}
		filtered = append(filtered, tool.ToInfo())
	}
	sort.Slice(filtered, func(i, j int) bool { return filtered[i].Name < filtered[j].Name })
	return filtered
}

func (c *ToolCatalog) Definition(name string) (ToolDefinition, bool) {
	for _, tool := range c.tools {
		if tool.Name == name {
			return tool, true
		}
	}
	return ToolDefinition{}, false
}

func (c *ToolCatalog) Categories() []string {
	set := map[string]struct{}{}
	for _, tool := range c.tools {
		set[tool.Category] = struct{}{}
	}

	categories := make([]string, 0, len(set))
	for category := range set {
		categories = append(categories, category)
	}
	sort.Strings(categories)
	return categories
}

func (c *ToolCatalog) canAccessTool(tool ToolDefinition, role CompatRole) bool {
	if len(tool.AllowedRoles) > 0 && !hasRole(role, tool.AllowedRoles) {
		return false
	}
	if tool.AgentType != "" && !c.flags.CanUseAgentTool(tool.AgentType, role, tool.ReadOnly) {
		return false
	}
	if len(tool.AllowedRoles) == 0 && tool.AgentType == "" && roleRank(role) < roleRank(tool.RequiredRole) {
		return false
	}
	return true
}

func (c *ToolCatalog) Stats() map[string]any {
	readOnlyCount := 0
	for _, tool := range c.tools {
		if tool.ReadOnly {
			readOnlyCount++
		}
	}

	return map[string]any{
		"total_tools":     len(c.tools),
		"categories":      c.Categories(),
		"read_only_tools": readOnlyCount,
		"mutating_tools":  len(c.tools) - readOnlyCount,
	}
}

func roleRank(role CompatRole) int {
	switch role {
	case CompatRoleAdmin:
		return 4
	case CompatRoleProvider:
		return 3
	case CompatRoleNurse:
		return 2
	case CompatRoleStaff:
		return 1
	default:
		return 0
	}
}

func hasRole(role CompatRole, allowed []CompatRole) bool {
	for _, candidate := range allowed {
		if role == candidate {
			return true
		}
	}
	return false
}

func defaultTools() []ToolDefinition {
	return []ToolDefinition{
		{Name: "assess_symptoms", Description: "Assess symptom urgency without diagnosis. Returns urgency level, routing recommendation, and red flags.", RequiredRole: CompatRolePatient, ReadOnly: true, Category: "triage", RiskLevel: "medium", SafetyTags: []string{"read_only", "medical_triage"}, TimeoutSeconds: 30},
		{Name: "get_department_hours", Description: "Get department availability hours", RequiredRole: CompatRolePatient, ReadOnly: true, Category: "triage", RiskLevel: "low", SafetyTags: []string{"read_only"}, TimeoutSeconds: 30},
		{Name: "recommend_specialty", Description: "Recommend medical specialty based on symptoms", RequiredRole: CompatRolePatient, ReadOnly: true, Category: "triage", RiskLevel: "medium", SafetyTags: []string{"read_only", "medical_triage"}, TimeoutSeconds: 30},
		{Name: "search_slots", Description: "Search available appointment slots by department and date", RequiredRole: CompatRolePatient, ReadOnly: true, Category: "booking", RiskLevel: "low", SafetyTags: []string{"read_only", "booking"}, TimeoutSeconds: 30},
		{Name: "create_booking", Description: "Create appointment booking (requires confirmation)", RequiredRole: CompatRolePatient, ReadOnly: false, Category: "booking", RiskLevel: "high", SafetyTags: []string{"mutation", "booking"}, TimeoutSeconds: 30},
		{Name: "cancel_booking", Description: "Cancel existing appointment", RequiredRole: CompatRolePatient, ReadOnly: false, Category: "booking", RiskLevel: "high", SafetyTags: []string{"mutation", "booking"}, TimeoutSeconds: 30},
		{Name: "get_patient_bookings", Description: "Get list of patient's appointments", RequiredRole: CompatRolePatient, ReadOnly: true, Category: "booking", RiskLevel: "low", SafetyTags: []string{"read_only", "booking"}, TimeoutSeconds: 30},
		{Name: "check_slot_availability", Description: "Check whether a booking slot is available by date/time metadata", RequiredRole: CompatRolePatient, ReadOnly: true, Category: "booking", RiskLevel: "low", SafetyTags: []string{"read_only", "booking"}, TimeoutSeconds: 30},
		{Name: "get_patient_count", Description: "Get total patient count for the current tenant", RequiredRole: CompatRoleStaff, ReadOnly: true, Category: "patients", RiskLevel: "low", SafetyTags: []string{"read_only", "tenant_scoped"}, TimeoutSeconds: 30},
		{Name: "view_clinical_summary", Description: "View a clinical summary for an allowed patient scope", AgentType: "clinical", ReadOnly: true, Category: "clinical", RiskLevel: "medium", SafetyTags: []string{"read_only", "clinical"}, TimeoutSeconds: 30},
		{Name: "summarize_lab_results", Description: "Summarize recent lab results for an allowed patient scope", AgentType: "clinical", ReadOnly: true, Category: "clinical", RiskLevel: "medium", SafetyTags: []string{"read_only", "clinical"}, TimeoutSeconds: 30},
		{Name: "record_care_note", Description: "Record a non-prescribing clinical care note", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleNurse, CompatRoleProvider, CompatRoleAdmin}, ReadOnly: false, Category: "clinical", RiskLevel: "high", SafetyTags: []string{"mutation", "clinical"}, TimeoutSeconds: 30},
		{Name: "record_vitals", Description: "Record or update patient vitals for an allowed patient scope", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleNurse, CompatRoleProvider, CompatRoleAdmin}, ReadOnly: false, Category: "clinical", RiskLevel: "high", SafetyTags: []string{"mutation", "clinical", "vitals"}, TimeoutSeconds: 30},
		{Name: "update_care_plan", Description: "Create or update a non-prescribing patient care plan", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleNurse, CompatRoleProvider, CompatRoleAdmin}, ReadOnly: false, Category: "clinical", RiskLevel: "high", SafetyTags: []string{"mutation", "clinical", "care_plan"}, TimeoutSeconds: 30},
		{Name: "review_care_plan", Description: "Review and finalize a care plan update before completion", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleProvider, CompatRoleAdmin}, ReadOnly: false, Category: "clinical", RiskLevel: "high", SafetyTags: []string{"mutation", "clinical", "care_plan_review"}, TimeoutSeconds: 30},
		{Name: "lookup_icd11_code", Description: "Lookup likely ICD-11 codes from symptom or condition text", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleProvider, CompatRoleAdmin}, ReadOnly: true, Category: "clinical_coding", RiskLevel: "medium", SafetyTags: []string{"read_only", "clinical_reference"}, TimeoutSeconds: 30},
		{Name: "check_drug_interactions", Description: "Check known drug interactions between medicines", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleProvider, CompatRoleAdmin}, ReadOnly: true, Category: "medication_safety", RiskLevel: "medium", SafetyTags: []string{"read_only", "medication"}, TimeoutSeconds: 30},
		{Name: "calculate_gst", Description: "Calculate GST split (CGST/SGST or IGST) for a taxable amount", AllowedRoles: []CompatRole{CompatRoleStaff, CompatRoleAdmin}, ReadOnly: true, Category: "billing", RiskLevel: "low", SafetyTags: []string{"read_only", "billing"}, TimeoutSeconds: 30},
		{Name: "get_invoice_status", Description: "Get invoice, payment, and balance status for an allowed billing scope", AgentType: "billing", ReadOnly: true, Category: "billing", RiskLevel: "low", SafetyTags: []string{"read_only", "billing"}, TimeoutSeconds: 30},
		{Name: "get_payment_history", Description: "Get payment history for a patient or invoice", AgentType: "billing", ReadOnly: true, Category: "billing", RiskLevel: "low", SafetyTags: []string{"read_only", "billing"}, TimeoutSeconds: 30},
		{Name: "verify_insurance", Description: "Verify insurance coverage and eligibility for a patient", AgentType: "billing", ReadOnly: true, Category: "billing", RiskLevel: "medium", SafetyTags: []string{"read_only", "billing", "insurance"}, TimeoutSeconds: 30},
		{Name: "create_invoice_draft", Description: "Create a draft invoice for billing operations", AgentType: "billing", AllowedRoles: []CompatRole{CompatRoleStaff, CompatRoleAdmin}, ReadOnly: false, Category: "billing", RiskLevel: "high", SafetyTags: []string{"mutation", "billing"}, TimeoutSeconds: 30},
		{Name: "process_payment", Description: "Process a payment for an invoice", AgentType: "billing", AllowedRoles: []CompatRole{CompatRoleStaff, CompatRoleAdmin}, ReadOnly: false, Category: "billing", RiskLevel: "high", SafetyTags: []string{"mutation", "billing", "payment"}, TimeoutSeconds: 30},
		{Name: "get_compliance_report", Description: "View compliance findings and consent posture for an allowed tenant scope", AgentType: "compliance", ReadOnly: true, Category: "compliance", RiskLevel: "medium", SafetyTags: []string{"read_only", "compliance"}, TimeoutSeconds: 30},
		{Name: "get_consent_audit_log", Description: "Retrieve consent collection history for a patient", AgentType: "compliance", ReadOnly: true, Category: "compliance", RiskLevel: "medium", SafetyTags: []string{"read_only", "compliance", "consent"}, TimeoutSeconds: 30},
		{Name: "verify_dpdp_compliance", Description: "Check DPDP Act 2023 compliance status for tenant or patient", AgentType: "compliance", ReadOnly: true, Category: "compliance", RiskLevel: "medium", SafetyTags: []string{"read_only", "compliance", "dpdp"}, TimeoutSeconds: 30},
		{Name: "check_abdm_status", Description: "Verify ABDM integration compliance and Health ID linkage", AgentType: "compliance", ReadOnly: true, Category: "compliance", RiskLevel: "medium", SafetyTags: []string{"read_only", "compliance", "abdm"}, TimeoutSeconds: 30},
		{Name: "generate_compliance_report", Description: "Generate comprehensive compliance audit report", AgentType: "compliance", AllowedRoles: []CompatRole{CompatRoleAdmin}, ReadOnly: false, Category: "compliance", RiskLevel: "high", SafetyTags: []string{"mutation", "compliance", "report"}, TimeoutSeconds: 30},
		{Name: "run_compliance_audit", Description: "Run a compliance audit and generate remediation items", AgentType: "compliance", AllowedRoles: []CompatRole{CompatRoleAdmin}, ReadOnly: false, Category: "compliance", RiskLevel: "high", SafetyTags: []string{"mutation", "compliance"}, TimeoutSeconds: 30},

		// ABDM clinical-read tools — provider and admin only, read-only.
		// These tools surface ABDM-backed health records when the patient is linked
		// and consent is active. They do not perform writes or trigger exchanges.
		{Name: "get_abdm_health_records", Description: "Retrieve ABDM-backed health records for a linked patient with active consent. Returns structured FHIR records or a pending summary if records are still syncing.", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleProvider, CompatRoleAdmin}, ReadOnly: true, Category: "abdm_clinical", RiskLevel: "medium", SafetyTags: []string{"read_only", "clinical", "abdm"}, TimeoutSeconds: 60},
		{Name: "get_abdm_record_status", Description: "Get the current ABDM record retrieval status for a patient, including sync progress and expected completion context.", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleProvider, CompatRoleAdmin}, ReadOnly: true, Category: "abdm_clinical", RiskLevel: "low", SafetyTags: []string{"read_only", "clinical", "abdm"}, TimeoutSeconds: 30},
		{Name: "get_abdm_consent_state", Description: "Get the ABDM consent state for a patient, including grant status, scope, and expiry context relevant to clinical record access.", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleProvider, CompatRoleAdmin}, ReadOnly: true, Category: "abdm_clinical", RiskLevel: "low", SafetyTags: []string{"read_only", "clinical", "abdm", "consent"}, TimeoutSeconds: 30},
	}
}
