package agent

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	authctx "backend/auth"
	"backend/tenant"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"
)

type fakeVoiceSessionManager struct {
	mu              sync.Mutex
	sessions        map[uuid.UUID]*VoiceSession
	createCalls     int
	updateStates    []SessionState
	language        string
	languageConf    float64
	cleanupCalls    int
	cleanupReasons  []string
	cleanupSignalCh chan struct{}
}

func newFakeVoiceSessionManager() *fakeVoiceSessionManager {
	return &fakeVoiceSessionManager{
		sessions:        make(map[uuid.UUID]*VoiceSession),
		cleanupSignalCh: make(chan struct{}, 4),
	}
}

func (m *fakeVoiceSessionManager) CreateSession(ctx context.Context, tenantID uuid.UUID, userID, correlationID string, clientInfo json.RawMessage) (*VoiceSession, error) {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.createCalls++
	session := &VoiceSession{
		ID:            uuid.New(),
		SessionID:     uuid.New(),
		TenantID:      tenantID,
		UserID:        userID,
		State:         SessionStateConnecting,
		SampleRate:    16000,
		CorrelationID: correlationID,
	}
	m.sessions[session.SessionID] = session
	return session, nil
}

func (m *fakeVoiceSessionManager) UpdateSessionState(ctx context.Context, sessionID uuid.UUID, newState SessionState) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.updateStates = append(m.updateStates, newState)
	if session, ok := m.sessions[sessionID]; ok {
		session.State = newState
	}
	return nil
}

func (m *fakeVoiceSessionManager) SetLanguage(ctx context.Context, sessionID uuid.UUID, language string, confidence float64) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.language = language
	m.languageConf = confidence
	return nil
}

func (m *fakeVoiceSessionManager) CleanupSession(ctx context.Context, sessionID uuid.UUID, reason string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.cleanupCalls++
	m.cleanupReasons = append(m.cleanupReasons, reason)
	select {
	case m.cleanupSignalCh <- struct{}{}:
	default:
	}
	return nil
}

type fakeVoiceTranscriber struct {
	mu       sync.Mutex
	audio    [][]byte
	result   STTResult
	err      error
	sendVAD  bool
}

