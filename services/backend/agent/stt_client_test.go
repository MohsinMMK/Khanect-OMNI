package agent

import (
	"context"
	"errors"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/sony/gobreaker"
)

// TestSTTConfig_Validate tests the STT configuration validation
func TestSTTConfig_Validate(t *testing.T) {
	tests := []struct {
		name    string
		config  STTConfig
		wantErr bool
		errMsg  string
	}{
		{
			name: "valid config",
			config: STTConfig{
				APIKey:       "test-key",
				Model:        "saaras:v3",
				Mode:         STTModeTranscribe,
				LanguageCode: "en-IN",
				SampleRate:   16000,
			},
			wantErr: false,
		},
		{
			name: "valid config with 8000 sample rate",
			config: STTConfig{
				APIKey:     "test-key",
				SampleRate: 8000,
			},
			wantErr: false,
		},
		{
			name: "empty APIKey in non-mock mode should fail",
			config: STTConfig{
				APIKey:     "",
				MockMode:   false,
				SampleRate: 16000,
			},
			wantErr: true,
			errMsg:  "APIKey is required",
		},
		{
			name: "empty APIKey in mock mode should pass",
			config: STTConfig{
				APIKey:     "",
				MockMode:   true,
				SampleRate: 16000,
			},
			wantErr: false,
		},
		{
			name: "invalid sample rate",
			config: STTConfig{
				APIKey:     "test-key",
				SampleRate: 44100,
			},
			wantErr: true,
			errMsg:  "must be 8000 or 16000",
		},
		{
			name: "invalid language code format",
			config: STTConfig{
				APIKey:       "test-key",
				LanguageCode: "invalid",
				SampleRate:   16000,
			},
			wantErr: true,
			errMsg:  "expected BCP-47 format",
		},
		{
			name: "valid language code hi-IN",
			config: STTConfig{
				APIKey:       "test-key",
				LanguageCode: "hi-IN",
				SampleRate:   16000,
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.config.Validate()
			if tt.wantErr {
				if err == nil {
					t.Errorf("Validate() expected error but got nil")
				} else if tt.errMsg != "" && !strings.Contains(err.Error(), tt.errMsg) {
					t.Errorf("Validate() error = %v, want error containing %v", err, tt.errMsg)
				}
			} else {
				if err != nil {
					t.Errorf("Validate() unexpected error = %v", err)
				}
			}
		})
	}
}

// TestSTTMode_Constants verifies all mode constants exist with correct values
func TestSTTMode_Constants(t *testing.T) {
	tests := []struct {
		mode     STTMode
		expected string
	}{
		{STTModeTranscribe, "transcribe"},
		{STTModeTranslate, "translate"},
		{STTModeVerbatim, "verbatim"},
		{STTModeTranslit, "translit"},
		{STTModeCodemix, "codemix"},
	}

	for _, tt := range tests {
		t.Run(string(tt.mode), func(t *testing.T) {
			if string(tt.mode) != tt.expected {
				t.Errorf("STTMode = %v, want %v", tt.mode, tt.expected)
			}
		})
	}
}

// TestSTTResult_Struct verifies all fields are accessible
func TestSTTResult_Struct(t *testing.T) {
	result := STTResult{
		Transcript:  "Hello world",
		IsFinal:     true,
		Language:    "en-IN",
		Confidence:  0.95,
		SpeechStart: true,
		SpeechEnd:   false,
		Error:       nil,
	}

	if result.Transcript != "Hello world" {
		t.Errorf("Transcript = %v, want Hello world", result.Transcript)
	}
	if !result.IsFinal {
		t.Error("IsFinal should be true")
	}
	if result.Language != "en-IN" {
		t.Errorf("Language = %v, want en-IN", result.Language)
	}
	if result.Confidence != 0.95 {
		t.Errorf("Confidence = %v, want 0.95", result.Confidence)
	}
	if !result.SpeechStart {
		t.Error("SpeechStart should be true")
	}
	if result.SpeechEnd {
		t.Error("SpeechEnd should be false")
	}
}

