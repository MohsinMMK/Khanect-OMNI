package agent

import (
	"context"
	"encoding/base64"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
)

func TestTTSLanguage_ConstantsInTTS(t *testing.T) {
	tests := []struct {
		lang     TTSLanguage
		expected string
	}{
		{TTSLanguageEnglish, "en-IN"},
		{TTSLanguageHindi, "hi-IN"},
		{TTSLanguageTelugu, "te-IN"},
		{TTSLanguageUrdu, "ur-IN"},
		{TTSLanguageTamil, "ta-IN"},
		{TTSLanguageKannada, "kn-IN"},
	}

	for _, tt := range tests {
		t.Run(string(tt.lang), func(t *testing.T) {
			assert.Equal(t, tt.expected, string(tt.lang))
		})
	}
}

func TestTTSConfig_Validate(t *testing.T) {
	t.Run("valid config", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.APIKey = "test-key"
		err := cfg.Validate()
		assert.NoError(t, err)
	})

	t.Run("empty API key in non-mock mode", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.MockMode = false
		cfg.APIKey = ""
		err := cfg.Validate()
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "APIKey is required")
	})

	t.Run("invalid sample rate", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.APIKey = "test-key"
		cfg.SampleRate = 44100
		err := cfg.Validate()
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "SampleRate")
	})

	t.Run("temperature too high", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.APIKey = "test-key"
		cfg.Temperature = 1.5
		err := cfg.Validate()
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "Temperature")
	})

	t.Run("temperature too low", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.APIKey = "test-key"
		cfg.Temperature = -0.5
		err := cfg.Validate()
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "Temperature")
	})

	t.Run("unsupported language", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.APIKey = "test-key"
		cfg.Language = "fr-FR"
		err := cfg.Validate()
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "language")
	})

	t.Run("invalid speaker", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.APIKey = "test-key"
		cfg.Speaker = "robotic"
		err := cfg.Validate()
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "Speaker")
	})

	t.Run("invalid pace", func(t *testing.T) {
		cfg := DefaultTTSConfig()
		cfg.APIKey = "test-key"
		cfg.Pace = "super-fast"
		err := cfg.Validate()
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "Pace")
	})
}

func TestTTSConfig_Defaults(t *testing.T) {
	cfg := DefaultTTSConfig()

	assert.Equal(t, "bulbul:v3", cfg.Model)
	assert.Equal(t, TTSLanguageEnglish, cfg.Language)
	assert.Equal(t, "default", cfg.Speaker)
	assert.Equal(t, "medium", cfg.Pace)
	assert.Equal(t, 0.5, cfg.Temperature)
	assert.Equal(t, 16000, cfg.SampleRate)
	assert.True(t, cfg.EnablePreprocessing)
}

func TestDecodeBase64Audio(t *testing.T) {
	t.Run("valid base64", func(t *testing.T) {
		original := []byte("test audio data")
		encoded := base64.StdEncoding.EncodeToString(original)

		decoded, err := decodeBase64Audio(encoded)
		assert.NoError(t, err)
		assert.Equal(t, original, decoded)
	})

	t.Run("invalid base64", func(t *testing.T) {
		_, err := decodeBase64Audio("not-valid-base64!!!")
		assert.Error(t, err)
		assert.Contains(t, err.Error(), "base64 decode failed")
	})
}

func TestClassifyTTSError(t *testing.T) {
	tests := []struct {
		name         string
		msg          string
		expectClient bool
	}{
		{"invalid message", "invalid request", true},
		{"bad request", "bad request: missing field", true},
		{"unauthorized", "unauthorized", true},
		{"forbidden", "forbidden access", true},
		{"not found", "resource not found", true},
		{"rate limit", "rate limit exceeded", true},
		{"server error", "internal server error", false},
		{"timeout", "gateway timeout", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := classifyTTSError(tt.msg)
			if tt.expectClient {
				assert.True(t, IsClientError(err))
				assert.False(t, IsServerError(err))
			} else {
				assert.True(t, IsServerError(err))
				assert.False(t, IsClientError(err))
			}
		})
	}
}

