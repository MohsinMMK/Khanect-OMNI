// circuit_breaker.go - Circuit breaker foundation for Sarvam STT/TTS clients
//
// This package provides resilience against Sarvam provider failures using
// the sony/gobreaker library with separate failure domains for STT and TTS.
//
// Environment Variables:
//   - CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD: Consecutive failures to open STT circuit (default: 5)
//   - CIRCUIT_BREAKER_STT_INTERVAL_SECONDS: Statistical window for STT failures (default: 60)
//   - CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS: Open state duration for STT (default: 30)
//   - CIRCUIT_BREAKER_TTS_FAILURE_THRESHOLD: Consecutive failures to open TTS circuit (default: 5)
//   - CIRCUIT_BREAKER_TTS_INTERVAL_SECONDS: Statistical window for TTS failures (default: 60)
//   - CIRCUIT_BREAKER_TTS_TIMEOUT_SECONDS: Open state duration for TTS (default: 30)
//   - AI_PROVIDER_MODE: Set to "mock" to enable mock fallback mode

package agent

import (
	"errors"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/sony/gobreaker/v2"
)

// CircuitBreakerConfig holds configuration for circuit breaker behavior
type CircuitBreakerConfig struct {
	// MaxRequests is the maximum number of requests allowed in half-open state
	MaxRequests uint32
	// Interval is the statistical time window for counting failures
	Interval time.Duration
	// Timeout is the duration the circuit stays open before transitioning to half-open
	Timeout time.Duration
	// FailureThreshold is the number of consecutive failures required to open the circuit
	FailureThreshold uint32
}

// DefaultCircuitBreakerConfig returns sensible default configuration
// Defaults: 5 failures in 60 seconds, 30s timeout, 3 max requests in half-open
func DefaultCircuitBreakerConfig() CircuitBreakerConfig {
	return CircuitBreakerConfig{
		MaxRequests:      3,
		Interval:         60 * time.Second,
		Timeout:          30 * time.Second,
		FailureThreshold: 5,
	}
}

// ServerError represents a 5xx server error that should count toward circuit breaker
type ServerError struct {
	Message string
	Code    int
}

func (e ServerError) Error() string {
	return e.Message
}

// ClientError represents a 4xx client error that should NOT count toward circuit breaker
type ClientError struct {
	Message string
	Code    int
}

func (e ClientError) Error() string {
	return e.Message
}

// IsServerError checks if an error is a server error (5xx)
func IsServerError(err error) bool {
	var serverErr ServerError
	return errors.As(err, &serverErr)
}

// IsClientError checks if an error is a client error (4xx)
func IsClientError(err error) bool {
	var clientErr ClientError
	return errors.As(err, &clientErr)
}

// NewSTTCircuitBreaker creates a circuit breaker for Sarvam STT
// Name: "sarvam-stt"
// Separate failure domain from TTS to prevent cascading failures
func NewSTTCircuitBreaker(cfg CircuitBreakerConfig, onStateChange func(name string, from, to gobreaker.State)) *gobreaker.CircuitBreaker[any] {
	settings := gobreaker.Settings{
		Name:        "sarvam-stt",
		MaxRequests: cfg.MaxRequests,
		Interval:    cfg.Interval,
		Timeout:     cfg.Timeout,
		ReadyToTrip: func(counts gobreaker.Counts) bool {
			return counts.ConsecutiveFailures >= cfg.FailureThreshold
		},
		OnStateChange: func(name string, from, to gobreaker.State) {
			if onStateChange != nil {
				onStateChange(name, from, to)
			}
		},
		IsSuccessful: func(err error) bool {
			// 4xx client errors are "successful" - don't count toward threshold
			// 5xx server errors and connection errors count toward threshold
			if err == nil {
				return true
			}
			// Client errors (4xx) are not considered failures for circuit breaker
			if IsClientError(err) {
				return true
			}
			// Everything else (5xx, connection errors, timeouts) counts as failure
			return false
		},
	}
	return gobreaker.NewCircuitBreaker[any](settings)
}

// NewTTSCircuitBreaker creates a circuit breaker for Sarvam TTS
// Name: "sarvam-tts"
// Separate failure domain from STT to prevent cascading failures
func NewTTSCircuitBreaker(cfg CircuitBreakerConfig, onStateChange func(name string, from, to gobreaker.State)) *gobreaker.CircuitBreaker[any] {
	settings := gobreaker.Settings{
		Name:        "sarvam-tts",
		MaxRequests: cfg.MaxRequests,
		Interval:    cfg.Interval,
		Timeout:     cfg.Timeout,
		ReadyToTrip: func(counts gobreaker.Counts) bool {
			return counts.ConsecutiveFailures >= cfg.FailureThreshold
		},
		OnStateChange: func(name string, from, to gobreaker.State) {
			if onStateChange != nil {
				onStateChange(name, from, to)
			}
		},
		IsSuccessful: func(err error) bool {
			if err == nil {
				return true
			}
			if IsClientError(err) {
				return true
			}
			return false
		},
	}
	return gobreaker.NewCircuitBreaker[any](settings)
}