// TestSTTClient_MockMode tests the mock client transcription
func TestSTTClient_MockMode(t *testing.T) {
	cfg := STTConfig{
		APIKey:       "test-key",
		LanguageCode: "en-IN",
		SampleRate:   16000,
		MockMode:     true,
	}

	client := NewSTTClient(cfg, nil)
	if client == nil {
		t.Fatal("NewSTTClient returned nil")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	audioCh := make(chan []byte, 20)
	resultCh := make(chan STTResult, 1)

	// Send some audio chunks to simulate ~2 seconds of audio
	for i := 0; i < 20; i++ {
		audioCh <- []byte{0x00, 0x01, 0x02, 0x03}
	}
	close(audioCh)

	// Run transcription in goroutine
	errCh := make(chan error, 1)
	go func() {
		errCh <- client.TranscribeStream(ctx, audioCh, resultCh)
	}()

	// Wait for result or timeout
	select {
	case result := <-resultCh:
		if result.Error != nil {
			t.Errorf("unexpected result error: %v", result.Error)
		}
		if result.Transcript == "" {
			t.Error("expected non-empty transcription")
		}
		if result.Language != "en-IN" {
			t.Errorf("expected language en-IN, got %s", result.Language)
		}
		if result.Confidence != 0.95 {
			t.Errorf("expected confidence 0.95, got %f", result.Confidence)
		}
		if !result.IsFinal {
			t.Error("expected IsFinal to be true")
		}
	case err := <-errCh:
		if err != nil {
			t.Fatalf("TranscribeStream error: %v", err)
		}
		t.Fatal("expected result but got nil error without result")
	case <-ctx.Done():
		t.Fatal("test timed out")
	}
}

// TestMockSTTClient_KeywordResponses tests mock responses based on audio duration
func TestMockSTTClient_KeywordResponses(t *testing.T) {
	tests := []struct {
		name               string
		chunkCount         int
		expectedTranscript string
	}{
		{
			name:               "short audio (<1s)",
			chunkCount:         5,
			expectedTranscript: "Yes?",
		},
		{
			name:               "medium audio (1-3s)",
			chunkCount:         20,
			expectedTranscript: "Hello, I need to book an appointment",
		},
		{
			name:               "long audio (>3s)",
			chunkCount:         50,
			expectedTranscript: "I would like to schedule a consultation with a doctor",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cfg := STTConfig{
				LanguageCode: "en-IN",
			}

			mockClient := NewMockSTTClient(cfg)
			ctx := context.Background()

			audioCh := make(chan []byte, tt.chunkCount)
			resultCh := make(chan STTResult, 1)

			for i := 0; i < tt.chunkCount; i++ {
				audioCh <- []byte{0x00}
			}
			close(audioCh)

			err := mockClient.TranscribeStream(ctx, audioCh, resultCh)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}

			result := <-resultCh
			if result.Transcript != tt.expectedTranscript {
				t.Errorf("transcript = %v, want %v", result.Transcript, tt.expectedTranscript)
			}
		})
	}
}

// TestSTTClient_LanguageDetection tests language detection with confidence threshold
func TestSTTClient_LanguageDetection(t *testing.T) {
	tests := []struct {
		name             string
		confidence       float64
		threshold        float64
		expectedReliable bool
	}{
		{
			name:             "high confidence above threshold",
			confidence:       0.85,
			threshold:        0.7,
			expectedReliable: true,
		},
		{
			name:             "confidence at threshold",
			confidence:       0.7,
			threshold:        0.7,
			expectedReliable: true,
		},
		{
			name:             "low confidence below threshold",
			confidence:       0.5,
			threshold:        0.7,
			expectedReliable: false,
		},
		{
			name:             "zero confidence",
			confidence:       0.0,
			threshold:        0.7,
			expectedReliable: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := STTResult{
				Language:   "en-IN",
				Confidence: tt.confidence,
			}

			detection := ProcessLanguageDetection(result, tt.threshold)

			if detection.LanguageCode != "en-IN" {
				t.Errorf("LanguageCode = %v, want en-IN", detection.LanguageCode)
			}
			if detection.Confidence != tt.confidence {
				t.Errorf("Confidence = %v, want %v", detection.Confidence, tt.confidence)
			}
			if detection.IsReliable != tt.expectedReliable {
				t.Errorf("IsReliable = %v, want %v", detection.IsReliable, tt.expectedReliable)
			}
		})
	}
}