func TestTTSClient_MockMode(t *testing.T) {
	cfg := DefaultTTSConfig()
	cfg.MockMode = true

	cb := NewTTSCircuitBreaker(DefaultCircuitBreakerConfig(), nil)
	client := NewTTSClient(cfg, cb)

	var receivedChunks [][]byte
	completed := false

	handler := &testTTSHandler{
		onAudioChunk: func(chunk []byte) {
			receivedChunks = append(receivedChunks, chunk)
		},
		onComplete: func() {
			completed = true
		},
		onError: func(err error) {
			t.Errorf("unexpected error: %v", err)
		},
	}

	ctx := context.Background()
	err := client.Synthesize(ctx, "Hello! How can I help you today?", handler)

	assert.NoError(t, err)
	assert.True(t, completed)
	assert.GreaterOrEqual(t, len(receivedChunks), 1)

	// Verify it's valid WAV data
	for _, chunk := range receivedChunks {
		assert.Greater(t, len(chunk), 44) // WAV header is 44 bytes
		assert.Equal(t, "RIFF", string(chunk[0:4]))
		assert.Equal(t, "WAVE", string(chunk[8:12]))
	}
}

func TestTTSClient_AllLanguages(t *testing.T) {
	languages := []TTSLanguage{
		TTSLanguageEnglish,
		TTSLanguageHindi,
		TTSLanguageTelugu,
		TTSLanguageUrdu,
		TTSLanguageTamil,
		TTSLanguageKannada,
	}

	for _, lang := range languages {
		t.Run(string(lang), func(t *testing.T) {
			cfg := DefaultTTSConfig()
			cfg.MockMode = true
			cfg.Language = lang

			cb := NewTTSCircuitBreaker(DefaultCircuitBreakerConfig(), nil)
			client := NewTTSClient(cfg, cb)

			completed := false
			handler := &testTTSHandler{
				onComplete: func() { completed = true },
			}

			err := client.Synthesize(context.Background(), "Test", handler)
			assert.NoError(t, err)
			assert.True(t, completed)
		})
	}
}

func TestTTSClient_ContextCancellation(t *testing.T) {
	cfg := DefaultTTSConfig()
	cfg.MockMode = true

	cb := NewTTSCircuitBreaker(DefaultCircuitBreakerConfig(), nil)
	client := NewTTSClient(cfg, cb)

	ctx, cancel := context.WithCancel(context.Background())

	// Cancel context immediately
	cancel()

	handler := &testTTSHandler{}
	err := client.Synthesize(ctx, "Hello", handler)

	assert.Error(t, err)
	assert.ErrorIs(t, err, context.Canceled)
}

func TestTTSClient_CircuitBreakerFallback(t *testing.T) {
	cfg := DefaultTTSConfig()
	cfg.MockMode = false // Not in mock mode
	cfg.APIKey = "test-key"

	// Create circuit breaker with very low threshold
	cbConfig := DefaultCircuitBreakerConfig()
	cbConfig.FailureThreshold = 1
	cbConfig.Timeout = 5 * time.Second // Keep open for a while

	cb := NewTTSCircuitBreaker(cbConfig, nil)

	// Open the circuit by causing a failure
	_, _ = cb.Execute(func() (interface{}, error) {
		return nil, ServerError{Message: "server error", Code: 500}
	})

	client := NewTTSClient(cfg, cb)

	completed := false
	handler := &testTTSHandler{
		onComplete: func() { completed = true },
	}

	// This should use the fallback since circuit is open
	err := client.Synthesize(context.Background(), "Hello", handler)

	assert.NoError(t, err) // Fallback should succeed
	assert.True(t, completed)
}

func TestMockTTSClient_PredefinedResponses(t *testing.T) {
	cfg := DefaultTTSConfig()
	mockClient := NewMockTTSClient(cfg)

	responses := []string{
		"Hello! How can I help you today?",
		"I understand you want to book an appointment.",
		"Let me check available slots for you.",
		"Your appointment has been confirmed.",
		"Is there anything else I can help you with?",
		"Goodbye! Take care.",
	}

	for _, text := range responses {
		t.Run(text[:10], func(t *testing.T) {
			completed := false
			var audioData []byte

			handler := &testTTSHandler{
				onAudioChunk: func(chunk []byte) {
					audioData = chunk
				},
				onComplete: func() { completed = true },
			}

			err := mockClient.Synthesize(context.Background(), text, handler)
			assert.NoError(t, err)
			assert.True(t, completed)
			assert.NotNil(t, audioData)
			assert.Greater(t, len(audioData), 44)
		})
	}
}

