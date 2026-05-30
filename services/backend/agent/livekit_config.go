package agent

import (
	"fmt"
	"os"
	"strings"
)

// secrets holds LiveKit credentials injected by Encore.
// Set via: encore secret set LiveKitURL / LiveKitAPIKey / LiveKitAPISecret.
var secrets struct {
	LiveKitURL       string
	LiveKitAPIKey    string
	LiveKitAPISecret string
}

// LiveKitConfig holds LiveKit connection settings loaded from Encore secrets or environment.
// Supports both LiveKit Cloud (wss://project.livekit.cloud) and self-hosted
// deployments (wss://livekit.example.com:7880).
type LiveKitConfig struct {
	// URL is the LiveKit server URL (e.g., wss://project.livekit.cloud)
	// For self-hosted deployments, include the port if non-standard (e.g., wss://host:7880)
	URL string
	// APIKey is the LiveKit API key
	APIKey string
	// APISecret is the LiveKit API secret
	APISecret string
}

// LoadLiveKitConfigFromEnv loads LiveKit config from Encore secrets, with env vars as local overrides.
//
// Encore secrets:
//   - LiveKitURL: WebSocket URL to LiveKit server (e.g., wss://project.livekit.cloud)
//   - LiveKitAPIKey: API key for authentication
//   - LiveKitAPISecret: API secret for authentication
//
// Environment variable overrides:
//   - LIVEKIT_URL: WebSocket URL to LiveKit server (e.g., wss://project.livekit.cloud)
//   - LIVEKIT_API_KEY: API key for authentication
//   - LIVEKIT_API_SECRET: API secret for authentication
//
// Returns:
//   - (*LiveKitConfig, nil) if all required env vars are set
//   - (nil, nil) if no LiveKit env vars are set (optional component for non-voice deployments)
//   - (nil, error) if partial configuration is provided (deterministic failure)
//
// Partial configuration is rejected to prevent ambiguous operational states where
// voice services appear available but cannot authenticate or connect.
func LoadLiveKitConfigFromEnv() (*LiveKitConfig, error) {
	url := firstNonEmpty(os.Getenv("LIVEKIT_URL"), secrets.LiveKitURL)
	apiKey := firstNonEmpty(os.Getenv("LIVEKIT_API_KEY"), secrets.LiveKitAPIKey)
	apiSecret := firstNonEmpty(os.Getenv("LIVEKIT_API_SECRET"), secrets.LiveKitAPISecret)

	// All empty is acceptable - LiveKit is optional for non-voice deployments
	if url == "" && apiKey == "" && apiSecret == "" {
		return nil, nil
	}

	// Partial configuration is an error - fail deterministically
	configured := configuredLiveKitFields(url, apiKey, apiSecret)
	if url == "" {
		return nil, fmt.Errorf("LIVEKIT_URL is required when LiveKit is configured (%s); set LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET together or leave all unset", configured)
	}
	if apiKey == "" {
		return nil, fmt.Errorf("LIVEKIT_API_KEY is required when LiveKit is configured (%s); set LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET together or leave all unset", configured)
	}
	if apiSecret == "" {
		return nil, fmt.Errorf("LIVEKIT_API_SECRET is required when LiveKit is configured (%s); set LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET together or leave all unset", configured)
	}

	return &LiveKitConfig{
		URL:       url,
		APIKey:    apiKey,
		APISecret: apiSecret,
	}, nil
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if trimmed := strings.TrimSpace(value); trimmed != "" {
			return trimmed
		}
	}
	return ""
}

func configuredLiveKitFields(url, apiKey, apiSecret string) string {
	fields := make([]string, 0, 3)
	if url != "" {
		fields = append(fields, "LIVEKIT_URL")
	}
	if apiKey != "" {
		fields = append(fields, "LIVEKIT_API_KEY")
	}
	if apiSecret != "" {
		fields = append(fields, "LIVEKIT_API_SECRET")
	}
	if len(fields) == 0 {
		return "no LiveKit fields set"
	}
	return strings.Join(fields, ", ")
}
