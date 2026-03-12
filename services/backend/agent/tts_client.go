// Package agent provides Sarvam AI integration for text-to-speech services.
//
// Environment Variables:
//   - SARVAM_TTS_API_KEY: API key for Sarvam TTS service
//   - SARVAM_TTS_MODEL: Model to use (default: bulbul:v3)
//   - SARVAM_TTS_DEFAULT_LANGUAGE: Default language code (default: en-IN)
//   - SARVAM_TTS_DEFAULT_SPEAKER: Default speaker style (default: default)
//   - SARVAM_TTS_DEFAULT_PACE: Default speech pace (default: medium)
//   - SARVAM_TTS_DEFAULT_TEMPERATURE: Default temperature (default: 0.5)
//   - SARVAM_TTS_SAMPLE_RATE: Sample rate in Hz (default: 16000)
//   - AI_PROVIDER_MODE: Set to "mock" for mock mode
//
// Supported Languages (BCP-47 format):
//   - en-IN: English (India)
//   - hi-IN: Hindi
//   - te-IN: Telugu (P0)
//   - ta-IN: Tamil (P1)
//   - kn-IN: Kannada (P1)
//   - ur-IN: Urdu (P1)
//
// Speaker Styles:
//   - default: Balanced voice
//   - friendly: Warm, conversational tone
//   - professional: Formal, authoritative tone
//
// Pace Options:
//   - slow: Deliberate speech
//   - medium: Natural pace
//   - fast: Quick delivery
package agent

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gorilla/websocket"
	"github.com/sony/gobreaker"
)

// TTSLanguage represents the language codes supported by Sarvam TTS
type TTSLanguage string

const (
	// TTSLanguageEnglish represents English (India)
	TTSLanguageEnglish TTSLanguage = "en-IN"
	// TTSLanguageHindi represents Hindi
	TTSLanguageHindi TTSLanguage = "hi-IN"
	// TTSLanguageTelugu represents Telugu
	TTSLanguageTelugu TTSLanguage = "te-IN"
	// TTSLanguageUrdu represents Urdu
	TTSLanguageUrdu TTSLanguage = "ur-IN"
	// TTSLanguageTamil represents Tamil
	TTSLanguageTamil TTSLanguage = "ta-IN"
	// TTSLanguageKannada represents Kannada
	TTSLanguageKannada TTSLanguage = "kn-IN"
	// TTSLanguageMalayalam represents Malayalam
	TTSLanguageMalayalam TTSLanguage = "ml-IN"
	// TTSLanguageMarathi represents Marathi
	TTSLanguageMarathi TTSLanguage = "mr-IN"
	// TTSLanguageGujarati represents Gujarati
	TTSLanguageGujarati TTSLanguage = "gu-IN"
	// TTSLanguagePunjabi represents Punjabi
	TTSLanguagePunjabi TTSLanguage = "pa-IN"
	// TTSLanguageBengali represents Bengali
	TTSLanguageBengali TTSLanguage = "bn-IN"
)

// TTSConfig holds configuration for the TTS client
type TTSConfig struct {
	APIKey              string
	Model               string
	Language            TTSLanguage
	Speaker             string
	Pace                string
	Temperature         float64
	SampleRate          int
	EnablePreprocessing bool
	MockMode            bool
}

// TTSResult represents the result of a text-to-speech synthesis
type TTSResult struct {
	Audio      []byte      // WAV format audio data
	Language   TTSLanguage // Language used for synthesis
	DurationMs int         // Estimated duration in milliseconds
	Error      error       `json:"-"` // Internal error (not serialized)
}

// TTSStreamHandler is the interface for handling TTS stream events
type TTSStreamHandler interface {
	OnAudioChunk(chunk []byte)
	OnComplete()
	OnError(err error)
}

// ttsRequest represents the WebSocket request message to Sarvam TTS API
type ttsRequest struct {
	Text        string  `json:"text"`
	Language    string  `json:"language"`
	Speaker     string  `json:"speaker"`
	Pace        string  `json:"pace"`
	Temperature float64 `json:"temperature"`
	SampleRate  int     `json:"sample_rate"`
}

// ttsResponse represents the WebSocket response message from Sarvam TTS API
type ttsResponse struct {
	Audio    string `json:"audio"`     // base64 encoded WAV
	Language string `json:"language"`
	Done     bool   `json:"done"`
	Error    string `json:"error,omitempty"`
}

// TTSClient handles Sarvam TTS WebSocket communication
type TTSClient struct {
	config   TTSConfig
	breaker  *gobreaker.CircuitBreaker
	dialer   *websocket.Dialer
	baseURL  string
	mockMode bool
}

