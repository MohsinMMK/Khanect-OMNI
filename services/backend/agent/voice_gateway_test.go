package agent

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"sync"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// --- Fake implementations for testing ---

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
	createErr       error
}

func newFakeVoiceSessionManager() *fakeVoiceSessionManager {
	return &fakeVoiceSessionManager{
		sessions:        make(map[uuid.UUID]*VoiceSession),
		cleanupSignalCh: make(chan struct{}, 4),
	}
}

func (m *fakeVoiceSessionManager) CreateSession(_ context.Context, tenantID uuid.UUID, userID, correlationID string, _ json.RawMessage) (*VoiceSession, error) {
	if m.createErr != nil {
		return nil, m.createErr
	}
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

func (m *fakeVoiceSessionManager) UpdateSessionState(_ context.Context, sessionID uuid.UUID, newState SessionState) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.updateStates = append(m.updateStates, newState)
	if session, ok := m.sessions[sessionID]; ok {
		session.State = newState
	}
	return nil
}

func (m *fakeVoiceSessionManager) SetLanguage(_ context.Context, _ uuid.UUID, language string, confidence float64) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.language = language
	m.languageConf = confidence
	return nil
}

func (m *fakeVoiceSessionManager) EscalateSession(_ context.Context, sessionID uuid.UUID, reason string, keyword string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if session, ok := m.sessions[sessionID]; ok {
		session.State = SessionStateEscalated
		session.EscalationReason = &reason
		session.EscalationKeyword = &keyword
	}
	return nil
}

func (m *fakeVoiceSessionManager) CleanupSession(_ context.Context, _ uuid.UUID, reason string) error {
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
	mu      sync.Mutex
	audio   [][]byte
	result  STTResult
	err     error
	sendVAD bool
}

