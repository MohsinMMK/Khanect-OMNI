// Package agent provides Sarvam AI integration for speech-to-text and text-to-speech services.
//
// Environment Variables:
//   - SARVAM_STT_API_KEY: API key for Sarvam STT service
//   - SARVAM_STT_MODEL: Model to use (default: saaras:v3)
//   - SARVAM_STT_DEFAULT_LANGUAGE: Default language code (default: en-IN)
//   - SARVAM_STT_SAMPLE_RATE: Sample rate in Hz (default: 16000)
//   - SARVAM_STT_DEFAULT_MODE: Default transcription mode (default: transcribe)
//   - SARVAM_STT_CONFIDENCE_THRESHOLD: Language detection threshold (default: 0.7)
//   - SARVAM_STT_HIGH_VAD_SENSITIVITY: Enable high VAD sensitivity (default: true)
//   - SARVAM_STT_ENABLE_PUNCTUATION: Enable automatic punctuation (default: true)
//   - AI_PROVIDER_MODE: Set to "mock" for mock mode
//
// Supported Languages (BCP-47 format):
//   - en-IN: English (India)
//   - hi-IN: Hindi
//   - te-IN: Telugu
//   - ta-IN: Tamil
//   - kn-IN: Kannada
//   - ur-IN: Urdu
//
// Transcription Modes:
//   - transcribe: Convert speech to text in the same language
//   - translate: Translate speech to English text
//   - verbatim: Transcribe with disfluencies (ums, ahs)
//   - translit: Transliterate to Latin script
//   - codemix: Handle mixed language speech
package agent

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/gorilla/websocket"
	"github.com/sony/gobreaker"
)

// STTMode represents the transcription mode for Sarvam STT API
type STTMode string

const (
	// STTModeTranscribe converts speech to text in the same language
	STTModeTranscribe STTMode = "transcribe"
	// STTModeTranslate translates speech to English text
	STTModeTranslate STTMode = "translate"
	// STTModeVerbatim transcribes with disfluencies (ums, ahs)
	STTModeVerbatim STTMode = "verbatim"
	// STTModeTranslit transliterates to Latin script
	STTModeTranslit STTMode = "translit"
	// STTModeCodemix handles mixed language speech
	STTModeCodemix STTMode = "codemix"
)

// STTConfig holds configuration for the STT client
type STTConfig struct {
	APIKey                     string
	Model                      string
	Mode                       STTMode
	LanguageCode               string
	SampleRate                 int
	HighVADSensitivity         bool
	EnableAutomaticPunctuation bool
	ConfidenceThreshold        float64
	MockMode                   bool
}

// STTResult represents a transcription result from Sarvam STT API
type STTResult struct {
	Transcript  string  `json:"transcript,omitempty"`
	IsFinal     bool    `json:"is_final,omitempty"`
	Language    string  `json:"language,omitempty"`
	Confidence  float64 `json:"confidence,omitempty"`
	SpeechStart bool    `json:"-"`
	SpeechEnd   bool    `json:"-"`
	Error       error   `json:"-"`
}

// STTStreamHandler is the interface for handling STT stream events
type STTStreamHandler interface {
	OnTranscript(result STTResult)
	OnError(err error)
	OnVAD(speechStart, speechEnd bool)
}

// LanguageDetectionResult represents the result of language detection
type LanguageDetectionResult struct {
	LanguageCode string
	Confidence   float64
	IsReliable   bool
}

// SupportedSTTLanguages contains all supported language codes in BCP-47 format
var SupportedSTTLanguages = []string{
	"en-IN", // English (India)
	"hi-IN", // Hindi
	"te-IN", // Telugu
	"ta-IN", // Tamil
	"kn-IN", // Kannada
	"ur-IN", // Urdu
}

// languageCodePattern matches BCP-47 language codes (e.g., "en-IN", "hi-IN")
var languageCodePattern = regexp.MustCompile(`(?i)^[a-z]{2}-[a-z]{2}$`)

// Validate checks if the STT configuration is valid
func (c STTConfig) Validate() error {
	if !c.MockMode && c.APIKey == "" {
		return errors.New("APIKey is required when not in mock mode")
	}

	if c.SampleRate != 8000 && c.SampleRate != 16000 {
		return fmt.Errorf("invalid SampleRate: %d, must be 8000 or 16000", c.SampleRate)
	}

	if c.LanguageCode != "" && !languageCodePattern.MatchString(c.LanguageCode) {
		return fmt.Errorf("invalid LanguageCode format: %s, expected BCP-47 format (e.g., en-IN)", c.LanguageCode)
	}

	return nil
}

