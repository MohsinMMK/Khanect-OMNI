package agent

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"sync"

	"backend/agent/audio"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"
)

type voiceSessionLifecycle interface {
	CreateSession(ctx context.Context, tenantID uuid.UUID, userID, correlationID string, clientInfo json.RawMessage) (*VoiceSession, error)
	UpdateSessionState(ctx context.Context, sessionID uuid.UUID, newState SessionState) error
	SetLanguage(ctx context.Context, sessionID uuid.UUID, language string, confidence float64) error
	CleanupSession(ctx context.Context, sessionID uuid.UUID, reason string) error
}

type voiceTranscriber interface {
	TranscribeStream(ctx context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error
}

type voiceSynthesizer interface {
	Synthesize(ctx context.Context, text string, handler TTSStreamHandler) error
}

type voiceDecoder interface {
	DecodeToWAV(opusData []byte) ([]byte, error)
}

type voiceDecoderFactory func(sampleRate, channels int) (voiceDecoder, error)

type VoiceGateway struct {
	sessions   voiceSessionLifecycle
	stt        voiceTranscriber
	tts        voiceSynthesizer
	newDecoder voiceDecoderFactory
	upgrader   websocket.Upgrader
}

type voiceClientMessage struct {
	Type       string          `json:"type"`
	Audio      string          `json:"audio,omitempty"`
	Text       string          `json:"text,omitempty"`
	ClientInfo json.RawMessage `json:"client_info,omitempty"`
}

type voiceServerMessage struct {
	Type          string       `json:"type"`
	SessionID     string       `json:"session_id,omitempty"`
	CorrelationID string       `json:"correlation_id,omitempty"`
	TenantID      string       `json:"tenant_id,omitempty"`
	UserID        string       `json:"user_id,omitempty"`
	State         SessionState `json:"state,omitempty"`
	Transcript    string       `json:"transcript,omitempty"`
	Language      string       `json:"language,omitempty"`
	Confidence    float64      `json:"confidence,omitempty"`
	IsFinal       bool         `json:"is_final,omitempty"`
	Audio         string       `json:"audio,omitempty"`
	Encoding      string       `json:"encoding,omitempty"`
	Message       string       `json:"message,omitempty"`
}

func NewVoiceGateway(
	sessions voiceSessionLifecycle,
	stt voiceTranscriber,
	tts voiceSynthesizer,
	newDecoder voiceDecoderFactory,
) *VoiceGateway {
	return &VoiceGateway{
		sessions:   sessions,
		stt:        stt,
		tts:        tts,
		newDecoder: newDecoder,
		upgrader: websocket.Upgrader{
			CheckOrigin: func(r *http.Request) bool { return true },
		},
	}
}

func newVoiceGatewayDecoder(sampleRate, channels int) (voiceDecoder, error) {
	return audio.NewDecoder(sampleRate, channels)
}

//encore:api public raw method=GET path=/api/ai/voice/stream
func VoiceStream(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.VoiceStream(req.Context(), w, req)
}

func (s *Service) VoiceStream(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	if s.voiceGateway == nil {
		writeError(w, http.StatusInternalServerError, "InternalError", "voice gateway unavailable")
		return
	}

	s.voiceGateway.ServeHTTP(ctx, w, req)
}

func (g *VoiceGateway) ServeHTTP(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		writeDetailError(w, http.StatusUnprocessableEntity, "Authentication required")
		return
	}

	conn, err := g.upgrader.Upgrade(w, req, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	initMessage, err := g.readClientMessage(conn)
	if err != nil {
		return
	}
	if initMessage.Type != "session.init" {
		g.writeServerMessage(conn, voiceServerMessage{
			Type:    "error",
			Message: "first message must be session.init",
		})
		return
	}

	tenantID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		g.writeServerMessage(conn, voiceServerMessage{
			Type:    "error",
			Message: "invalid tenant context",
		})
		return
	}

	correlationID := uuid.NewString()
	session, err := g.sessions.CreateSession(ctx, tenantID, identity.UserID, correlationID, initMessage.ClientInfo)
	if err != nil {
		g.writeServerMessage(conn, voiceServerMessage{
			Type:    "error",
			Message: "failed to create session",
		})
		return
	}

	var cleanupOnce sync.Once
	cleanup := func(reason string) {
		cleanupOnce.Do(func() {
			_ = g.sessions.CleanupSession(ctx, session.SessionID, reason)
		})
	}
	defer cleanup("client_disconnected")

	for _, state := range []SessionState{
		SessionStateAuthenticating,
		SessionStateLanguageDetecting,
		SessionStateListening,
	} {
		if err := g.sessions.UpdateSessionState(ctx, session.SessionID, state); err != nil {
			g.writeServerMessage(conn, voiceServerMessage{
				Type:    "error",
				Message: "failed to initialize session state",
			})
			return
		}
	}

	if err := g.writeServerMessage(conn, voiceServerMessage{
		Type:          "session.ready",
		SessionID:     session.SessionID.String(),
		CorrelationID: session.CorrelationID,
		TenantID:      identity.TenantID,
		UserID:        identity.UserID,
		State:         SessionStateListening,
	}); err != nil {
		return
	}

	for {
		message, err := g.readClientMessage(conn)
		if err != nil {
			var closeErr *websocket.CloseError
			if errors.As(err, &closeErr) {
				cleanup("client_disconnected")
			}
			return
		}

		switch message.Type {
		case "session.close":
			cleanup("client_requested_close")
			return
		case "audio.append":
			if err := g.handleAudioMessage(ctx, conn, session, message); err != nil {
				_ = g.writeServerMessage(conn, voiceServerMessage{
					Type:    "error",
					Message: err.Error(),
				})
			}
		case "response.create":
			if err := g.handleResponseMessage(ctx, conn, message); err != nil {
				_ = g.writeServerMessage(conn, voiceServerMessage{
					Type:    "error",
					Message: err.Error(),
				})
			}
		default:
			_ = g.writeServerMessage(conn, voiceServerMessage{
				Type:    "error",
				Message: "unsupported message type",
			})
		}
	}
}

