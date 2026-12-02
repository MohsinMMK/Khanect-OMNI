package agent

import (
	"context"
	"encoding/json"
	"net/http"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

// voiceSessionLifecycle defines the session management interface used by the voice agent.
type voiceSessionLifecycle interface {
	CreateSession(ctx context.Context, tenantID uuid.UUID, userID, correlationID string, clientInfo json.RawMessage) (*VoiceSession, error)
	UpdateSessionState(ctx context.Context, sessionID uuid.UUID, newState SessionState) error
	SetLanguage(ctx context.Context, sessionID uuid.UUID, language string, confidence float64) error
	EscalateSession(ctx context.Context, sessionID uuid.UUID, reason string, keyword string) error
	CleanupSession(ctx context.Context, sessionID uuid.UUID, reason string) error
}

// voiceTranscriber defines the STT interface used by the voice agent.
type voiceTranscriber interface {
	TranscribeStream(ctx context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error
}

// voiceSynthesizer defines the TTS interface used by the voice agent.
type voiceSynthesizer interface {
	Synthesize(ctx context.Context, text string, handler TTSStreamHandler) error
}

//encore:api public method=POST path=/api/ai/voice/token
func (s *Service) VoiceToken(ctx context.Context, req *VoiceTokenRequest) (*VoiceTokenResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "Authentication required",
			Meta:    errs.Metadata{"code": string(AuthRequired), "recoverable": false},
		}
	}

	response, voiceErr, internalErr := s.createVoiceToken(ctx, identity, req)
	if internalErr != nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "Voice service error",
			Meta:    errs.Metadata{"code": string(UnknownError), "recoverable": true},
		}
	}

	if voiceErr != nil {
		// Map voice error codes to encore error codes
		var errCode errs.ErrCode
		switch voiceErr.Code {
		case AuthRequired:
			errCode = errs.PermissionDenied
		case VoiceNotEnabled:
			errCode = errs.PermissionDenied
		case RateLimited:
			errCode = errs.ResourceExhausted
		case ConsentRequired:
			errCode = errs.FailedPrecondition
		case VoiceUnavailable:
			errCode = errs.Unavailable
		case ReconnectRequired:
			errCode = errs.FailedPrecondition
		case HandoffRequired:
			errCode = errs.FailedPrecondition
		default:
			errCode = errs.Unavailable
		}

		meta := errs.Metadata{
			"code":        string(voiceErr.Code),
			"recoverable": voiceErr.Recoverable,
		}
		if voiceErr.RetryAfter != nil {
			meta["retry_after"] = *voiceErr.RetryAfter
		}

		return nil, &errs.Error{
			Code:    errCode,
			Message: voiceErr.Message,
			Meta:    meta,
		}
	}

	return response, nil
}

// LiveKitToken is an alias for VoiceToken at the preferred LiveKit path.
//
//encore:api public method=POST path=/api/ai/livekit/token
func (s *Service) LiveKitToken(ctx context.Context, req *VoiceTokenRequest) (*VoiceTokenResponse, error) {
	return s.VoiceToken(ctx, req)
}

// EndLiveKitSessionRequest ends an active LiveKit voice session.
type EndLiveKitSessionRequest struct {
	SessionID string `json:"session_id"`
}

// EndLiveKitSessionResponse confirms session termination.
type EndLiveKitSessionResponse struct {
	Success bool `json:"success"`
}

// EndLiveKitSession finds the caller's active voice session, cleans it up, and
// disconnects the agent from the LiveKit room if still connected.
//
// The session is looked up within the caller's tenant only, and only its owner
// (or a tenant admin) may end it. Unknown and other-tenant sessions are
// indistinguishable: both return success without side effects.
//
//encore:api public method=POST path=/api/ai/livekit/session/end
func (s *Service) EndLiveKitSession(ctx context.Context, req *EndLiveKitSessionRequest) (*EndLiveKitSessionResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil || identity.UserID == "" {
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "Authentication required",
			Meta:    errs.Metadata{"code": string(AuthRequired), "recoverable": false},
		}
	}

	tenantID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "Authentication required",
			Meta:    errs.Metadata{"code": string(AuthRequired), "recoverable": false},
		}
	}

	if req == nil || req.SessionID == "" {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "session_id is required",
		}
	}

	sessionID, err := uuid.Parse(req.SessionID)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "Invalid session ID",
		}
	}

	session, err := s.voiceSessionManager.GetSessionForTenant(ctx, tenantID, sessionID)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "Failed to retrieve session",
		}
	}
	if session == nil || session.State.IsTerminal() {
		return &EndLiveKitSessionResponse{Success: true}, nil
	}

	if !canEndVoiceSession(identity, session) {
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "Not allowed to end this session",
		}
	}

	if err := s.voiceSessionManager.CleanupSessionForTenant(ctx, tenantID, sessionID, "user_requested_end"); err != nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "Failed to end session",
		}
	}

	// Disconnect agent from room if connected
	if s.livekitAgent != nil {
		s.livekitAgent.DisconnectSession(sessionID)
	}

	return &EndLiveKitSessionResponse{Success: true}, nil
}

// canEndVoiceSession allows the session owner, or an admin of the same tenant.
// The caller's tenant has already been enforced by the tenant-scoped lookup.
func canEndVoiceSession(identity *Identity, session *VoiceSession) bool {
	if identity == nil || session == nil || identity.UserID == "" {
		return false
	}
	if session.UserID == identity.UserID {
		return true
	}
	return NormalizeCompatRole(identity.Role) == CompatRoleAdmin
}

// VoiceStream is kept for backward compatibility — returns an error directing
// clients to use the new LiveKit-based voice token endpoint.
//
//encore:api public raw method=GET path=/api/ai/voice/stream
func VoiceStream(w http.ResponseWriter, req *http.Request) {
	writeJSON(w, http.StatusGone, map[string]any{
		"error":   "Deprecated",
		"message": "WebSocket voice streaming has been replaced by LiveKit. Use POST /api/ai/voice/token to get a LiveKit room token.",
	})
}