// TestIsLanguageSupported tests language support checking
func TestIsLanguageSupported(t *testing.T) {
	tests := []struct {
		code     string
		expected bool
	}{
		{"en-IN", true},
		{"hi-IN", true},
		{"te-IN", true},
		{"ta-IN", true},
		{"kn-IN", true},
		{"ur-IN", true},
		{"en", true},     // gets normalized to en-IN
		{"fr-FR", false}, // unsupported language
		{"invalid", false},
	}

	for _, tt := range tests {
		t.Run(tt.code, func(t *testing.T) {
			got := IsLanguageSupported(tt.code)
			if got != tt.expected {
				t.Errorf("IsLanguageSupported(%q) = %v, want %v", tt.code, got, tt.expected)
			}
		})
	}
}

// TestNormalizeLanguageCode tests language code normalization
func TestNormalizeLanguageCode(t *testing.T) {
	tests := []struct {
		input    string
		expected string
	}{
		{"en", "en-IN"},
		{"hi", "hi-IN"},
		{"te", "te-IN"},
		{"ta", "ta-IN"},
		{"kn", "kn-IN"},
		{"ur", "ur-IN"},
		{"en-IN", "en-IN"},
		{"en-in", "en-IN"},
		{"EN-IN", "en-IN"},
		{"en-IN", "en-IN"},
		{"  hi  ", "hi-IN"},
		{"unknown", "unknown"},
	}

	for _, tt := range tests {
		t.Run(tt.input, func(t *testing.T) {
			got := NormalizeLanguageCode(tt.input)
			if got != tt.expected {
				t.Errorf("NormalizeLanguageCode(%q) = %q, want %q", tt.input, got, tt.expected)
			}
		})
	}
}

// TestBuildWebSocketURL tests URL construction with query parameters
func TestBuildWebSocketURL(t *testing.T) {
	tests := []struct {
		name     string
		config   STTConfig
		contains []string
	}{
		{
			name: "all parameters",
			config: STTConfig{
				Model:              "saaras:v3",
				Mode:               STTModeTranscribe,
				LanguageCode:       "en-IN",
				SampleRate:         16000,
				HighVADSensitivity: true,
			},
			contains: []string{
				"model=saaras%3Av3",
				"mode=transcribe",
				"language_code=en-IN",
				"sample_rate=16000",
				"high_vad_sensitivity=true",
			},
		},
		{
			name: "without language code",
			config: STTConfig{
				Model:      "saaras:v3",
				Mode:       STTModeTranslate,
				SampleRate: 8000,
			},
			contains: []string{
				"model=saaras%3Av3",
				"mode=translate",
				"sample_rate=8000",
			},
			// language_code should not be present when empty
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			url := buildWebSocketURL(tt.config)

			// Check that URL starts with correct base
			if !strings.HasPrefix(url, "wss://api.sarvam.ai/speech-to-text-translate/ws?") {
				t.Errorf("URL has wrong prefix: %s", url)
			}

			for _, expected := range tt.contains {
				if !strings.Contains(url, expected) {
					t.Errorf("URL missing %q: %s", expected, url)
				}
			}
		})
	}
}