// MetricsCollector interface for emitting circuit breaker metrics
type MetricsCollector interface {
	RecordCircuitBreakerStateChange(name, fromState, toState string)
}

// CircuitBreakers holds both STT and TTS circuit breakers
type CircuitBreakers struct {
	STT *gobreaker.CircuitBreaker[any]
	TTS *gobreaker.CircuitBreaker[any]
}

// NewCircuitBreakers creates both STT and TTS circuit breakers with state change callbacks
func NewCircuitBreakers(cfg CircuitBreakerConfig, metrics MetricsCollector) *CircuitBreakers {
	onStateChange := func(name string, from, to gobreaker.State) {
		if metrics != nil {
			metrics.RecordCircuitBreakerStateChange(name, from.String(), to.String())
		}
	}

	return &CircuitBreakers{
		STT: NewSTTCircuitBreaker(cfg, onStateChange),
		TTS: NewTTSCircuitBreaker(cfg, onStateChange),
	}
}

// IsCircuitOpen checks if an error indicates the circuit breaker is open
func IsCircuitOpen(err error) bool {
	return errors.Is(err, gobreaker.ErrOpenState)
}

// FallbackFunc is a function that provides fallback behavior when circuit is open
type FallbackFunc func() ([]byte, error)

// WithFallback executes an operation through a circuit breaker with fallback support
// If the circuit is open, the fallback function is called instead
func WithFallback(
	breaker *gobreaker.CircuitBreaker[any],
	operation func() ([]byte, error),
	fallback FallbackFunc,
) ([]byte, error) {
	result, err := breaker.Execute(func() (any, error) {
		return operation()
	})
	if err != nil && errors.Is(err, gobreaker.ErrOpenState) {
		if fallback != nil {
			return fallback()
		}
	}
	if result == nil {
		return nil, err
	}
	return result.([]byte), err
}

// MockSTTFallback is a placeholder for STT fallback when circuit is open
// Actual implementation will be set by stt_client.go in Plan 10-02
var MockSTTFallback FallbackFunc = nil

// MockTTSFallback is a placeholder for TTS fallback when circuit is open
// Actual implementation will be set by tts_client.go in Plan 10-03
var MockTTSFallback FallbackFunc = nil

// IsMockMode checks if AI_PROVIDER_MODE environment variable is set to "mock"
// When in mock mode, fallback implementations are used instead of real providers
func IsMockMode() bool {
	mode := os.Getenv("AI_PROVIDER_MODE")
	return strings.EqualFold(mode, "mock")
}

// CircuitBreakerEnvConfig holds environment-based configuration for circuit breakers
type CircuitBreakerEnvConfig struct {
	STTFailureThreshold int `env:"CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD,default=5"`
	STTIntervalSeconds  int `env:"CIRCUIT_BREAKER_STT_INTERVAL_SECONDS,default=60"`
	STTTimeoutSeconds   int `env:"CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS,default=30"`
	TTSFailureThreshold int `env:"CIRCUIT_BREAKER_TTS_FAILURE_THRESHOLD,default=5"`
	TTSIntervalSeconds  int `env:"CIRCUIT_BREAKER_TTS_INTERVAL_SECONDS,default=60"`
	TTSTimeoutSeconds   int `env:"CIRCUIT_BREAKER_TTS_TIMEOUT_SECONDS,default=30"`
}

// LoadCircuitBreakerConfigFromEnv loads configuration from environment variables
// Falls back to defaults for any unset variables
func LoadCircuitBreakerConfigFromEnv() CircuitBreakerConfig {
	cfg := DefaultCircuitBreakerConfig()

	// Helper to parse int with fallback
	parseInt := func(key string, defaultVal int) int {
		if val := os.Getenv(key); val != "" {
			if parsed, err := strconv.Atoi(val); err == nil && parsed > 0 {
				return parsed
			}
		}
		return defaultVal
	}

	// Helper to parse duration in seconds
	parseDuration := func(key string, defaultVal time.Duration) time.Duration {
		if val := os.Getenv(key); val != "" {
			if parsed, err := strconv.Atoi(val); err == nil && parsed > 0 {
				return time.Duration(parsed) * time.Second
			}
		}
		return defaultVal
	}

	cfg.FailureThreshold = uint32(parseInt("CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD", int(cfg.FailureThreshold)))
	cfg.Interval = parseDuration("CIRCUIT_BREAKER_STT_INTERVAL_SECONDS", cfg.Interval)
	cfg.Timeout = parseDuration("CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS", cfg.Timeout)

	return cfg
}
