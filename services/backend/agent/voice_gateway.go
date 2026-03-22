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

// VoiceTokenResponse is the public API response type alias.
type VoiceTokenAPIResponse = VoiceTokenResponse

//encore:api public method=POST path=/api/ai/voice/token
func (s *Service) VoiceToken(ctx context.Context, req *VoiceTokenRequest) (*VoiceTokenAPIResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "Authentication required",
			Details: map[string]any{
				"code":        AuthRequired,
				"recoverable": false,
			},
		}
	}

	response, voiceErr, internalErr := s.createVoiceToken(ctx, identity, req)
	if internalErr != nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "Voice service error",
			Details: map[string]any{
				"code":        UnknownError,
				"recoverable": true,
				"message":     internalErr.Error(),
			},
		}
	}

	if voiceErr != nil {
		// Map voice error codes to HTTP status codes
		statusCode := http.StatusServiceUnavailable
		switch voiceErr.Code {
		case AuthRequired:
			statusCode = http.StatusUnauthorized
		case VoiceNotEnabled:
			statusCode = http.StatusForbidden
		case RateLimited:
			statusCode = http.StatusTooManyRequests
		case VoiceUnavailable:
			statusCode = http.StatusServiceUnavailable
		case ReconnectRequired:
			statusCode = http.StatusConflict
		case HandoffRequired:
			statusCode = http.StatusGone
		}

		return nil, &errs.Error{
			Code:    errs.ErrorCode(statusCode),
			Message: voiceErr.Message,
			Details: map[string]any{
				"code":            voiceErr.Code,
				"recoverable":     voiceErr.Recoverable,
				"retry_after":     voiceErr.RetryAfter,
				"handoff_options": voiceErr.HandoffOptions,
			},
		}
	}

	return response, nil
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