// STTEnvConfig holds environment variable configuration for STT
type STTEnvConfig struct {
	APIKey                     string  `env:"SARVAM_STT_API_KEY"`
	Model                      string  `env:"SARVAM_STT_MODEL,default=saaras:v3"`
	DefaultLanguageCode        string  `env:"SARVAM_STT_DEFAULT_LANGUAGE,default=en-IN"`
	DefaultSampleRate          int     `env:"SARVAM_STT_SAMPLE_RATE,default=16000"`
	DefaultMode                string  `env:"SARVAM_STT_DEFAULT_MODE,default=transcribe"`
	ConfidenceThreshold        float64 `env:"SARVAM_STT_CONFIDENCE_THRESHOLD,default=0.7"`
	HighVADSensitivity         bool    `env:"SARVAM_STT_HIGH_VAD_SENSITIVITY,default=true"`
	EnableAutomaticPunctuation bool    `env:"SARVAM_STT_ENABLE_PUNCTUATION,default=true"`
}

// LoadSTTConfigFromEnv loads STT configuration from environment variables
func LoadSTTConfigFromEnv() (STTConfig, error) {
	sampleRate, _ := strconv.Atoi(getEnvOrDefault("SARVAM_STT_SAMPLE_RATE", "16000"))
	if sampleRate == 0 {
		sampleRate = 16000
	}

	confidenceThreshold, _ := strconv.ParseFloat(getEnvOrDefault("SARVAM_STT_CONFIDENCE_THRESHOLD", "0.7"), 64)
	if confidenceThreshold == 0 {
		confidenceThreshold = 0.7
	}

	highVAD := getEnvOrDefault("SARVAM_STT_HIGH_VAD_SENSITIVITY", "true") == "true"
	enablePunct := getEnvOrDefault("SARVAM_STT_ENABLE_PUNCTUATION", "true") == "true"

	mode := STTMode(getEnvOrDefault("SARVAM_STT_DEFAULT_MODE", string(STTModeTranscribe)))
	if mode == "" {
		mode = STTModeTranscribe
	}

	cfg := STTConfig{
		APIKey:                     os.Getenv("SARVAM_STT_API_KEY"),
		Model:                      getEnvOrDefault("SARVAM_STT_MODEL", "saaras:v3"),
		Mode:                       mode,
		LanguageCode:               getEnvOrDefault("SARVAM_STT_DEFAULT_LANGUAGE", "en-IN"),
		SampleRate:                 sampleRate,
		HighVADSensitivity:         highVAD,
		EnableAutomaticPunctuation: enablePunct,
		ConfidenceThreshold:        confidenceThreshold,
		MockMode:                   os.Getenv("AI_PROVIDER_MODE") == "mock",
	}

	return cfg, nil
}

func getEnvOrDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

// IsLanguageSupported checks if a language code is supported
func IsLanguageSupported(code string) bool {
	code = NormalizeLanguageCode(code)
	for _, lang := range SupportedSTTLanguages {
		if lang == code {
			return true
		}
	}
	return false
}

// NormalizeLanguageCode converts language codes to BCP-47 format
func NormalizeLanguageCode(code string) string {
	code = strings.TrimSpace(code)
	lowerCode := strings.ToLower(code)

	// Handle common 2-letter codes
	switch lowerCode {
	case "en":
		return "en-IN"
	case "hi":
		return "hi-IN"
	case "te":
		return "te-IN"
	case "ta":
		return "ta-IN"
	case "kn":
		return "kn-IN"
	case "ur":
		return "ur-IN"
	}

	// Already in BCP-47 format or similar
	if languageCodePattern.MatchString(lowerCode) {
		// Ensure country code is uppercase
		parts := strings.Split(lowerCode, "-")
		if len(parts) == 2 {
			return strings.ToLower(parts[0]) + "-" + strings.ToUpper(parts[1])
		}
	}

	return lowerCode
}

// ProcessLanguageDetection processes language detection with confidence threshold
func ProcessLanguageDetection(result STTResult, threshold float64) LanguageDetectionResult {
	return LanguageDetectionResult{
		LanguageCode: result.Language,
		Confidence:   result.Confidence,
		IsReliable:   result.Confidence >= threshold,
	}
}