// DefaultTTSConfig returns a TTSConfig with sensible defaults
func DefaultTTSConfig() TTSConfig {
	return TTSConfig{
		Model:               "bulbul:v3",
		Language:            TTSLanguageEnglish,
		Speaker:             "default",
		Pace:                "medium",
		Temperature:         0.5,
		SampleRate:          16000,
		EnablePreprocessing: true,
		MockMode:            IsMockMode(),
	}
}

// Validate checks if the TTS configuration is valid
func (c TTSConfig) Validate() error {
	if !c.MockMode && c.APIKey == "" {
		return errors.New("APIKey is required when not in mock mode")
	}

	// Validate sample rate
	validSampleRates := []int{8000, 16000, 22050, 24000}
	validRate := false
	for _, rate := range validSampleRates {
		if c.SampleRate == rate {
			validRate = true
			break
		}
	}
	if !validRate {
		return fmt.Errorf("invalid SampleRate: %d, must be one of %v", c.SampleRate, validSampleRates)
	}

	// Validate temperature
	if c.Temperature < 0.0 || c.Temperature > 1.0 {
		return fmt.Errorf("invalid Temperature: %f, must be between 0.0 and 1.0", c.Temperature)
	}

	// Validate language
	switch c.Language {
	case TTSLanguageEnglish, TTSLanguageHindi, TTSLanguageTelugu,
		TTSLanguageUrdu, TTSLanguageTamil, TTSLanguageKannada:
		// Valid
	default:
		return fmt.Errorf("unsupported language: %s", c.Language)
	}

	// Validate speaker
	validSpeakers := []string{"default", "friendly", "professional"}
	validSpeaker := false
	for _, s := range validSpeakers {
		if c.Speaker == s {
			validSpeaker = true
			break
		}
	}
	if !validSpeaker {
		return fmt.Errorf("invalid Speaker: %s, must be one of %v", c.Speaker, validSpeakers)
	}

	// Validate pace
	validPaces := []string{"slow", "medium", "fast"}
	validPace := false
	for _, p := range validPaces {
		if c.Pace == p {
			validPace = true
			break
		}
	}
	if !validPace {
		return fmt.Errorf("invalid Pace: %s, must be one of %v", c.Pace, validPaces)
	}

	return nil
}

// LoadTTSConfigFromEnv loads TTS configuration from environment variables
func LoadTTSConfigFromEnv() TTSConfig {
	cfg := DefaultTTSConfig()

	if val := os.Getenv("SARVAM_TTS_API_KEY"); val != "" {
		cfg.APIKey = val
	}

	if val := os.Getenv("SARVAM_TTS_MODEL"); val != "" {
		cfg.Model = val
	}

	if val := os.Getenv("SARVAM_TTS_DEFAULT_LANGUAGE"); val != "" {
		cfg.Language = TTSLanguage(val)
	}

	if val := os.Getenv("SARVAM_TTS_DEFAULT_SPEAKER"); val != "" {
		cfg.Speaker = val
	}

	if val := os.Getenv("SARVAM_TTS_DEFAULT_PACE"); val != "" {
		cfg.Pace = val
	}

	if val := os.Getenv("SARVAM_TTS_DEFAULT_TEMPERATURE"); val != "" {
		if temp, err := strconv.ParseFloat(val, 64); err == nil {
			cfg.Temperature = temp
		}
	}

	if val := os.Getenv("SARVAM_TTS_SAMPLE_RATE"); val != "" {
		if rate, err := strconv.Atoi(val); err == nil {
			cfg.SampleRate = rate
		}
	}

	if val := os.Getenv("SARVAM_TTS_ENABLE_PREPROCESSING"); val != "" {
		cfg.EnablePreprocessing = strings.EqualFold(val, "true")
	}

	cfg.MockMode = IsMockMode()

	return cfg
}

// NewTTSClient creates a new TTS client
func NewTTSClient(config TTSConfig, breaker *gobreaker.CircuitBreaker) *TTSClient {
	return &TTSClient{
		config:   config,
		breaker:  breaker,
		mockMode: config.MockMode,
		dialer: &websocket.Dialer{
			HandshakeTimeout: 10 * time.Second,
			ReadBufferSize:   32 * 1024,
			WriteBufferSize:  32 * 1024,
		},
		baseURL: "wss://api.sarvam.ai/text-to-speech/ws",
	}
}

// Connect establishes a WebSocket connection to the Sarvam TTS API
func (c *TTSClient) Connect() (*websocket.Conn, error) {
	headers := http.Header{
		"api-subscription-key": []string{c.config.APIKey},
	}

	conn, resp, err := c.dialer.Dial(c.baseURL, headers)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to WebSocket: %w", err)
	}

	if resp.StatusCode != http.StatusSwitchingProtocols {
		return nil, fmt.Errorf("unexpected status code: %d", resp.StatusCode)
	}

	return conn, nil
}

