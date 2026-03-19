package agent

import (
	"os"
	"strconv"
	"strings"
)

type AgentAccessLevel string

const (
	AgentAccessNone AgentAccessLevel = "none"
	AgentAccessRead AgentAccessLevel = "read"
	AgentAccessFull AgentAccessLevel = "full"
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
	return f.AgentAccessLevel(agentType, role) != AgentAccessNone
}

func (f *FeatureFlags) AgentAccessLevel(agentType string, role CompatRole) AgentAccessLevel {
	switch agentType {
	case "voice":
		if f.VoiceEnabled {
			return AgentAccessFull
		}
		return AgentAccessNone
	case "clinical":
		if !f.ClinicalEnabled {
			return AgentAccessNone
		}
		switch role {
		case CompatRolePatient:
			return AgentAccessRead
		case CompatRoleProvider, CompatRoleNurse, CompatRoleAdmin:
			return AgentAccessFull
		default:
			return AgentAccessNone
		}
	case "billing":
		if !f.BillingEnabled {
			return AgentAccessNone
		}
		switch role {
		case CompatRolePatient, CompatRoleProvider, CompatRoleNurse:
			return AgentAccessRead
		case CompatRoleStaff, CompatRoleAdmin:
			return AgentAccessFull
		default:
			return AgentAccessNone
		}
	case "compliance":
		if !f.ComplianceEnabled {
			return AgentAccessNone
		}
		switch role {
		case CompatRoleProvider:
			return AgentAccessRead
		case CompatRoleAdmin:
			return AgentAccessFull
		default:
			return AgentAccessNone
		}
	case "triage", "booking":
		return AgentAccessFull
	default:
		return AgentAccessNone
	}
}

// IsMockMode returns true if AI_PROVIDER_MODE is "mock"
func (f *FeatureFlags) IsMockMode() bool {
	return f.AIProviderMode == "mock"
}

func (f *FeatureFlags) CanUseAgentTool(agentType string, role CompatRole, readOnly bool) bool {
	access := f.AgentAccessLevel(agentType, role)
	if access == AgentAccessFull {
		return true
	}
	return access == AgentAccessRead && readOnly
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