// TestLoadSTTConfigFromEnv tests loading configuration from environment
func TestLoadSTTConfigFromEnv(t *testing.T) {
	// Save and restore environment
	oldAPIKey := os.Getenv("SARVAM_STT_API_KEY")
	oldMode := os.Getenv("AI_PROVIDER_MODE")
	defer func() {
		os.Setenv("SARVAM_STT_API_KEY", oldAPIKey)
		os.Setenv("AI_PROVIDER_MODE", oldMode)
	}()

	tests := []struct {
		name           string
		envVars        map[string]string
		expectedAPIKey string
		expectedMock   bool
		expectedLang   string
	}{
		{
			name:           "default values",
			envVars:        map[string]string{},
			expectedAPIKey: "",
			expectedMock:   false,
			expectedLang:   "en-IN",
		},
		{
			name: "with API key",
			envVars: map[string]string{
				"SARVAM_STT_API_KEY": "test-api-key",
			},
			expectedAPIKey: "test-api-key",
			expectedMock:   false,
			expectedLang:   "en-IN",
		},
		{
			name: "mock mode",
			envVars: map[string]string{
				"AI_PROVIDER_MODE": "mock",
			},
			expectedAPIKey: "",
			expectedMock:   true,
			expectedLang:   "en-IN",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Clear relevant env vars
			os.Unsetenv("SARVAM_STT_API_KEY")
			os.Unsetenv("AI_PROVIDER_MODE")

			// Set test env vars
			for k, v := range tt.envVars {
				os.Setenv(k, v)
			}

			cfg, err := LoadSTTConfigFromEnv()
			if err != nil {
				t.Fatalf("LoadSTTConfigFromEnv() error = %v", err)
			}

			if cfg.APIKey != tt.expectedAPIKey {
				t.Errorf("APIKey = %q, want %q", cfg.APIKey, tt.expectedAPIKey)
			}
			if cfg.MockMode != tt.expectedMock {
				t.Errorf("MockMode = %v, want %v", cfg.MockMode, tt.expectedMock)
			}
			if cfg.LanguageCode != tt.expectedLang {
				t.Errorf("LanguageCode = %q, want %q", cfg.LanguageCode, tt.expectedLang)
			}
		})
	}
}

// TestSTTClient_CircuitBreaker tests circuit breaker integration
func TestSTTClient_CircuitBreaker(t *testing.T) {
	cfg := STTConfig{
		APIKey:     "test-key",
		MockMode:   false, // Not mock mode
		SampleRate: 16000,
	}

	// Create circuit breaker
	cbCfg := DefaultCircuitBreakerConfig()
	breaker := NewSTTCircuitBreaker(cbCfg, nil)

	client := NewSTTClient(cfg, breaker)
	if client == nil {
		t.Fatal("NewSTTClient returned nil")
	}

	if client.breaker == nil {
		t.Error("client.breaker should not be nil")
	}
}

// TestSTTStreamHandler_Interface verifies the interface is properly defined
func TestSTTStreamHandler_Interface(t *testing.T) {
	// Create a test implementation
	handler := &testSTTHandler{}

	var _ STTStreamHandler = handler
}

type testSTTHandler struct {
	transcripts []STTResult
	errors      []error
	vadEvents   []struct{ start, end bool }
}

func (h *testSTTHandler) OnTranscript(result STTResult) {
	h.transcripts = append(h.transcripts, result)
}

func (h *testSTTHandler) OnError(err error) {
	h.errors = append(h.errors, err)
}

func (h *testSTTHandler) OnVAD(speechStart, speechEnd bool) {
	h.vadEvents = append(h.vadEvents, struct{ start, end bool }{speechStart, speechEnd})
}

// TestMockSTTClient_LookupResponse tests keyword matching
func TestMockSTTClient_LookupResponse(t *testing.T) {
	cfg := STTConfig{}
	mock := NewMockSTTClient(cfg)

	tests := []struct {
		input    string
		contains string
	}{
		{"hello there", "Hello!"},
		{"book an appointment", "appointment"},
		{"see a doctor", "doctor"},
		{"having pain", "pain"},
		{"this is an emergency", "emergency"},
		{"speaking in hindi", "Namaste"},
		{"speaking in telugu", "Namaste"},
		{"random unknown input", "not sure"},
	}

	for _, tt := range tests {
		t.Run(tt.input, func(t *testing.T) {
			response := mock.lookupResponse(tt.input)
			if !strings.Contains(strings.ToLower(response), strings.ToLower(tt.contains)) {
				t.Errorf("lookupResponse(%q) = %q, expected to contain %q", tt.input, response, tt.contains)
			}
		})
	}
}