func (g *VoiceGateway) readClientMessage(conn *websocket.Conn) (*voiceClientMessage, error) {
	var message voiceClientMessage
	if err := conn.ReadJSON(&message); err != nil {
		return nil, err
	}
	return &message, nil
}

func (g *VoiceGateway) writeServerMessage(conn *websocket.Conn, message voiceServerMessage) error {
	return conn.WriteJSON(message)
}

func (g *VoiceGateway) handleAudioMessage(
	ctx context.Context,
	conn *websocket.Conn,
	session *VoiceSession,
	message *voiceClientMessage,
) error {
	if g.stt == nil {
		return errors.New("stt client unavailable")
	}
	if g.newDecoder == nil {
		return errors.New("audio decoder unavailable")
	}
	if err := g.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateProcessing); err != nil {
		return err
	}
	defer g.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateListening)

	audioPayload := strings.TrimSpace(message.Audio)
	if audioPayload == "" {
		return errors.New("audio payload is required")
	}

	opusPayload, err := base64.StdEncoding.DecodeString(audioPayload)
	if err != nil {
		return errors.New("invalid audio payload")
	}

	decoder, err := g.newDecoder(session.SampleRate, 1)
	if err != nil {
		return err
	}

	wavPayload, err := decoder.DecodeToWAV(opusPayload)
	if err != nil {
		return err
	}

	audioCh := make(chan []byte, 1)
	resultCh := make(chan STTResult, 8)
	transcribeErrCh := make(chan error, 1)

	go func() {
		transcribeErrCh <- g.stt.TranscribeStream(ctx, audioCh, resultCh)
	}()

	audioCh <- wavPayload
	close(audioCh)

	for {
		select {
		case result := <-resultCh:
			if result.Error != nil {
				return result.Error
			}
			if result.Language != "" {
				_ = g.sessions.SetLanguage(ctx, session.SessionID, result.Language, result.Confidence)
			}
			if result.Transcript == "" && !result.SpeechStart && !result.SpeechEnd {
				continue
			}
			if err := g.writeServerMessage(conn, voiceServerMessage{
				Type:       "transcript",
				Transcript: result.Transcript,
				Language:   result.Language,
				Confidence: result.Confidence,
				IsFinal:    result.IsFinal,
			}); err != nil {
				return err
			}
		case err := <-transcribeErrCh:
			if err != nil && !errors.Is(err, context.Canceled) {
				return err
			}
			for {
				select {
				case result := <-resultCh:
					if result.Error != nil {
						return result.Error
					}
					if result.Language != "" {
						_ = g.sessions.SetLanguage(ctx, session.SessionID, result.Language, result.Confidence)
					}
					if result.Transcript == "" && !result.SpeechStart && !result.SpeechEnd {
						continue
					}
					if err := g.writeServerMessage(conn, voiceServerMessage{
						Type:       "transcript",
						Transcript: result.Transcript,
						Language:   result.Language,
						Confidence: result.Confidence,
						IsFinal:    result.IsFinal,
					}); err != nil {
						return err
					}
				default:
					return nil
				}
			}
		}
	}
}

func (g *VoiceGateway) handleResponseMessage(
	ctx context.Context,
	conn *websocket.Conn,
	message *voiceClientMessage,
) error {
	if g.tts == nil {
		return errors.New("tts client unavailable")
	}

	text := strings.TrimSpace(message.Text)
	if text == "" {
		return errors.New("response text is required")
	}

	handler := &voiceGatewayTTSHandler{
		onAudioChunk: func(chunk []byte) error {
			return g.writeServerMessage(conn, voiceServerMessage{
				Type:     "audio.output",
				Audio:    base64.StdEncoding.EncodeToString(chunk),
				Encoding: "audio/wav",
			})
		},
	}

	return g.tts.Synthesize(ctx, text, handler)
}

type voiceGatewayTTSHandler struct {
	onAudioChunk func(chunk []byte) error
	err          error
}

func (h *voiceGatewayTTSHandler) OnAudioChunk(chunk []byte) {
	if h.err != nil || h.onAudioChunk == nil {
		return
	}
	h.err = h.onAudioChunk(chunk)
}

func (h *voiceGatewayTTSHandler) OnComplete() {}

func (h *voiceGatewayTTSHandler) OnError(err error) {
	if err != nil {
		h.err = err
	}
}

