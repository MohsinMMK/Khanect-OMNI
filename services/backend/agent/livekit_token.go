package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/livekit/protocol/auth"
	"github.com/livekit/protocol/livekit"
	lksdk "github.com/livekit/server-sdk-go/v2"
)

// VoiceTokenRequest is the request to create a voice session token.
type VoiceTokenRequest struct {
	// Language hint from client (optional, e.g., "hi-IN", "en-IN")
	Language string `json:"language,omitempty"`
}

// VoiceTokenResponse is returned to the client with connection details.
type VoiceTokenResponse struct {
	Token     string `json:"token"`
	URL       string `json:"url"`
	RoomName  string `json:"room_name"`
	SessionID string `json:"session_id"`
}

// VoiceAvailabilityCode represents the type of voice availability error.
type VoiceAvailabilityCode string

const (
	// VoiceNotEnabled - Feature flag disabled for this tenant
	VoiceNotEnabled VoiceAvailabilityCode = "VOICE_NOT_ENABLED"
	// VoiceUnavailable - Service temporarily unavailable (infra issue)
	VoiceUnavailable VoiceAvailabilityCode = "VOICE_UNAVAILABLE"
	// ReconnectRequired - Session lost, can attempt reconnect
	ReconnectRequired VoiceAvailabilityCode = "RECONNECT_REQUIRED"
	// HandoffRequired - Unrecoverable, needs human handoff
	HandoffRequired VoiceAvailabilityCode = "HANDOFF_REQUIRED"
	// AuthRequired - Authentication error
	AuthRequired VoiceAvailabilityCode = "AUTH_REQUIRED"
	// RateLimited - Too many requests
	RateLimited VoiceAvailabilityCode = "RATE_LIMITED"
	// UnknownError - Unclassified error
	UnknownError VoiceAvailabilityCode = "UNKNOWN_ERROR"
)

// VoiceErrorPayload is the structured error response for voice token requests.
type VoiceErrorPayload struct {
	Code            VoiceAvailabilityCode `json:"code"`
	Message         string                `json:"message"`
	Recoverable     bool                  `json:"recoverable"`
	RetryAfter      *int                  `json:"retry_after,omitempty"`
	HandoffOptions  []HandoffOption       `json:"handoff_options,omitempty"`
}

// HandoffOption represents available handoff actions.
type HandoffOption struct {
	Type   string `json:"type"`
	Label  string `json:"label"`
	Action string `json:"action"`
}

// VoiceTokenErrorResponse wraps the error for JSON serialization.
type VoiceTokenErrorResponse struct {
	Error VoiceErrorPayload `json:"error"`
}

// newVoiceError creates a new voice error payload with the given code and message.
func newVoiceError(code VoiceAvailabilityCode, message string, recoverable bool) *VoiceErrorPayload {
	return &VoiceErrorPayload{
		Code:        code,
		Message:     message,
		Recoverable: recoverable,
	}
}

// withHandoffOptions adds handoff options to the error payload.
func (e *VoiceErrorPayload) withHandoffOptions(options []HandoffOption) *VoiceErrorPayload {
	e.HandoffOptions = options
	return e
}

// withRetryAfter adds retry delay to the error payload.
func (e *VoiceErrorPayload) withRetryAfter(seconds int) *VoiceErrorPayload {
	e.RetryAfter = &seconds
	return e
}

// generateRoomName creates a deterministic room name for a voice session.
func generateRoomName(tenantID, sessionID string) string {
	return fmt.Sprintf("voice-%s-%s", tenantID[:8], sessionID[:8])
}

// generateClientToken creates a LiveKit JWT for a mobile client.
func generateClientToken(config *LiveKitConfig, roomName, identity string) (string, error) {
	at := auth.NewAccessToken(config.APIKey, config.APISecret)
	grant := &auth.VideoGrant{
		RoomJoin: true,
		Room:     roomName,
	}
	at.SetVideoGrant(grant).
		SetIdentity(identity).
		SetValidFor(10 * time.Minute)
	return at.ToJWT()
}

// generateAgentToken creates a LiveKit JWT for the server-side agent.
func generateAgentToken(config *LiveKitConfig, roomName string) (string, error) {
	at := auth.NewAccessToken(config.APIKey, config.APISecret)
	grant := &auth.VideoGrant{
		RoomJoin:  true,
		Room:      roomName,
		RoomAdmin: true,
	}
	at.SetVideoGrant(grant).
		SetIdentity("voice-agent").
		SetValidFor(15 * time.Minute)
	return at.ToJWT()
}

