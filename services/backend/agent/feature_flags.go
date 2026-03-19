package agent

import (
	"os"
	"strconv"
	"strings"
)

// FeatureFlags holds all feature flag configurations
type FeatureFlags struct {
	VoiceEnabled      bool
	ClinicalEnabled   bool
	BillingEnabled    bool
	ComplianceEnabled bool
	AIProviderMode    string // "live" | "mock"
	SentryEnabled     bool
	PrometheusEnabled bool
	DebugLogging      bool
}

// LoadFeatureFlagsFromEnv loads feature flags from environment
func LoadFeatureFlagsFromEnv() FeatureFlags {
	return FeatureFlags{
		VoiceEnabled:      getBoolEnv("AGENT_VOICE_ENABLED", true),
		ClinicalEnabled:   getBoolEnv("AGENT_CLINICAL_ENABLED", false),
		BillingEnabled:    getBoolEnv("AGENT_BILLING_ENABLED", false),
		ComplianceEnabled: getBoolEnv("AGENT_COMPLIANCE_ENABLED", false),
		AIProviderMode:    getStringEnv("AI_PROVIDER_MODE", "live"),
		SentryEnabled:     getBoolEnv("AGENT_SENTRY_ENABLED", false),
		PrometheusEnabled: getBoolEnv("AGENT_PROMETHEUS_ENABLED", true),
		DebugLogging:      getBoolEnv("AGENT_DEBUG_LOGGING", false),
	}
}

// IsAgentEnabled checks if a specific agent type is enabled for a role
func (f *FeatureFlags) IsAgentEnabled(agentType string, role CompatRole) bool {
	switch agentType {
	case "voice":
		return f.VoiceEnabled
	case "clinical":
		if !f.ClinicalEnabled {
			return false
		}
		return role == CompatRoleProvider || role == CompatRoleNurse || role == CompatRoleAdmin
	case "billing":
		if !f.BillingEnabled {
			return false
		}
		return role == CompatRoleStaff || role == CompatRoleProvider || role == CompatRoleAdmin
	case "compliance":
		return f.ComplianceEnabled && role == CompatRoleAdmin
	default:
		return false
	}
}

// IsMockMode returns true if AI_PROVIDER_MODE is "mock"
func (f *FeatureFlags) IsMockMode() bool {
	return f.AIProviderMode == "mock"
}

func getBoolEnv(key string, defaultVal bool) bool {
	if v := os.Getenv(key); v != "" {
		if b, err := strconv.ParseBool(v); err == nil {
			return b
		}
	}
	return defaultVal
}

func getStringEnv(key, defaultVal string) string {
	if v := os.Getenv(key); v != "" {
		return strings.TrimSpace(v)
	}
	return defaultVal
}