// Synthesize converts text to speech using the Sarvam TTS API
func (c *TTSClient) Synthesize(ctx context.Context, text string, handler TTSStreamHandler) error {
	if c.mockMode {
		return c.synthesizeMock(ctx, text, handler)
	}

	// Use circuit breaker with fallback
	_, err := ExecuteWithFallback(c.breaker,
		func() (interface{}, error) {
			return nil, c.synthesizeInternal(ctx, text, handler)
		},
		func() (interface{}, error) {
			return nil, c.synthesizeMock(ctx, text, handler)
		},
	)

	return err
}

// synthesizeInternal implements the actual WebSocket synthesis
func (c *TTSClient) synthesizeInternal(ctx context.Context, text string, handler TTSStreamHandler) error {
	conn, err := c.Connect()
	if err != nil {
		if handler != nil {
			handler.OnError(err)
		}
		return err
	}
	defer conn.Close()

	// Send synthesis request
	req := ttsRequest{
		Text:        text,
		Language:    string(c.config.Language),
		Speaker:     c.config.Speaker,
		Pace:        c.config.Pace,
		Temperature: c.config.Temperature,
		SampleRate:  c.config.SampleRate,
	}

	if err := conn.WriteJSON(req); err != nil {
		err = fmt.Errorf("failed to send synthesis request: %w", err)
		if handler != nil {
			handler.OnError(err)
		}
		return err
	}

	// Read audio chunks
	for {
		select {
		case <-ctx.Done():
			if handler != nil {
				handler.OnError(ctx.Err())
			}
			return ctx.Err()
		default:
		}

		_, message, err := conn.ReadMessage()
		if err != nil {
			if handler != nil {
				handler.OnError(fmt.Errorf("websocket read error: %w", err))
			}
			return fmt.Errorf("websocket read error: %w", err)
		}

		var resp ttsResponse
		if err := json.Unmarshal(message, &resp); err != nil {
			// Try to handle as string error message
			if handler != nil {
				handler.OnError(fmt.Errorf("failed to parse response: %w", err))
			}
			continue
		}

		// Check for API error
		if resp.Error != "" {
			err := classifyTTSError(resp.Error)
			if handler != nil {
				handler.OnError(err)
			}
			return err
		}

		// Decode and deliver audio chunk
		if resp.Audio != "" {
			audioData, err := decodeBase64Audio(resp.Audio)
			if err != nil {
				if handler != nil {
					handler.OnError(fmt.Errorf("failed to decode audio: %w", err))
				}
				continue
			}

			if handler != nil {
				handler.OnAudioChunk(audioData)
			}
		}

		// Check if synthesis is complete
		if resp.Done {
			if handler != nil {
				handler.OnComplete()
			}
			return nil
		}
	}
}

// decodeBase64Audio decodes base64 encoded audio data
func decodeBase64Audio(encoded string) ([]byte, error) {
	data, err := base64.StdEncoding.DecodeString(encoded)
	if err != nil {
		return nil, fmt.Errorf("base64 decode failed: %w", err)
	}
	return data, nil
}

// classifyTTSError classifies TTS errors into client vs server errors
func classifyTTSError(errMsg string) error {
	lowerMsg := strings.ToLower(errMsg)

	// Client errors (4xx) - don't count toward circuit breaker
	if strings.Contains(lowerMsg, "invalid") ||
		strings.Contains(lowerMsg, "bad request") ||
		strings.Contains(lowerMsg, "unauthorized") ||
		strings.Contains(lowerMsg, "forbidden") ||
		strings.Contains(lowerMsg, "not found") ||
		strings.Contains(lowerMsg, "rate limit") {
		return ClientError{Message: errMsg, Code: 400}
	}

	// Server errors (5xx) - count toward circuit breaker
	return ServerError{Message: errMsg, Code: 500}
}

// synthesizeMock provides mock TTS for testing and fallback
func (c *TTSClient) synthesizeMock(ctx context.Context, text string, handler TTSStreamHandler) error {
	// Simulate network delay
	select {
	case <-time.After(200 * time.Millisecond):
	case <-ctx.Done():
		if handler != nil {
			handler.OnError(ctx.Err())
		}
		return ctx.Err()
	}

	// Generate simple WAV audio (silence) based on text length
	audioData := generateMockWAV(len(text), c.config.SampleRate)

	if handler != nil {
		handler.OnAudioChunk(audioData)
		handler.OnComplete()
	}

	return nil
}

