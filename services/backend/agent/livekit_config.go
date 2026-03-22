package agent

import (
	"fmt"
	"os"
	"strings"
)

// LiveKitConfig holds LiveKit connection settings loaded from environment.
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

// LoadLiveKitConfigFromEnv loads LiveKit config from environment variables.
//
// Environment variables:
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
	url := strings.TrimSpace(os.Getenv("LIVEKIT_URL"))
	apiKey := strings.TrimSpace(os.Getenv("LIVEKIT_API_KEY"))
	apiSecret := strings.TrimSpace(os.Getenv("LIVEKIT_API_SECRET"))

	// All empty is acceptable - LiveKit is optional for non-voice deployments
	if url == "" && apiKey == "" && apiSecret == "" {
		return nil, nil
	}

	// Partial configuration is an error - fail deterministically
	if url == "" {
		return nil, fmt.Errorf("LIVEKIT_URL is required when LiveKit is configured (LIVEKIT_API_KEY is set)")
	}
	if apiKey == "" {
		return nil, fmt.Errorf("LIVEKIT_API_KEY is required when LiveKit is configured (LIVEKIT_URL=%s)", url)
	}
	if apiSecret == "" {
		return nil, fmt.Errorf("LIVEKIT_API_SECRET is required when LiveKit is configured (LIVEKIT_URL=%s)", url)
	}

	return &LiveKitConfig{
		URL:       url,
		APIKey:    apiKey,
		APISecret: apiSecret,
	}, nil
}