func (t *fakeVoiceTranscriber) TranscribeStream(_ context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error {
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
	mu    sync.Mutex
	texts []string
	audio [][]byte
	err   error
}

func (s *fakeVoiceSynthesizer) Synthesize(_ context.Context, text string, handler TTSStreamHandler) error {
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

// --- LiveKit Config Tests ---

func TestLoadLiveKitConfigFromEnv_AllSet(t *testing.T) {
	t.Setenv("LIVEKIT_URL", "wss://test.livekit.cloud")
	t.Setenv("LIVEKIT_API_KEY", "APItest123")
	t.Setenv("LIVEKIT_API_SECRET", "secretXYZ")

	config, err := LoadLiveKitConfigFromEnv()
	require.NoError(t, err)
	require.NotNil(t, config)

	assert.Equal(t, "wss://test.livekit.cloud", config.URL)
	assert.Equal(t, "APItest123", config.APIKey)
	assert.Equal(t, "secretXYZ", config.APISecret)
}

func TestLoadLiveKitConfigFromEnv_NoneSet(t *testing.T) {
	t.Setenv("LIVEKIT_URL", "")
	t.Setenv("LIVEKIT_API_KEY", "")
	t.Setenv("LIVEKIT_API_SECRET", "")

	config, err := LoadLiveKitConfigFromEnv()
	require.NoError(t, err)
	assert.Nil(t, config, "should return nil config when no env vars are set")
}

func TestLoadLiveKitConfigFromEnv_PartialConfig(t *testing.T) {
	t.Setenv("LIVEKIT_URL", "wss://test.livekit.cloud")
	t.Setenv("LIVEKIT_API_KEY", "APItest123")
	t.Setenv("LIVEKIT_API_SECRET", "")

	_, err := LoadLiveKitConfigFromEnv()
	assert.Error(t, err, "should error when API secret is missing")
}

// TestLoadLiveKitConfigFromEnv_PartialMissingURL tests partial config fails when URL is missing
func TestLoadLiveKitConfigFromEnv_PartialMissingURL(t *testing.T) {
	t.Setenv("LIVEKIT_URL", "")
	t.Setenv("LIVEKIT_API_KEY", "APItest123")
	t.Setenv("LIVEKIT_API_SECRET", "secretXYZ")

	_, err := LoadLiveKitConfigFromEnv()
	assert.Error(t, err, "should error when URL is missing but other vars are set")
	assert.Contains(t, err.Error(), "LIVEKIT_URL")
}

// TestLoadLiveKitConfigFromEnv_PartialMissingAPIKey tests partial config fails when API key is missing
func TestLoadLiveKitConfigFromEnv_PartialMissingAPIKey(t *testing.T) {
	t.Setenv("LIVEKIT_URL", "wss://test.livekit.cloud")
	t.Setenv("LIVEKIT_API_KEY", "")
	t.Setenv("LIVEKIT_API_SECRET", "secretXYZ")

	_, err := LoadLiveKitConfigFromEnv()
	assert.Error(t, err, "should error when API key is missing but other vars are set")
	assert.Contains(t, err.Error(), "LIVEKIT_API_KEY")
}

// TestLoadLiveKitConfigFromEnv_SelfHostedURL tests loading with self-hosted LiveKit URL
func TestLoadLiveKitConfigFromEnv_SelfHostedURL(t *testing.T) {
	t.Setenv("LIVEKIT_URL", "wss://livekit.khanect.internal:7880")
	t.Setenv("LIVEKIT_API_KEY", "APIselfhost123")
	t.Setenv("LIVEKIT_API_SECRET", "selfhost-secret-key-1234567890")

	config, err := LoadLiveKitConfigFromEnv()
	require.NoError(t, err)
	require.NotNil(t, config)

	assert.Equal(t, "wss://livekit.khanect.internal:7880", config.URL)
	assert.Equal(t, "APIselfhost123", config.APIKey)
	assert.Equal(t, "selfhost-secret-key-1234567890", config.APISecret)
}

// TestLoadLiveKitConfigFromEnv_WhitespaceTrim tests that whitespace is trimmed from env vars
func TestLoadLiveKitConfigFromEnv_WhitespaceTrim(t *testing.T) {
	t.Setenv("LIVEKIT_URL", "  wss://test.livekit.cloud  ")
	t.Setenv("LIVEKIT_API_KEY", "  APItest123  ")
	t.Setenv("LIVEKIT_API_SECRET", "  secretXYZ  ")

	config, err := LoadLiveKitConfigFromEnv()
	require.NoError(t, err)
	require.NotNil(t, config)

	assert.Equal(t, "wss://test.livekit.cloud", config.URL)
	assert.Equal(t, "APItest123", config.APIKey)
	assert.Equal(t, "secretXYZ", config.APISecret)
}

// TestLoadLiveKitConfigFromEnv_DeterministicErrors tests that partial config errors are deterministic
func TestLoadLiveKitConfigFromEnv_DeterministicErrors(t *testing.T) {
	tests := []struct {
		name      string
		url       string
		apiKey    string
		apiSecret string
		wantErr   string
	}{
		{
			name:      "missing URL",
			url:       "",
			apiKey:    "key123",
			apiSecret: "secret123",
			wantErr:   "LIVEKIT_URL is required",
		},
		{
			name:      "missing API key",
			url:       "wss://test.livekit.cloud",
			apiKey:    "",
			apiSecret: "secret123",
			wantErr:   "LIVEKIT_API_KEY is required",
		},
		{
			name:      "missing API secret",
			url:       "wss://test.livekit.cloud",
			apiKey:    "key123",
			apiSecret: "",
			wantErr:   "LIVEKIT_API_SECRET is required",
		},
		{
			name:      "only URL set",
			url:       "wss://test.livekit.cloud",
			apiKey:    "",
			apiSecret: "",
			wantErr:   "LIVEKIT_API_KEY is required",
		},
		{
			name:      "only API key set",
			url:       "",
			apiKey:    "key123",
			apiSecret: "",
			wantErr:   "LIVEKIT_URL is required",
		},
		{
			name:      "only API secret set",
			url:       "",
			apiKey:    "",
			apiSecret: "secret123",
			wantErr:   "LIVEKIT_URL is required",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Setenv("LIVEKIT_URL", tt.url)
			t.Setenv("LIVEKIT_API_KEY", tt.apiKey)
			t.Setenv("LIVEKIT_API_SECRET", tt.apiSecret)

			config, err := LoadLiveKitConfigFromEnv()
			assert.Error(t, err)
			assert.Nil(t, config)
			assert.Contains(t, err.Error(), tt.wantErr)
		})
	}
}

// --- Token Generation Tests ---

func TestGenerateRoomName(t *testing.T) {
	tenantID := "e62c5952-b470-47a2-a982-f107f1dd0ca0"
	sessionID := "a1b2c3d4-e5f6-7890-abcd-ef0123456789"

	roomName := generateRoomName(tenantID, sessionID)

	assert.Equal(t, "voice-e62c5952-a1b2c3d4", roomName)
	assert.True(t, len(roomName) < 64, "room name should be under 64 chars")
}

func TestGenerateClientToken(t *testing.T) {
	config := &LiveKitConfig{
		URL:       "wss://test.livekit.cloud",
		APIKey:    "APItestKey",
		APISecret: "testSecretThatIsLongEnough1234",
	}

	issuedAt := time.Now().Unix()
	token, err := generateClientToken(config, "voice-test-room", "patient-123")
	require.NoError(t, err)
	assert.NotEmpty(t, token)
	// JWT tokens have 3 parts separated by dots
	parts := splitByDot(token)
	assert.Equal(t, 3, len(parts), "should be a valid JWT with 3 parts")

	claims := decodeJWTClaims(t, token)
	assert.Equal(t, "APItestKey", claims["iss"])
	assert.Equal(t, "patient-123", claims["sub"])
	assertJWTExpiryWithin(t, claims, issuedAt+9*60, issuedAt+11*60)

	video, ok := claims["video"].(map[string]any)
	require.True(t, ok, "video grant missing")
	assert.Equal(t, "voice-test-room", video["room"])
	assert.Equal(t, true, video["roomJoin"])
	assert.Nil(t, video["roomAdmin"], "client token must not grant room admin")
}

func TestGenerateAgentToken(t *testing.T) {
	config := &LiveKitConfig{
		URL:       "wss://test.livekit.cloud",
		APIKey:    "APItestKey",
		APISecret: "testSecretThatIsLongEnough1234",
	}

	issuedAt := time.Now().Unix()
	token, err := generateAgentToken(config, "voice-test-room")
	require.NoError(t, err)
	assert.NotEmpty(t, token)

	claims := decodeJWTClaims(t, token)
	assert.Equal(t, "APItestKey", claims["iss"])
	assert.Equal(t, "voice-agent", claims["sub"])
	assertJWTExpiryWithin(t, claims, issuedAt+14*60, issuedAt+16*60)

	video, ok := claims["video"].(map[string]any)
	require.True(t, ok, "video grant missing")
	assert.Equal(t, "voice-test-room", video["room"])
	assert.Equal(t, true, video["roomJoin"])
	assert.Equal(t, true, video["roomAdmin"])
}

func decodeJWTClaims(t *testing.T, token string) map[string]any {
	t.Helper()
	parts := splitByDot(token)
	require.Equal(t, 3, len(parts), "should be a valid JWT with 3 parts")
	payload, err := base64.RawURLEncoding.DecodeString(parts[1])
	require.NoError(t, err)
	var claims map[string]any
	require.NoError(t, json.Unmarshal(payload, &claims))
	return claims
}

func assertJWTExpiryWithin(t *testing.T, claims map[string]any, minUnix, maxUnix int64) {
	t.Helper()
	exp, ok := claims["exp"].(float64)
	require.True(t, ok, "exp claim missing")
	assert.GreaterOrEqual(t, int64(exp), minUnix)
	assert.LessOrEqual(t, int64(exp), maxUnix)
}

func splitByDot(s string) []string {
	var parts []string
	current := ""
	for _, c := range s {
		if c == '.' {
			parts = append(parts, current)
			current = ""
		} else {
			current += string(c)
		}
	}
	if current != "" {
		parts = append(parts, current)
	}
	return parts
}

// --- Voice Availability Error Tests ---

func TestNewVoiceError(t *testing.T) {
	err := newVoiceError(VoiceNotEnabled, "Voice not available", false)
	assert.Equal(t, VoiceNotEnabled, err.Code)
	assert.Equal(t, "Voice not available", err.Message)
	assert.False(t, err.Recoverable)
	assert.Nil(t, err.RetryAfter)
	assert.Nil(t, err.HandoffOptions)
}

func TestVoiceErrorWithHandoffOptions(t *testing.T) {
	options := []HandoffOption{
		{Type: "reception", Label: "Contact Reception", Action: "navigate:/reception"},
	}
	err := newVoiceError(VoiceUnavailable, "Service down", true).withHandoffOptions(options)
	assert.Equal(t, options, err.HandoffOptions)
}

func TestVoiceErrorWithRetryAfter(t *testing.T) {
	err := newVoiceError(VoiceUnavailable, "Rate limited", true).withRetryAfter(30)
	assert.NotNil(t, err.RetryAfter)
	assert.Equal(t, 30, *err.RetryAfter)
}

func TestStandardHandoffOptions(t *testing.T) {
	options := standardHandoffOptions()
	assert.Len(t, options, 2)
	assert.Equal(t, "reception", options[0].Type)
	assert.Equal(t, "emergency", options[1].Type)
}

func TestCreateVoiceToken_NoLiveKitConfig(t *testing.T) {
	service := &Service{
		livekitConfig: nil,
		featureFlags:  FeatureFlags{},
	}

	identity := &Identity{
		TenantID: "e62c5952-b470-47a2-a982-f107f1dd0ca0",
		UserID:   "patient-123",
	}

	response, voiceErr, internalErr := service.createVoiceToken(context.Background(), identity, &VoiceTokenRequest{ConsentGiven: true})

	assert.Nil(t, response)
	assert.Nil(t, internalErr)
	assert.NotNil(t, voiceErr)
	assert.Equal(t, VoiceUnavailable, voiceErr.Code)
	assert.True(t, voiceErr.Recoverable)
	assert.NotNil(t, voiceErr.HandoffOptions)
}

func TestCreateVoiceToken_InvalidTenant(t *testing.T) {
	service := &Service{
		livekitConfig: &LiveKitConfig{
			URL:       "wss://test.livekit.cloud",
			APIKey:    "test",
			APISecret: "test",
		},
	}

	identity := &Identity{
		TenantID: "invalid-uuid",
		UserID:   "patient-123",
	}

	response, voiceErr, internalErr := service.createVoiceToken(context.Background(), identity, &VoiceTokenRequest{ConsentGiven: true})

	assert.Nil(t, response)
	assert.Nil(t, internalErr)
	assert.NotNil(t, voiceErr)
	assert.Equal(t, AuthRequired, voiceErr.Code)
	assert.False(t, voiceErr.Recoverable)
}

// --- Voice Pipeline Tests ---

func TestClassifyIntentDeterministic(t *testing.T) {
	tests := []struct {
		transcript string
		expected   string
	}{
		{"Hello doctor", "greeting"},
		{"I want to book an appointment", "book_appointment"},
		{"Cancel my appointment", "cancel_appointment"},
		{"When is the doctor available?", "check_slots"},
		{"I have a headache and fever", "triage"},
		{"Goodbye, thank you", "farewell"},
		{"What are your visiting hours?", "general_query"},
		{"Namaste ji", "greeting"},
		{"Dhanyavaad", "farewell"},
	}

	for _, tt := range tests {
		t.Run(tt.transcript, func(t *testing.T) {
			intent := classifyIntentDeterministic(tt.transcript)
			assert.Equal(t, tt.expected, intent)
		})
	}
}

func TestParseIntentResponse_ValidJSON(t *testing.T) {
	input := `{"intent": "book_appointment", "entities": {"doctor": "Dr. Sharma", "department": "cardiology"}}`
	intent, entities, err := parseIntentResponse(input)

	require.NoError(t, err)
	assert.Equal(t, "book_appointment", intent)
	assert.Equal(t, "Dr. Sharma", entities["doctor"])
	assert.Equal(t, "cardiology", entities["department"])
}

func TestParseIntentResponse_WithMarkdownFences(t *testing.T) {
	input := "```json\n{\"intent\": \"triage\", \"entities\": {\"symptoms\": \"headache, fever\"}}\n```"
	intent, entities, err := parseIntentResponse(input)

	require.NoError(t, err)
	assert.Equal(t, "triage", intent)
	assert.Equal(t, "headache, fever", entities["symptoms"])
}

func TestParseIntentResponse_InvalidJSON(t *testing.T) {
	intent, entities, err := parseIntentResponse("not json at all")

	assert.Error(t, err)
	assert.Equal(t, "general_query", intent)
	assert.Empty(t, entities)
}

func TestParseIntentResponse_EmptyIntent(t *testing.T) {
	intent, _, err := parseIntentResponse(`{"intent": "", "entities": {}}`)
	require.NoError(t, err)
	assert.Equal(t, "general_query", intent)
}

func TestVoiceFlowPipeline_FallbackResponses(t *testing.T) {
	pipeline := NewVoiceFlowPipeline(nil, nil, nil) // nil runtime = deterministic

	tests := []struct {
		intent   string
		contains string
	}{
		{"greeting", "Welcome"},
		{"farewell", "good day"},
		{"check_slots", "department"},
		{"triage", "symptoms"},
		{"book_appointment", "appointment"},
		{"general_query", "help"},
	}

	for _, tt := range tests {
		t.Run(tt.intent, func(t *testing.T) {
			state := &VoicePipelineState{Intent: tt.intent}
			response := pipeline.fallbackResponse(state)
			assert.Contains(t, response, tt.contains)
		})
	}
}

func TestVoiceFlowPipeline_ProcessWithDeterministicRuntime(t *testing.T) {
	pipeline := NewVoiceFlowPipeline(nil, NewTriageEngine(), nil) // nil runtime = fallback

	state := &VoicePipelineState{
		SessionID: uuid.New(),
		TenantID:  uuid.New(),
		UserID:    "patient-1",
		Language:  "en-IN",
		Turns:     []Turn{},
	}

	response, err := pipeline.Process(context.Background(), state, "Hello doctor")
	require.NoError(t, err)
	assert.NotEmpty(t, response)
	assert.Equal(t, "greeting", state.Intent)
	assert.Len(t, state.Turns, 2) // user + assistant
}

func TestVoiceFlowPipeline_TriageIntent(t *testing.T) {
	pipeline := NewVoiceFlowPipeline(nil, NewTriageEngine(), nil)

	state := &VoicePipelineState{
		SessionID: uuid.New(),
		TenantID:  uuid.New(),
		UserID:    "patient-1",
		Language:  "en-IN",
		Turns:     []Turn{},
	}

	response, err := pipeline.Process(context.Background(), state, "I have a bad headache and fever")
	require.NoError(t, err)
	assert.NotEmpty(t, response)
	assert.Equal(t, "triage", state.Intent)
}

// --- WAV/PCM Helper Tests ---

func TestBuildWAV_ValidFormat(t *testing.T) {
	pcmData := []byte{0x01, 0x00, 0x02, 0x00}
	wav := buildWAV(pcmData, 16000, 1)

	assert.True(t, len(wav) >= 44+4, "WAV should have header + data")
	assert.Equal(t, "RIFF", string(wav[:4]))
	assert.Equal(t, "WAVE", string(wav[8:12]))
}

func TestBuildWAV_RoundTrip(t *testing.T) {
	pcmData := []byte{0x01, 0x00, 0x02, 0x00, 0x03, 0x00}
	wav := buildWAV(pcmData, 16000, 1)

	extracted := extractPCMFromWAV(wav)
	assert.Equal(t, pcmData, extracted)
}

func TestExtractPCMFromWAV_RawPCM(t *testing.T) {
	raw := []byte{0x01, 0x02, 0x03}
	result := extractPCMFromWAV(raw)
	assert.Equal(t, raw, result)
}

// --- LiveKit Agent Tests ---

func TestLiveKitAgent_ActiveRoomCount(t *testing.T) {
	agent := NewLiveKitAgent(
		&LiveKitConfig{URL: "wss://test", APIKey: "k", APISecret: "s"},
		newFakeVoiceSessionManager(),
		&fakeVoiceTranscriber{},
		&fakeVoiceSynthesizer{},
		NewVoiceFlowPipeline(nil, nil, nil),
		noopLiveKitMetrics{},
	)

	assert.Equal(t, 0, agent.ActiveRoomCount())
}

func TestLiveKitAgent_Shutdown(t *testing.T) {
	agent := NewLiveKitAgent(
		&LiveKitConfig{URL: "wss://test", APIKey: "k", APISecret: "s"},
		newFakeVoiceSessionManager(),
		&fakeVoiceTranscriber{},
		&fakeVoiceSynthesizer{},
		NewVoiceFlowPipeline(nil, nil, nil),
		noopLiveKitMetrics{},
	)

	// Manually add a fake room
	_, cancel := context.WithCancel(context.Background())
	agent.mu.Lock()
	agent.activeRooms["test-room"] = cancel
	agent.mu.Unlock()

	assert.Equal(t, 1, agent.ActiveRoomCount())

	agent.Shutdown()
	assert.Equal(t, 0, agent.ActiveRoomCount())
}

func TestLiveKitAgent_Transcribe(t *testing.T) {
	transcriber := &fakeVoiceTranscriber{
		result: STTResult{
			Transcript: "book appointment with Dr Sharma",
			Language:   "en-IN",
			Confidence: 0.95,
			IsFinal:    true,
		},
	}

	agent := NewLiveKitAgent(
		&LiveKitConfig{URL: "wss://test", APIKey: "k", APISecret: "s"},
		newFakeVoiceSessionManager(),
		transcriber,
		&fakeVoiceSynthesizer{},
		NewVoiceFlowPipeline(nil, nil, nil),
		noopLiveKitMetrics{},
	)

	transcript, lang, err := agent.transcribe(context.Background(), []byte("fake-wav-data"))
	require.NoError(t, err)
	assert.Equal(t, "book appointment with Dr Sharma", transcript)
	assert.Equal(t, "en-IN", lang)
}

func TestLiveKitAgent_HandleUtterance(t *testing.T) {
	sessionManager := newFakeVoiceSessionManager()
	transcriber := &fakeVoiceTranscriber{
		result: STTResult{
			Transcript: "Hello doctor",
			Language:   "en-IN",
			Confidence: 0.9,
			IsFinal:    true,
		},
	}
	synthesizer := &fakeVoiceSynthesizer{
		audio: [][]byte{[]byte("tts-output")},
	}

	agent := NewLiveKitAgent(
		&LiveKitConfig{URL: "wss://test", APIKey: "k", APISecret: "s"},
		sessionManager,
		transcriber,
		synthesizer,
		NewVoiceFlowPipeline(nil, nil, nil),
		noopLiveKitMetrics{},
	)

	session := &VoiceSession{
		SessionID: uuid.New(),
		TenantID:  uuid.New(),
		UserID:    "patient-1",
	}
	sessionManager.sessions[session.SessionID] = session

	state := &VoicePipelineState{
		SessionID: session.SessionID,
		TenantID:  session.TenantID,
		UserID:    session.UserID,
		Language:  "en-IN",
	}

	// handleUtterance processes audio through the full pipeline
	agent.handleUtterance(context.Background(), []byte("wav-data"), session, state, &noopFallback{})

	// Verify language was set
	sessionManager.mu.Lock()
	assert.Equal(t, "en-IN", sessionManager.language)
	sessionManager.mu.Unlock()

	// Verify TTS was called
	synthesizer.mu.Lock()
	assert.NotEmpty(t, synthesizer.texts, "TTS should have been called with response text")
	synthesizer.mu.Unlock()
}

// --- Pipeline State Tests ---

func TestVoicePipelineState_TurnTrimming(t *testing.T) {
	pipeline := NewVoiceFlowPipeline(nil, nil, nil)

	state := &VoicePipelineState{
		SessionID: uuid.New(),
		TenantID:  uuid.New(),
		UserID:    "patient-1",
		Language:  "en-IN",
		Turns:     make([]Turn, 0),
	}

	// Process enough utterances to exceed 10 turns
	for i := 0; i < 8; i++ {
		_, err := pipeline.Process(context.Background(), state, "test message")
		require.NoError(t, err)
	}

	// Each Process adds 2 turns (user + assistant), so 8 * 2 = 16 but trimmed to 10
	assert.LessOrEqual(t, len(state.Turns), 10, "turns should be trimmed to 10")
}

func TestVoiceAgentSystemPrompt(t *testing.T) {
	prompt := voiceAgentSystemPrompt()
	assert.Contains(t, prompt, "Khanect Health")
	assert.Contains(t, prompt, "voice")
	assert.Contains(t, prompt, "SHORT")
}

// --- Inactivity Timer Test ---

func TestProcessAudioLoop_InactivityTimeout(t *testing.T) {
	sessionManager := newFakeVoiceSessionManager()
	agent := NewLiveKitAgent(
		&LiveKitConfig{URL: "wss://test", APIKey: "k", APISecret: "s"},
		sessionManager,
		&fakeVoiceTranscriber{},
		&fakeVoiceSynthesizer{},
		NewVoiceFlowPipeline(nil, nil, nil),
		noopLiveKitMetrics{},
	)

	session := &VoiceSession{
		SessionID: uuid.New(),
		TenantID:  uuid.New(),
		UserID:    "patient-1",
	}
	sessionManager.sessions[session.SessionID] = session

	state := &VoicePipelineState{
		SessionID: session.SessionID,
		TenantID:  session.TenantID,
		UserID:    session.UserID,
		Language:  "en-IN",
	}

	audioCh := make(chan []byte, 1)
	// Use a very short inactivity timer for testing
	inactivityTimer := time.NewTimer(50 * time.Millisecond)

	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	done := make(chan struct{})
	go func() {
		agent.processAudioLoop(ctx, audioCh, session, state, inactivityTimer, &noopFallback{})
		close(done)
	}()

	select {
	case <-done:
		// Expected: loop exited due to inactivity timeout
	case <-time.After(2 * time.Second):
		t.Fatal("processAudioLoop did not exit on inactivity timeout")
	}

	sessionManager.mu.Lock()
	assert.Greater(t, sessionManager.cleanupCalls, 0, "session should be cleaned up on timeout")
	assert.Contains(t, sessionManager.cleanupReasons, "inactivity_timeout")
	sessionManager.mu.Unlock()
}

// --- Voice Availability Integration Tests ---

func TestVoiceTokenErrorResponseStructure(t *testing.T) {
	// Test that error responses have the correct structure for client parsing
	payload := VoiceErrorPayload{
		Code:        VoiceNotEnabled,
		Message:     "Voice not enabled for tenant",
		Recoverable: false,
		HandoffOptions: []HandoffOption{
			{Type: "reception", Label: "Contact Reception", Action: "navigate:/reception"},
		},
	}

	response := VoiceTokenErrorResponse{Error: payload}

	// Verify structure can be serialized
	data, err := json.Marshal(response)
	require.NoError(t, err)

	// Verify structure can be deserialized
	var parsed VoiceTokenErrorResponse
	err = json.Unmarshal(data, &parsed)
	require.NoError(t, err)

	assert.Equal(t, VoiceNotEnabled, parsed.Error.Code)
	assert.Equal(t, "Voice not enabled for tenant", parsed.Error.Message)
	assert.False(t, parsed.Error.Recoverable)
	assert.Len(t, parsed.Error.HandoffOptions, 1)
	assert.Equal(t, "reception", parsed.Error.HandoffOptions[0].Type)
}

func TestVoiceAvailabilityCodesAreDistinct(t *testing.T) {
	codes := []VoiceAvailabilityCode{
		VoiceNotEnabled,
		VoiceUnavailable,
		ReconnectRequired,
		HandoffRequired,
		AuthRequired,
		RateLimited,
		UnknownError,
	}

	// Verify all codes are unique
	seen := make(map[VoiceAvailabilityCode]bool)
	for _, code := range codes {
		assert.False(t, seen[code], "code %s should be unique", code)
		seen[code] = true
	}
}

func TestServiceIsVoiceEnabledForTenant_DisabledViaFeatureFlag(t *testing.T) {
	service := &Service{
		livekitConfig: &LiveKitConfig{
			URL:       "wss://test",
			APIKey:    "key",
			APISecret: "secret",
		},
		featureFlags: FeatureFlags{VoiceEnabled: false},
	}

	// With VoiceEnabled false, should be disabled even if livekitConfig is present
	assert.False(t, service.isVoiceEnabledForTenant("any-tenant"))
}

func TestServiceIsVoiceEnabledForTenant_WithNilLiveKitConfig(t *testing.T) {
	service := &Service{
		livekitConfig: nil,
		featureFlags:  FeatureFlags{VoiceEnabled: true},
	}

	// Without livekitConfig, should be disabled even if VoiceEnabled is true
	assert.False(t, service.isVoiceEnabledForTenant("any-tenant"))
}

func TestServiceIsVoiceEnabledForTenant_Enabled(t *testing.T) {
	service := &Service{
		livekitConfig: &LiveKitConfig{
			URL:       "wss://test",
			APIKey:    "key",
			APISecret: "secret",
		},
		featureFlags: FeatureFlags{VoiceEnabled: true},
	}

	// With both VoiceEnabled true and livekitConfig present, should be enabled
	assert.True(t, service.isVoiceEnabledForTenant("any-tenant"))
}
