package agent

import (
	"fmt"
	"os"
	"strings"
)

// LiveKitConfig holds LiveKit connection settings loaded from environment.
type LiveKitConfig struct {
	// URL is the LiveKit server URL (e.g., wss://project.livekit.cloud)
	URL string
	// APIKey is the LiveKit API key
	APIKey string
	// APISecret is the LiveKit API secret
	APISecret string
}

// LoadLiveKitConfigFromEnv loads LiveKit config from environment variables.
// Returns nil config and no error if no LiveKit env vars are set (optional component).
func LoadLiveKitConfigFromEnv() (*LiveKitConfig, error) {
	url := strings.TrimSpace(os.Getenv("LIVEKIT_URL"))
	apiKey := strings.TrimSpace(os.Getenv("LIVEKIT_API_KEY"))
	apiSecret := strings.TrimSpace(os.Getenv("LIVEKIT_API_SECRET"))

	if url == "" && apiKey == "" && apiSecret == "" {
		return nil, nil
	}

	if url == "" {
		return nil, fmt.Errorf("LIVEKIT_URL is required when LIVEKIT_API_KEY is set")
	}
	if apiKey == "" {
		return nil, fmt.Errorf("LIVEKIT_API_KEY is required when LIVEKIT_URL is set")
	}
	if apiSecret == "" {
		return nil, fmt.Errorf("LIVEKIT_API_SECRET is required when LIVEKIT_URL is set")
	}

	return &LiveKitConfig{
		URL:       url,
		APIKey:    apiKey,
		APISecret: apiSecret,
	}, nil
}
