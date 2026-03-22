// Circuit breaker foundation for Sarvam STT/TTS clients
package agent

import (
	"fmt"
	"os"
	"strconv"
	"time"

	"github.com/sony/gobreaker"
)

// LiveKitMetricsCollector extends MetricsCollector with LiveKit-specific methods
type LiveKitMetricsCollector interface {
	MetricsCollector
	RecordLiveKitRoomJoined(tenantID, status string)
	RecordLiveKitRoomDisconnected(tenantID, reason string)
	RecordLiveKitReconnect(tenantID, outcome string)
	RecordLiveKitAudioPublishFailure(tenantID string)
	RecordLiveKitActiveRoomChange(tenantID string, delta int)
}

// MockTTSFallback is the fallback function for TTS when circuit is open
// This is set by the TTS client during init
var MockTTSFallback func() ([]byte, error)

// CircuitBreakerConfig holds configuration for circuit breakers
type CircuitBreakerConfig struct {
	MaxRequests      uint32        // Max requests in half-open state
	Interval         time.Duration // Statistical window
	Timeout          time.Duration // Open state duration
	FailureThreshold uint32        // Consecutive failures to trip
}

// DefaultCircuitBreakerConfig returns sensible defaults
func DefaultCircuitBreakerConfig() CircuitBreakerConfig {
	return CircuitBreakerConfig{
		MaxRequests:      3,
		Interval:         60 * time.Second,
		Timeout:          30 * time.Second,
		FailureThreshold: 5,
	}
}

// LoadCircuitBreakerConfig loads config from environment variables
func LoadCircuitBreakerConfig() CircuitBreakerConfig {
	cfg := DefaultCircuitBreakerConfig()

	if v := os.Getenv("CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD"); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n > 0 {
			cfg.FailureThreshold = uint32(n)
		}
	}
	if v := os.Getenv("CIRCUIT_BREAKER_STT_INTERVAL_SECONDS"); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n > 0 {
			cfg.Interval = time.Duration(n) * time.Second
		}
	}
	if v := os.Getenv("CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS"); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n > 0 {
			cfg.Timeout = time.Duration(n) * time.Second
		}
	}

	return cfg
}

// MetricsCollector is called when circuit breaker state changes
type MetricsCollector interface {
	RecordCircuitBreakerStateChange(name string, from, to gobreaker.State)
	RecordVoiceSessionStarted(tenantID, language string)
	RecordVoiceSessionEnded(tenantID, language, outcome string, duration time.Duration)
	RecordEscalation(tenantID string, reason string)
	RecordP0Trigger(tenantID, keyword string)
	RecordToolCall(tenantID, toolName string)
	RecordRequestDuration(operation string, duration time.Duration)
}

// Ensure LiveKitMetricsCollector is a superset of MetricsCollector
var _ MetricsCollector = (LiveKitMetricsCollector)(nil)

// noopMetrics is a no-op metrics collector
type noopMetrics struct{}

func (n noopMetrics) RecordCircuitBreakerStateChange(name string, from, to gobreaker.State) {}
func (n noopMetrics) RecordVoiceSessionStarted(tenantID, language string)                   {}
func (n noopMetrics) RecordVoiceSessionEnded(tenantID, language, outcome string, duration time.Duration) {
}
func (n noopMetrics) RecordEscalation(tenantID string, reason string)               {}
func (n noopMetrics) RecordP0Trigger(tenantID, keyword string)                       {}
func (n noopMetrics) RecordToolCall(tenantID, toolName string)                       {}
func (n noopMetrics) RecordRequestDuration(operation string, duration time.Duration) {}

// Ensure noopMetrics implements both interfaces
var _ MetricsCollector = noopMetrics{}

// noopLiveKitMetrics extends noopMetrics with LiveKit methods
type noopLiveKitMetrics struct {
	noopMetrics
}

func (n noopLiveKitMetrics) RecordLiveKitRoomJoined(tenantID, status string)        {}
func (n noopLiveKitMetrics) RecordLiveKitRoomDisconnected(tenantID, reason string)  {}
func (n noopLiveKitMetrics) RecordLiveKitReconnect(tenantID, outcome string)        {}
func (n noopLiveKitMetrics) RecordLiveKitAudioPublishFailure(tenantID string)       {}
func (n noopLiveKitMetrics) RecordLiveKitActiveRoomChange(tenantID string, delta int) {}

// Ensure noopLiveKitMetrics implements LiveKitMetricsCollector
var _ LiveKitMetricsCollector = noopLiveKitMetrics{}