func TestMockTTSClient_CustomDelay(t *testing.T) {
	cfg := DefaultTTSConfig()
	mockClient := NewMockTTSClient(cfg)
	mockClient.SetDelay(100 * time.Millisecond)

	start := time.Now()
	handler := &testTTSHandler{
		onComplete: func() {},
	}

	err := mockClient.Synthesize(context.Background(), "Test", handler)
	elapsed := time.Since(start)

	assert.NoError(t, err)
	assert.True(t, elapsed >= 100*time.Millisecond)
}

func TestGenerateMockWAV(t *testing.T) {
	t.Run("short text", func(t *testing.T) {
		wav := generateMockWAV(10, 16000)
		assert.GreaterOrEqual(t, len(wav), 44)
		assert.Equal(t, "RIFF", string(wav[0:4]))
		assert.Equal(t, "WAVE", string(wav[8:12]))
	})

	t.Run("long text", func(t *testing.T) {
		wav := generateMockWAV(1000, 16000)
		assert.GreaterOrEqual(t, len(wav), 44)
	})

	t.Run("different sample rates", func(t *testing.T) {
		for _, rate := range []int{8000, 16000, 22050, 24000} {
			wav := generateMockWAV(50, rate)
			assert.GreaterOrEqual(t, len(wav), 44)
		}
	})
}

func TestLoadTTSConfigFromEnv(t *testing.T) {
	t.Run("default values", func(t *testing.T) {
		// Clear env vars
		for _, key := range []string{
			"SARVAM_TTS_API_KEY",
			"SARVAM_TTS_MODEL",
			"SARVAM_TTS_DEFAULT_LANGUAGE",
			"SARVAM_TTS_DEFAULT_SPEAKER",
			"SARVAM_TTS_DEFAULT_PACE",
			"SARVAM_TTS_DEFAULT_TEMPERATURE",
			"SARVAM_TTS_SAMPLE_RATE",
		} {
			t.Setenv(key, "")
		}

		cfg := LoadTTSConfigFromEnv()
		defaultCfg := DefaultTTSConfig()
		assert.Equal(t, defaultCfg.Model, cfg.Model)
		assert.Equal(t, defaultCfg.Language, cfg.Language)
	})

	t.Run("custom values", func(t *testing.T) {
		t.Setenv("SARVAM_TTS_API_KEY", "test-api-key")
		t.Setenv("SARVAM_TTS_MODEL", "custom-model")
		t.Setenv("SARVAM_TTS_DEFAULT_LANGUAGE", "hi-IN")
		t.Setenv("SARVAM_TTS_DEFAULT_SPEAKER", "friendly")
		t.Setenv("SARVAM_TTS_DEFAULT_PACE", "slow")
		t.Setenv("SARVAM_TTS_DEFAULT_TEMPERATURE", "0.8")
		t.Setenv("SARVAM_TTS_SAMPLE_RATE", "22050")

		cfg := LoadTTSConfigFromEnv()
		assert.Equal(t, "test-api-key", cfg.APIKey)
		assert.Equal(t, "custom-model", cfg.Model)
		assert.Equal(t, TTSLanguage("hi-IN"), cfg.Language)
		assert.Equal(t, "friendly", cfg.Speaker)
		assert.Equal(t, "slow", cfg.Pace)
		assert.Equal(t, 0.8, cfg.Temperature)
		assert.Equal(t, 22050, cfg.SampleRate)
	})
}

type testTTSHandler struct {
	onAudioChunk func(chunk []byte)
	onComplete   func()
	onError      func(err error)
}

func (h *testTTSHandler) OnAudioChunk(chunk []byte) {
	if h.onAudioChunk != nil {
		h.onAudioChunk(chunk)
	}
}

func (h *testTTSHandler) OnComplete() {
	if h.onComplete != nil {
		h.onComplete()
	}
}

func (h *testTTSHandler) OnError(err error) {
	if h.onError != nil {
		h.onError(err)
	}
}

// Ensure interfaces are implemented
var _ TTSStreamHandler = (*testTTSHandler)(nil)
var _ TTSStreamHandler = (*mockTTSHandler)(nil)
