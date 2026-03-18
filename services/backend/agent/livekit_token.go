package agent

import (
	"context"
	"fmt"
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

// createVoiceToken handles the full token generation flow: create room, generate
// tokens for client and agent, persist session, and dispatch the agent.
func (s *Service) createVoiceToken(ctx context.Context, identity *Identity, req *VoiceTokenRequest) (*VoiceTokenResponse, error) {
	if s.livekitConfig == nil {
		return nil, fmt.Errorf("voice gateway unavailable: LiveKit not configured")
	}

	tenantID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant context")
	}

	sessionID := uuid.NewString()
	roomName := generateRoomName(identity.TenantID, sessionID)

	// Create the LiveKit room
	if _, err := createRoom(ctx, s.livekitConfig, roomName); err != nil {
		return nil, fmt.Errorf("create voice room: %w", err)
	}

	// Persist voice session
	correlationID := uuid.NewString()
	session, err := s.voiceSessionManager.CreateSession(ctx, tenantID, identity.UserID, correlationID, nil)
	if err != nil {
		return nil, fmt.Errorf("create voice session: %w", err)
	}

	// Generate client token
	clientToken, err := generateClientToken(s.livekitConfig, roomName, identity.UserID)
	if err != nil {
		return nil, fmt.Errorf("generate client token: %w", err)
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
	}, nil
}