// CircuitBreakers holds circuit breakers for different services
type CircuitBreakers struct {
	STT *gobreaker.CircuitBreaker
	TTS *gobreaker.CircuitBreaker
}

// NewCircuitBreakers creates circuit breakers for STT and TTS
func NewCircuitBreakers(cfg CircuitBreakerConfig, metrics MetricsCollector) *CircuitBreakers {
	if metrics == nil {
		metrics = noopMetrics{}
	}

	return &CircuitBreakers{
		STT: NewSTTCircuitBreaker(cfg, metrics.RecordCircuitBreakerStateChange),
		TTS: NewTTSCircuitBreaker(cfg, metrics.RecordCircuitBreakerStateChange),
	}
}

// NewSTTCircuitBreaker creates a circuit breaker for STT service
func NewSTTCircuitBreaker(cfg CircuitBreakerConfig, onStateChange func(name string, from, to gobreaker.State)) *gobreaker.CircuitBreaker {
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
			// 4xx client errors don't count as failures
			if err == nil {
				return true
			}
			// Check if it's a client error (4xx)
			if isClientError(err) {
				return true
			}
			return false
		},
	}

	return gobreaker.NewCircuitBreaker(settings)
}

// NewTTSCircuitBreaker creates a circuit breaker for TTS service
func NewTTSCircuitBreaker(cfg CircuitBreakerConfig, onStateChange func(name string, from, to gobreaker.State)) *gobreaker.CircuitBreaker {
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
			if isClientError(err) {
				return true
			}
			return false
		},
	}

	return gobreaker.NewCircuitBreaker(settings)
}

// ExecuteWithFallback executes an operation with circuit breaker and fallback
func ExecuteWithFallback(
	breaker *gobreaker.CircuitBreaker,
	operation func() (interface{}, error),
	fallback func() (interface{}, error),
) (interface{}, error) {
	result, err := breaker.Execute(operation)
	if err == gobreaker.ErrOpenState && fallback != nil {
		return fallback()
	}
	return result, err
}

// IsCircuitOpen checks if an error is due to open circuit
func IsCircuitOpen(err error) bool {
	return err == gobreaker.ErrOpenState
}

// IsMockMode checks if AI_PROVIDER_MODE is set to "mock"
func IsMockMode() bool {
	return os.Getenv("AI_PROVIDER_MODE") == "mock"
}

// isClientError checks if an error represents a 4xx client error
func isClientError(err error) bool {
	if err == nil {
		return false
	}
	errStr := err.Error()
	clientErrorPatterns := []string{
		"400", "401", "403", "404", "405", "406", "407", "408",
		"409", "410", "411", "412", "413", "414", "415", "416",
		"417", "418", "421", "422", "423", "424", "425", "426",
		"428", "429", "431", "451",
		"bad request", "unauthorized", "forbidden", "not found",
		"invalid", "validation", "bad credentials",
	}
	for _, pattern := range clientErrorPatterns {
		if containsSubstring(errStr, pattern) {
			return true
		}
	}
	return false
}

func containsSubstring(s, substr string) bool {
	return len(s) >= len(substr) && (s == substr || len(s) > 0 && containsSubstringHelper(s, substr))
}

func containsSubstringHelper(s, substr string) bool {
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}

// CircuitBreakerError wraps errors with additional context
type CircuitBreakerError struct {
	Op  string
	Err error
}

func (e *CircuitBreakerError) Error() string {
	return fmt.Sprintf("circuit breaker %s: %v", e.Op, e.Err)
}

func (e *CircuitBreakerError) Unwrap() error {
	return e.Err
}

// ClientError represents a 4xx client error (doesn't count toward circuit breaker)
type ClientError struct {
	Code    int
	Message string
}

func (e ClientError) Error() string {
	return fmt.Sprintf("client error %d: %s", e.Code, e.Message)
}

// IsClientError checks if error is a ClientError
func IsClientError(err error) bool {
	if err == nil {
		return false
	}
	_, ok := err.(ClientError)
	return ok
}

// ServerError represents a 5xx server error (counts toward circuit breaker)
type ServerError struct {
	Code    int
	Message string
}

func (e ServerError) Error() string {
	return fmt.Sprintf("server error %d: %s", e.Code, e.Message)
}

// IsServerError checks if error is a ServerError
func IsServerError(err error) bool {
	if err == nil {
		return false
	}
	_, ok := err.(ServerError)
	return ok
}