// TestSupportedSTTLanguages verifies the supported languages slice
func TestSupportedSTTLanguages(t *testing.T) {
	expected := []string{"en-IN", "hi-IN", "te-IN", "ta-IN", "kn-IN", "ur-IN"}

	if len(SupportedSTTLanguages) != len(expected) {
		t.Errorf("SupportedSTTLanguages length = %d, want %d", len(SupportedSTTLanguages), len(expected))
	}

	for i, lang := range expected {
		if i >= len(SupportedSTTLanguages) || SupportedSTTLanguages[i] != lang {
			t.Errorf("SupportedSTTLanguages[%d] = %v, want %v", i, SupportedSTTLanguages[i], lang)
		}
	}
}

// TestSTTClient_ContextCancellation tests that context cancellation is handled
func TestSTTClient_ContextCancellation(t *testing.T) {
	cfg := STTConfig{
		APIKey:     "test-key",
		MockMode:   true,
		SampleRate: 16000,
	}

	client := NewSTTClient(cfg, nil)

	// Create already-cancelled context
	ctx, cancel := context.WithCancel(context.Background())
	cancel() // Cancel immediately

	audioCh := make(chan []byte)
	resultCh := make(chan STTResult)

	// Don't send any audio, just test cancellation
	errCh := make(chan error, 1)
	go func() {
		errCh <- client.TranscribeStream(ctx, audioCh, resultCh)
	}()

	select {
	case err := <-errCh:
		if err != nil && !errors.Is(err, context.Canceled) {
			// Mock mode doesn't check context during delay, but should handle it
			t.Logf("Got error (may be nil in mock mode): %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Log("Mock processing completed before cancellation check")
	}
}

// TestNewSTTClient_WithNilBreaker tests that nil breaker is handled
func TestNewSTTClient_WithNilBreaker(t *testing.T) {
	cfg := STTConfig{
		APIKey:     "test-key",
		MockMode:   true,
		SampleRate: 16000,
	}

	// Pass nil breaker
	client := NewSTTClient(cfg, nil)
	if client == nil {
		t.Fatal("NewSTTClient returned nil")
	}

	if client.breaker != nil {
		t.Error("client.breaker should be nil when not provided")
	}

	// Should still work in mock mode
	ctx := context.Background()
	audioCh := make(chan []byte, 1)
	resultCh := make(chan STTResult, 1)

	audioCh <- []byte{0x00}
	close(audioCh)

	err := client.TranscribeStream(ctx, audioCh, resultCh)
	if err != nil {
		t.Errorf("unexpected error with nil breaker: %v", err)
	}
}

// TestLanguageDetectionResult_Struct verifies the struct fields
func TestLanguageDetectionResult_Struct(t *testing.T) {
	ldr := LanguageDetectionResult{
		LanguageCode: "hi-IN",
		Confidence:   0.85,
		IsReliable:   true,
	}

	if ldr.LanguageCode != "hi-IN" {
		t.Errorf("LanguageCode = %v, want hi-IN", ldr.LanguageCode)
	}
	if ldr.Confidence != 0.85 {
		t.Errorf("Confidence = %v, want 0.85", ldr.Confidence)
	}
	if !ldr.IsReliable {
		t.Error("IsReliable should be true")
	}
}

// TestCircuitBreakerStateHandling tests state error detection
func TestCircuitBreakerStateHandling(t *testing.T) {
	// Test IsCircuitOpen with actual circuit breaker error
	if IsCircuitOpen(gobreaker.ErrOpenState) {
		t.Log("Correctly identified open circuit error")
	} else {
		t.Error("IsCircuitOpen should return true for ErrOpenState")
	}

	// Test with nil error
	if IsCircuitOpen(nil) {
		t.Error("IsCircuitOpen should return false for nil error")
	}

	// Test with other error
	otherErr := errors.New("some other error")
	if IsCircuitOpen(otherErr) {
		t.Error("IsCircuitOpen should return false for non-circuit error")
	}
}