// createRoom creates a LiveKit room for the voice session.
func createRoom(ctx context.Context, config *LiveKitConfig, roomName string) (*livekit.Room, error) {
	roomClient := lksdk.NewRoomServiceClient(config.URL, config.APIKey, config.APISecret)
	return roomClient.CreateRoom(ctx, &livekit.CreateRoomRequest{
		Name:            roomName,
		EmptyTimeout:    120, // auto-close if empty for 2 minutes
		MaxParticipants: 2,   // patient + agent only
	})
}

// isVoiceEnabledForTenant checks if voice is enabled for the given tenant.
// Currently uses feature flags; can be extended to tenant-specific config.
func (s *Service) isVoiceEnabledForTenant(tenantID string) bool {
	// Check feature flag if available
	if s.featureFlags != nil {
		return s.featureFlags.IsEnabled(FlagAgentVoice, tenantID)
	}
	// Default to enabled if no feature flags configured
	return s.livekitConfig != nil
}

// standardHandoffOptions returns the default handoff options for this deployment.
func standardHandoffOptions() []HandoffOption {
	return []HandoffOption{
		{
			Type:   "reception",
			Label:  "Contact Reception",
			Action: "navigate:/reception",
		},
		{
			Type:   "emergency",
			Label:  "Emergency Help",
			Action: "navigate:/emergency",
		},
	}
}

// createVoiceToken handles the full token generation flow: create room, generate
// tokens for client and agent, persist session, and dispatch the agent.
func (s *Service) createVoiceToken(ctx context.Context, identity *Identity, req *VoiceTokenRequest) (*VoiceTokenResponse, *VoiceErrorPayload, error) {
	// Check LiveKit configuration
	if s.livekitConfig == nil {
		return nil, newVoiceError(VoiceUnavailable,
			"Voice service is temporarily unavailable. Please try again later or contact reception.",
			true).withHandoffOptions(standardHandoffOptions()), nil
	}

	tenantID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, newVoiceError(AuthRequired,
			"Invalid tenant context. Please log in again.",
			false), nil
	}

	// Check if voice is enabled for this tenant
	if !s.isVoiceEnabledForTenant(identity.TenantID) {
		return nil, newVoiceError(VoiceNotEnabled,
			"Voice assistant is not yet available for your hospital. Please use reception or try again later.",
			false).withHandoffOptions(standardHandoffOptions()), nil
	}

	sessionID := uuid.NewString()
	roomName := generateRoomName(identity.TenantID, sessionID)

	// Create the LiveKit room
	if _, err := createRoom(ctx, s.livekitConfig, roomName); err != nil {
		return nil, newVoiceError(VoiceUnavailable,
			"Unable to create voice session. Please try again in a moment.",
			true).withRetryAfter(5).withHandoffOptions(standardHandoffOptions()), nil
	}

	// Persist voice session
	correlationID := uuid.NewString()
	session, err := s.voiceSessionManager.CreateSession(ctx, tenantID, identity.UserID, correlationID, nil)
	if err != nil {
		return nil, newVoiceError(VoiceUnavailable,
			"Unable to initialize voice session. Please try again or contact support.",
			true).withRetryAfter(3).withHandoffOptions(standardHandoffOptions()), nil
	}

	// Generate client token
	clientToken, err := generateClientToken(s.livekitConfig, roomName, identity.UserID)
	if err != nil {
		return nil, newVoiceError(VoiceUnavailable,
			"Unable to generate voice credentials. Please try again.",
			true).withRetryAfter(2), nil
	}

	// Determine language
	language := "en-IN"
	if req != nil && req.Language != "" {
		language = req.Language
	}

	// Dispatch agent to join the room (non-blocking)
	if s.livekitAgent != nil {
		go s.livekitAgent.JoinAndServe(context.Background(), roomName, session, language)
	}

	return &VoiceTokenResponse{
		Token:     clientToken,
		URL:       s.livekitConfig.URL,
		RoomName:  roomName,
		SessionID: session.SessionID.String(),
	}, nil, nil
}

// writeTokenError writes a structured error response for voice token requests.
func writeTokenError(w http.ResponseWriter, payload *VoiceErrorPayload, statusCode int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	json.NewEncoder(w).Encode(VoiceTokenErrorResponse{Error: *payload})
}