// STTClient handles Sarvam STT WebSocket communication
type STTClient struct {
	config   STTConfig
	breaker  *gobreaker.CircuitBreaker
	dialer   *websocket.Dialer
	baseURL  string
	mockMode bool
}

// NewSTTClient creates a new STT client
func NewSTTClient(cfg STTConfig, breaker *gobreaker.CircuitBreaker) *STTClient {
	return &STTClient{
		config:   cfg,
		breaker:  breaker,
		mockMode: cfg.MockMode,
		dialer: &websocket.Dialer{
			HandshakeTimeout: 10 * time.Second,
			ReadBufferSize:   32 * 1024,
			WriteBufferSize:  32 * 1024,
		},
		baseURL: "wss://api.sarvam.ai/speech-to-text-translate/ws",
	}
}

// buildWebSocketURL constructs the WebSocket URL with query parameters
func buildWebSocketURL(config STTConfig) string {
	u, _ := url.Parse("wss://api.sarvam.ai/speech-to-text-translate/ws")
	q := u.Query()

	q.Set("model", config.Model)
	q.Set("mode", string(config.Mode))
	if config.LanguageCode != "" {
		q.Set("language_code", config.LanguageCode)
	}
	q.Set("sample_rate", fmt.Sprintf("%d", config.SampleRate))
	q.Set("high_vad_sensitivity", fmt.Sprintf("%t", config.HighVADSensitivity))

	u.RawQuery = q.Encode()
	return u.String()
}

// buildHeaders returns HTTP headers for WebSocket connection
func buildHeaders(config STTConfig) http.Header {
	return http.Header{
		"Api-Subscription-Key": []string{config.APIKey},
	}
}