// generateMockWAV generates a simple silent WAV file for mock mode
func generateMockWAV(textLength int, sampleRate int) []byte {
	// Generate ~1 second of audio per 20 characters
	durationMs := (textLength / 20) * 1000
	if durationMs < 1000 {
		durationMs = 1000
	}
	if durationMs > 10000 {
		durationMs = 10000
	}

	numSamples := (durationMs * sampleRate) / 1000
	dataSize := numSamples * 2 // 16-bit samples

	wav := make([]byte, 44+dataSize)

	// RIFF header
	copy(wav[0:4], "RIFF")
	writeUint32(wav[4:8], uint32(36+dataSize))
	copy(wav[8:12], "WAVE")

	// fmt chunk
	copy(wav[12:16], "fmt ")
	writeUint32(wav[16:20], 16)
	writeUint16(wav[20:22], 1) // PCM
	writeUint16(wav[22:24], 1) // Mono
	writeUint32(wav[24:28], uint32(sampleRate))
	writeUint32(wav[28:32], uint32(sampleRate*2))
	writeUint16(wav[32:34], 2)
	writeUint16(wav[34:36], 16)

	// data chunk
	copy(wav[36:40], "data")
	writeUint32(wav[40:44], uint32(dataSize))

	// PCM data (silence - already zero-initialized)

	return wav
}

func writeUint16(b []byte, v uint16) {
	b[0] = byte(v)
	b[1] = byte(v >> 8)
}

func writeUint32(b []byte, v uint32) {
	b[0] = byte(v)
	b[1] = byte(v >> 8)
	b[2] = byte(v >> 16)
	b[3] = byte(v >> 24)
}

// MockTTSClient provides a mock TTS client for testing
type MockTTSClient struct {
	config    TTSConfig
	responses map[string][]byte
	delay     time.Duration
}

// NewMockTTSClient creates a new mock TTS client with predefined responses
func NewMockTTSClient(cfg TTSConfig) *MockTTSClient {
	client := &MockTTSClient{
		config:    cfg,
		responses: make(map[string][]byte),
		delay:     200 * time.Millisecond,
	}

	// Pre-generate responses for common phrases
	client.responses["Hello! How can I help you today?"] = generateMockWAV(30, cfg.SampleRate)
	client.responses["I understand you want to book an appointment."] = generateMockWAV(40, cfg.SampleRate)
	client.responses["Let me check available slots for you."] = generateMockWAV(35, cfg.SampleRate)
	client.responses["Your appointment has been confirmed."] = generateMockWAV(32, cfg.SampleRate)
	client.responses["Is there anything else I can help you with?"] = generateMockWAV(38, cfg.SampleRate)
	client.responses["Goodbye! Take care."] = generateMockWAV(20, cfg.SampleRate)
	client.responses["नमस्ते! मैं आपकी कैसे मदद कर सकता हूं?"] = generateMockWAV(35, cfg.SampleRate)
	client.responses["నమస్కారం! నేను మీకు ఎలా సహాయం చేయగలను?"] = generateMockWAV(40, cfg.SampleRate)

	return client
}

// SetDelay sets the simulated network delay
func (m *MockTTSClient) SetDelay(delay time.Duration) {
	m.delay = delay
}

// Synthesize implements mock TTS synthesis
func (m *MockTTSClient) Synthesize(ctx context.Context, text string, handler TTSStreamHandler) error {
	// Simulate network delay
	select {
	case <-time.After(m.delay):
	case <-ctx.Done():
		if handler != nil {
			handler.OnError(ctx.Err())
		}
		return ctx.Err()
	}

	// Look up pre-recorded response or generate new one
	audioData, exists := m.responses[text]
	if !exists {
		audioData = generateMockWAV(len(text), m.config.SampleRate)
	}

	if handler != nil {
		handler.OnAudioChunk(audioData)
		handler.OnComplete()
	}

	return nil
}

// init function to wire up the mock fallback
func init() {
	// Wire up the mock TTS fallback
	MockTTSFallback = func() ([]byte, error) {
		mockClient := NewMockTTSClient(DefaultTTSConfig())
		var result []byte
		handler := &mockTTSHandler{
			onAudioChunk: func(chunk []byte) {
				result = chunk
			},
			onComplete: func() {},
			onError: func(err error) {},
		}
		err := mockClient.Synthesize(context.Background(), "Hello! How can I help you today?", handler)
		return result, err
	}
}

type mockTTSHandler struct {
	onAudioChunk func(chunk []byte)
	onComplete   func()
	onError      func(err error)
}

func (h *mockTTSHandler) OnAudioChunk(chunk []byte) {
	if h.onAudioChunk != nil {
		h.onAudioChunk(chunk)
	}
}

func (h *mockTTSHandler) OnComplete() {
	if h.onComplete != nil {
		h.onComplete()
	}
}

func (h *mockTTSHandler) OnError(err error) {
	if h.onError != nil {
		h.onError(err)
	}
}

// Ensure TTSClient implements the expected interface
var _ interface {
	Synthesize(ctx context.Context, text string, handler TTSStreamHandler) error
} = (*TTSClient)(nil)