func (t *fakeVoiceTranscriber) TranscribeStream(ctx context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error {
	for chunk := range audioCh {
		t.mu.Lock()
		t.audio = append(t.audio, chunk)
		t.mu.Unlock()
	}
	if t.sendVAD {
		resultCh <- STTResult{SpeechStart: true}
	}
	resultCh <- t.result
	return t.err
}

type fakeVoiceSynthesizer struct {
	mu     sync.Mutex
	texts  []string
	audio  [][]byte
	err    error
}

func (s *fakeVoiceSynthesizer) Synthesize(ctx context.Context, text string, handler TTSStreamHandler) error {
	s.mu.Lock()
	s.texts = append(s.texts, text)
	audioChunks := append([][]byte(nil), s.audio...)
	err := s.err
	s.mu.Unlock()

	if err != nil {
		if handler != nil {
			handler.OnError(err)
		}
		return err
	}
	for _, chunk := range audioChunks {
		handler.OnAudioChunk(chunk)
	}
	handler.OnComplete()
	return nil
}

type fakeVoiceDecoder struct {
	mu      sync.Mutex
	inputs  [][]byte
	output  []byte
	err     error
}

func (d *fakeVoiceDecoder) DecodeToWAV(opusData []byte) ([]byte, error) {
	d.mu.Lock()
	defer d.mu.Unlock()

	d.inputs = append(d.inputs, append([]byte(nil), opusData...))
	if d.err != nil {
		return nil, d.err
	}
	return append([]byte(nil), d.output...), nil
}

func TestVoiceGatewayRejectsMissingIdentity(t *testing.T) {
	gateway := NewVoiceGateway(newFakeVoiceSessionManager(), &fakeVoiceTranscriber{}, &fakeVoiceSynthesizer{}, func(sampleRate, channels int) (voiceDecoder, error) {
		return &fakeVoiceDecoder{output: []byte("wav")}, nil
	})

	req := httptest.NewRequest(http.MethodGet, "/api/ai/voice/stream", nil)
	recorder := httptest.NewRecorder()

	gateway.ServeHTTP(context.Background(), recorder, req)

	if recorder.Code != http.StatusUnprocessableEntity {
		t.Fatalf("status = %d, want %d", recorder.Code, http.StatusUnprocessableEntity)
	}
	if !strings.Contains(recorder.Body.String(), "Authentication required") {
		t.Fatalf("body = %q, want authentication error", recorder.Body.String())
	}
}

func TestVoiceGatewayCreatesSessionAndEmitsReady(t *testing.T) {
	manager := newFakeVoiceSessionManager()
	gateway := NewVoiceGateway(manager, &fakeVoiceTranscriber{}, &fakeVoiceSynthesizer{}, func(sampleRate, channels int) (voiceDecoder, error) {
		return &fakeVoiceDecoder{output: []byte("wav")}, nil
	})

	server := newVoiceGatewayTestServer(t, gateway)
	defer server.Close()

	conn := dialVoiceGateway(t, server.URL)
	defer conn.Close()

	if err := conn.WriteJSON(map[string]any{
		"type": "session.init",
		"client_info": map[string]any{
			"platform": "ios",
		},
	}); err != nil {
		t.Fatalf("WriteJSON() error = %v", err)
	}

	var message voiceServerMessage
	if err := conn.ReadJSON(&message); err != nil {
		t.Fatalf("ReadJSON() error = %v", err)
	}

	if message.Type != "session.ready" {
		t.Fatalf("message.Type = %q, want session.ready", message.Type)
	}
	if message.SessionID == "" {
		t.Fatal("expected session id in ready message")
	}
	if message.State != SessionStateListening {
		t.Fatalf("message.State = %q, want %q", message.State, SessionStateListening)
	}

	manager.mu.Lock()
	defer manager.mu.Unlock()
	if manager.createCalls != 1 {
		t.Fatalf("createCalls = %d, want 1", manager.createCalls)
	}
	if len(manager.updateStates) != 3 {
		t.Fatalf("updateStates = %d, want 3", len(manager.updateStates))
	}
}

func TestVoiceGatewayStreamsTranscriptAndAudio(t *testing.T) {
	manager := newFakeVoiceSessionManager()
	transcriber := &fakeVoiceTranscriber{
		result: STTResult{
			Transcript: "hello doctor",
			Language:   "en-IN",
			Confidence: 0.94,
			IsFinal:    true,
		},
	}
	synthesizer := &fakeVoiceSynthesizer{
		audio: [][]byte{[]byte("wav-response")},
	}
	decoder := &fakeVoiceDecoder{output: []byte("wav-request")}
	gateway := NewVoiceGateway(manager, transcriber, synthesizer, func(sampleRate, channels int) (voiceDecoder, error) {
		return decoder, nil
	})

	server := newVoiceGatewayTestServer(t, gateway)
	defer server.Close()

	conn := dialVoiceGateway(t, server.URL)
	defer conn.Close()

	writeVoiceInit(t, conn)
	readVoiceReady(t, conn)

	if err := conn.WriteJSON(map[string]any{
		"type":  "audio.append",
		"audio": base64.StdEncoding.EncodeToString([]byte("opus-request")),
	}); err != nil {
		t.Fatalf("WriteJSON(audio.append) error = %v", err)
	}

	var transcriptMessage voiceServerMessage
	if err := conn.ReadJSON(&transcriptMessage); err != nil {
		t.Fatalf("ReadJSON(transcript) error = %v", err)
	}
	if transcriptMessage.Type != "transcript" {
		t.Fatalf("transcript type = %q, want transcript", transcriptMessage.Type)
	}
	if transcriptMessage.Transcript != "hello doctor" {
		t.Fatalf("transcript = %q, want hello doctor", transcriptMessage.Transcript)
	}

	if err := conn.WriteJSON(map[string]any{
		"type": "response.create",
		"text": "Please proceed to triage",
	}); err != nil {
		t.Fatalf("WriteJSON(response.create) error = %v", err)
	}

	var audioMessage voiceServerMessage
	if err := conn.ReadJSON(&audioMessage); err != nil {
		t.Fatalf("ReadJSON(audio.output) error = %v", err)
	}
	if audioMessage.Type != "audio.output" {
		t.Fatalf("audio type = %q, want audio.output", audioMessage.Type)
	}
	if audioMessage.Encoding != "audio/wav" {
		t.Fatalf("encoding = %q, want audio/wav", audioMessage.Encoding)
	}

	decodedAudio, err := base64.StdEncoding.DecodeString(audioMessage.Audio)
	if err != nil {
		t.Fatalf("DecodeString(audio) error = %v", err)
	}
	if string(decodedAudio) != "wav-response" {
		t.Fatalf("decoded audio = %q, want wav-response", string(decodedAudio))
	}

	transcriber.mu.Lock()
	if len(transcriber.audio) != 1 || string(transcriber.audio[0]) != "wav-request" {
		t.Fatalf("transcriber audio = %q, want wav-request", transcriber.audio)
	}
	transcriber.mu.Unlock()

	decoder.mu.Lock()
	if len(decoder.inputs) != 1 || string(decoder.inputs[0]) != "opus-request" {
		t.Fatalf("decoder inputs = %q, want opus-request", decoder.inputs)
	}
	decoder.mu.Unlock()

	manager.mu.Lock()
	if manager.language != "en-IN" {
		t.Fatalf("language = %q, want en-IN", manager.language)
	}
	manager.mu.Unlock()
}

func TestVoiceGatewayCleansUpOnDisconnect(t *testing.T) {
	manager := newFakeVoiceSessionManager()
	gateway := NewVoiceGateway(manager, &fakeVoiceTranscriber{}, &fakeVoiceSynthesizer{}, func(sampleRate, channels int) (voiceDecoder, error) {
		return &fakeVoiceDecoder{output: []byte("wav")}, nil
	})

	server := newVoiceGatewayTestServer(t, gateway)
	defer server.Close()

	conn := dialVoiceGateway(t, server.URL)

	writeVoiceInit(t, conn)
	readVoiceReady(t, conn)

	if err := conn.Close(); err != nil {
		t.Fatalf("Close() error = %v", err)
	}

	select {
	case <-manager.cleanupSignalCh:
	case <-time.After(2 * time.Second):
		t.Fatal("timed out waiting for cleanup")
	}

	manager.mu.Lock()
	defer manager.mu.Unlock()
	if manager.cleanupCalls == 0 {
		t.Fatal("expected at least one cleanup call")
	}
}

func TestVoiceGatewaySupportsConcurrentConnections(t *testing.T) {
	manager := newFakeVoiceSessionManager()
	gateway := NewVoiceGateway(manager, &fakeVoiceTranscriber{}, &fakeVoiceSynthesizer{}, func(sampleRate, channels int) (voiceDecoder, error) {
		return &fakeVoiceDecoder{output: []byte("wav")}, nil
	})

	server := newVoiceGatewayTestServer(t, gateway)
	defer server.Close()

	connA := dialVoiceGateway(t, server.URL)
	defer connA.Close()
	connB := dialVoiceGateway(t, server.URL)
	defer connB.Close()

	writeVoiceInit(t, connA)
	writeVoiceInit(t, connB)

	messageA := readVoiceReady(t, connA)
	messageB := readVoiceReady(t, connB)

	if messageA.SessionID == messageB.SessionID {
		t.Fatal("expected unique session IDs across concurrent connections")
	}

	manager.mu.Lock()
	defer manager.mu.Unlock()
	if manager.createCalls != 2 {
		t.Fatalf("createCalls = %d, want 2", manager.createCalls)
	}
}

func newVoiceGatewayTestServer(t *testing.T, gateway *VoiceGateway) *httptest.Server {
	t.Helper()

	return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx := tenant.WithTenantContext(r.Context(), &tenant.TenantContext{
			TenantID:   "e62c5952-b470-47a2-a982-f107f1dd0ca0",
			TenantName: "City Hospital",
		})
		ctx = authctx.WithUserContext(ctx, &authctx.UserContext{
			UserID:   "user-123",
			TenantID: "e62c5952-b470-47a2-a982-f107f1dd0ca0",
			Role:     "patient",
		})

		gateway.ServeHTTP(ctx, w, r.WithContext(ctx))
	}))
}

func dialVoiceGateway(t *testing.T, serverURL string) *websocket.Conn {
	t.Helper()

	wsURL := "ws" + strings.TrimPrefix(serverURL, "http")
	conn, _, err := websocket.DefaultDialer.Dial(wsURL, nil)
	if err != nil {
		t.Fatalf("Dial() error = %v", err)
	}
	return conn
}

func writeVoiceInit(t *testing.T, conn *websocket.Conn) {
	t.Helper()

	if err := conn.WriteJSON(map[string]any{
		"type": "session.init",
		"client_info": map[string]any{
			"platform": "ios",
		},
	}); err != nil {
		t.Fatalf("WriteJSON(session.init) error = %v", err)
	}
}

func readVoiceReady(t *testing.T, conn *websocket.Conn) voiceServerMessage {
	t.Helper()

	var message voiceServerMessage
	if err := conn.ReadJSON(&message); err != nil {
		t.Fatalf("ReadJSON(session.ready) error = %v", err)
	}
	if message.Type != "session.ready" {
		t.Fatalf("message.Type = %q, want session.ready", message.Type)
	}
	return message
}