// TranscribeStream handles real-time transcription via WebSocket
func (c *STTClient) TranscribeStream(ctx context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error {
	if c.mockMode {
		return c.mockTranscribeStream(ctx, audioCh, resultCh)
	}

	if c.breaker == nil {
		return c.doTranscribeStream(ctx, audioCh, resultCh)
	}

	_, err := ExecuteWithFallback(c.breaker,
		func() (interface{}, error) {
			return nil, c.doTranscribeStream(ctx, audioCh, resultCh)
		},
		func() (interface{}, error) {
			return nil, c.mockTranscribeStream(ctx, audioCh, resultCh)
		},
	)

	return err
}

// doTranscribeStream implements the actual WebSocket streaming
func (c *STTClient) doTranscribeStream(ctx context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error {
	wsURL := buildWebSocketURL(c.config)
	headers := buildHeaders(c.config)

	conn, resp, err := c.dialer.DialContext(ctx, wsURL, headers)
	if err != nil {
		return fmt.Errorf("dial WebSocket: %w", err)
	}
	defer conn.Close()

	if resp != nil && resp.StatusCode != http.StatusSwitchingProtocols {
		return fmt.Errorf("unexpected status: %d", resp.StatusCode)
	}

	// Start goroutine for reading messages
	go c.readMessages(conn, resultCh, ctx)

	// Stream audio chunks
	return c.sendAudioChunks(conn, audioCh, ctx)
}

// readMessages reads and parses messages from the WebSocket
func (c *STTClient) readMessages(conn *websocket.Conn, resultCh chan<- STTResult, ctx context.Context) {
	for {
		select {
		case <-ctx.Done():
			return
		default:
		}

		_, message, err := conn.ReadMessage()
		if err != nil {
			select {
			case resultCh <- STTResult{Error: err}:
			case <-ctx.Done():
			}
			return
		}

		// Try to parse as JSON message
		var msg map[string]interface{}
		if err := json.Unmarshal(message, &msg); err != nil {
			continue
		}

		// Handle different message types
		msgType, _ := msg["type"].(string)
		switch msgType {
		case "transcript":
			result := STTResult{
				Transcript: getString(msg, "transcript"),
				Language:   getString(msg, "language"),
				Confidence: getFloat64(msg, "confidence"),
				IsFinal:    getBool(msg, "is_final"),
			}
			select {
			case resultCh <- result:
			case <-ctx.Done():
				return
			}

		case "speech_start":
			select {
			case resultCh <- STTResult{SpeechStart: true}:
			case <-ctx.Done():
				return
			}

		case "speech_end":
			select {
			case resultCh <- STTResult{SpeechEnd: true}:
			case <-ctx.Done():
				return
			}

		case "error":
			errMsg := getString(msg, "message")
			if errMsg == "" {
				errMsg = "unknown error from STT service"
			}
			select {
			case resultCh <- STTResult{Error: errors.New(errMsg)}:
			case <-ctx.Done():
				return
			}
		}
	}
}

// sendAudioChunks sends audio data to the WebSocket
func (c *STTClient) sendAudioChunks(conn *websocket.Conn, audioCh <-chan []byte, ctx context.Context) error {
	for {
		select {
		case audio, ok := <-audioCh:
			if !ok {
				// Channel closed
				return nil
			}

			encoded := base64.StdEncoding.EncodeToString(audio)
			msg := map[string]interface{}{
				"audio":       encoded,
				"encoding":    "audio/wav",
				"sample_rate": c.config.SampleRate,
			}

			if err := conn.WriteJSON(msg); err != nil {
				return fmt.Errorf("write audio: %w", err)
			}

		case <-ctx.Done():
			return ctx.Err()
		}
	}
}

// Helper functions for parsing JSON messages
func getString(m map[string]interface{}, key string) string {
	if v, ok := m[key].(string); ok {
		return v
	}
	return ""
}

func getFloat64(m map[string]interface{}, key string) float64 {
	switch v := m[key].(type) {
	case float64:
		return v
	case float32:
		return float64(v)
	case int:
		return float64(v)
	case int64:
		return float64(v)
	}
	return 0
}

func getBool(m map[string]interface{}, key string) bool {
	if v, ok := m[key].(bool); ok {
		return v
	}
	return false
}

// MockSTTClient implements a mock STT client for testing
type MockSTTClient struct {
	config    STTConfig
	responses map[string]string
}

// NewMockSTTClient creates a new mock STT client with predefined responses
func NewMockSTTClient(cfg STTConfig) *MockSTTClient {
	return &MockSTTClient{
		config: cfg,
		responses: map[string]string{
			"hello":       "Hello! How can I help you today?",
			"appointment": "I'd be happy to help you book an appointment.",
			"doctor":      "Which doctor would you like to see?",
			"pain":        "I'm sorry to hear you're in pain. Can you tell me more?",
			"emergency":   "This sounds like an emergency. Please call 112 or go to the nearest hospital.",
			"hindi":       "Namaste! Main aapki kaise madad kar sakta hoon?",
			"telugu":      "Namaste! Nenu meeku ela sahayam cheyagalanu?",
		},
	}
}

// mockTranscribeStream implements mock transcription for testing
func (c *STTClient) mockTranscribeStream(ctx context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error {
	mockClient := NewMockSTTClient(c.config)
	return mockClient.TranscribeStream(ctx, audioCh, resultCh)
}

// TranscribeStream implements mock transcription
func (m *MockSTTClient) TranscribeStream(ctx context.Context, audioCh <-chan []byte, resultCh chan<- STTResult) error {
	// Simulate processing delay
	select {
	case <-time.After(500 * time.Millisecond):
	case <-ctx.Done():
		return ctx.Err()
	}

	// Count audio chunks to simulate duration-based responses
	chunkCount := 0
	for range audioCh {
		chunkCount++
	}

	// Generate mock result based on "duration" (chunk count)
	var transcript string
	switch {
	case chunkCount < 10: // < ~1s
		transcript = "Yes?"
	case chunkCount < 30: // 1-3s
		transcript = "Hello, I need to book an appointment"
	default: // > 3s
		transcript = "I would like to schedule a consultation with a doctor"
	}

	// Use language from config or default to en-IN
	language := m.config.LanguageCode
	if language == "" {
		language = "en-IN"
	}

	result := STTResult{
		Transcript: transcript,
		Language:   language,
		Confidence: 0.95,
		IsFinal:    true,
	}

	select {
	case resultCh <- result:
	case <-ctx.Done():
		return ctx.Err()
	}

	return nil
}

// lookupResponse finds a mock response based on keyword matching
func (m *MockSTTClient) lookupResponse(input string) string {
	input = strings.ToLower(input)

	for keyword, response := range m.responses {
		if strings.Contains(input, keyword) {
			return response
		}
	}

	return "I'm not sure I understood. Could you please repeat that?"
}
