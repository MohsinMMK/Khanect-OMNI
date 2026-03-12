package agent

import (
	"errors"
	"os"
	"testing"
	"time"

	"github.com/sony/gobreaker"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCircuitBreaker_Configuration(t *testing.T) {
	t.Run("default config values", func(t *testing.T) {
		cfg := DefaultCircuitBreakerConfig()
		assert.Equal(t, uint32(3), cfg.MaxRequests)
		assert.Equal(t, 60*time.Second, cfg.Interval)
		assert.Equal(t, 30*time.Second, cfg.Timeout)
		assert.Equal(t, uint32(5), cfg.FailureThreshold)
	})

	t.Run("custom config overrides", func(t *testing.T) {
		cfg := CircuitBreakerConfig{
			MaxRequests:      5,
			Interval:         30 * time.Second,
			Timeout:          15 * time.Second,
			FailureThreshold: 3,
		}
		assert.Equal(t, uint32(5), cfg.MaxRequests)
		assert.Equal(t, 30*time.Second, cfg.Interval)
		assert.Equal(t, 15*time.Second, cfg.Timeout)
		assert.Equal(t, uint32(3), cfg.FailureThreshold)
	})
}

func TestCircuitBreaker_StateTransitions(t *testing.T) {
	cfg := CircuitBreakerConfig{
		MaxRequests:      1,
		Interval:         100 * time.Millisecond,
		Timeout:          100 * time.Millisecond,
		FailureThreshold: 3,
	}

	var stateChanges []string
	onStateChange := func(name string, from, to gobreaker.State) {
		stateChanges = append(stateChanges, name+": "+from.String()+" -> "+to.String())
	}

	cb := NewSTTCircuitBreaker(cfg, onStateChange)

	// Trigger 3 failures to open circuit
	for i := 0; i < 3; i++ {
		_, err := cb.Execute(func() (interface{}, error) {
			return nil, errors.New("simulated failure")
		})
		require.Error(t, err)
	}

	// Verify circuit is open
	_, err := cb.Execute(func() (interface{}, error) {
		return []byte("success"), nil
	})
	assert.Equal(t, gobreaker.ErrOpenState, err)

	// Wait for timeout and verify half-open -> closed transition
	time.Sleep(150 * time.Millisecond)

	// Successful request should close circuit
	result, err := cb.Execute(func() (interface{}, error) {
		return []byte("success"), nil
	})
	require.NoError(t, err)
	assert.Equal(t, []byte("success"), result)

	// Verify state changes were recorded
	assert.GreaterOrEqual(t, len(stateChanges), 1)
}

func TestCircuitBreaker_SeparateBreakers(t *testing.T) {
	cfg := CircuitBreakerConfig{
		MaxRequests:      1,
		Interval:         100 * time.Millisecond,
		Timeout:          100 * time.Millisecond,
		FailureThreshold: 2,
	}

	sttCB := NewSTTCircuitBreaker(cfg, nil)
	ttsCB := NewTTSCircuitBreaker(cfg, nil)

	// Open STT circuit
	for i := 0; i < 2; i++ {
		_, _ = sttCB.Execute(func() (interface{}, error) {
			return nil, errors.New("stt failure")
		})
	}

	// Verify STT is open
	_, err := sttCB.Execute(func() (interface{}, error) {
		return []byte("success"), nil
	})
	assert.Equal(t, gobreaker.ErrOpenState, err)

	// Verify TTS still works
	result, err := ttsCB.Execute(func() (interface{}, error) {
		return []byte("tts success"), nil
	})
	require.NoError(t, err)
	assert.Equal(t, []byte("tts success"), result)

	// Open TTS circuit
	for i := 0; i < 2; i++ {
		_, _ = ttsCB.Execute(func() (interface{}, error) {
			return nil, errors.New("tts failure")
		})
	}

	// Verify TTS is now open
	_, err = ttsCB.Execute(func() (interface{}, error) {
		return []byte("success"), nil
	})
	assert.Equal(t, gobreaker.ErrOpenState, err)
}

func TestCircuitBreaker_IsSuccessful_4xxNotCounted(t *testing.T) {
	cfg := CircuitBreakerConfig{
		MaxRequests:      1,
		Interval:         100 * time.Millisecond,
		Timeout:          100 * time.Millisecond,
		FailureThreshold: 2,
	}

	cb := NewSTTCircuitBreaker(cfg, nil)

	// Execute 4xx-like errors (should NOT count as failures)
	for i := 0; i < 5; i++ {
		_, err := cb.Execute(func() (interface{}, error) {
			return nil, errors.New("400 bad request: invalid input")
		})
		require.Error(t, err)
	}

	// Circuit should still be closed (4xx doesn't count)
	result, err := cb.Execute(func() (interface{}, error) {
		return []byte("success"), nil
	})
	require.NoError(t, err)
	assert.Equal(t, []byte("success"), result)

	// Now trigger 5xx errors (should count)
	for i := 0; i < 2; i++ {
		_, _ = cb.Execute(func() (interface{}, error) {
			return nil, errors.New("500 internal server error")
		})
	}

	// Circuit should be open
	_, err = cb.Execute(func() (interface{}, error) {
		return []byte("success"), nil
	})
	assert.Equal(t, gobreaker.ErrOpenState, err)
}

func TestIsMockMode(t *testing.T) {
	t.Run("mock mode enabled", func(t *testing.T) {
		os.Setenv("AI_PROVIDER_MODE", "mock")
		defer os.Unsetenv("AI_PROVIDER_MODE")
		assert.True(t, IsMockMode())
	})

	t.Run("mock mode disabled", func(t *testing.T) {
		os.Setenv("AI_PROVIDER_MODE", "production")
		defer os.Unsetenv("AI_PROVIDER_MODE")
		assert.False(t, IsMockMode())
	})

	t.Run("mock mode unset", func(t *testing.T) {
		os.Unsetenv("AI_PROVIDER_MODE")
		assert.False(t, IsMockMode())
	})
}

func TestIsCircuitOpen(t *testing.T) {
	assert.True(t, IsCircuitOpen(gobreaker.ErrOpenState))
	assert.False(t, IsCircuitOpen(errors.New("some other error")))
	assert.False(t, IsCircuitOpen(nil))
}

func TestCircuitBreakers_New(t *testing.T) {
	cfg := DefaultCircuitBreakerConfig()

	breakers := NewCircuitBreakers(cfg, nil)
	require.NotNil(t, breakers)
	require.NotNil(t, breakers.STT)
	require.NotNil(t, breakers.TTS)

	// Verify they have different names
	assert.Equal(t, "sarvam-stt", breakers.STT.Name())
	assert.Equal(t, "sarvam-tts", breakers.TTS.Name())
}

func TestLoadCircuitBreakerConfig(t *testing.T) {
	t.Run("default values", func(t *testing.T) {
		os.Unsetenv("CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD")
		os.Unsetenv("CIRCUIT_BREAKER_STT_INTERVAL_SECONDS")
		os.Unsetenv("CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS")

		cfg := LoadCircuitBreakerConfig()
		assert.Equal(t, uint32(5), cfg.FailureThreshold)
		assert.Equal(t, 60*time.Second, cfg.Interval)
		assert.Equal(t, 30*time.Second, cfg.Timeout)
	})

	t.Run("environment overrides", func(t *testing.T) {
		os.Setenv("CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD", "10")
		os.Setenv("CIRCUIT_BREAKER_STT_INTERVAL_SECONDS", "120")
		os.Setenv("CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS", "60")
		defer func() {
			os.Unsetenv("CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD")
			os.Unsetenv("CIRCUIT_BREAKER_STT_INTERVAL_SECONDS")
			os.Unsetenv("CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS")
		}()

		cfg := LoadCircuitBreakerConfig()
		assert.Equal(t, uint32(10), cfg.FailureThreshold)
		assert.Equal(t, 120*time.Second, cfg.Interval)
		assert.Equal(t, 60*time.Second, cfg.Timeout)
	})

	t.Run("invalid values ignored", func(t *testing.T) {
		os.Setenv("CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD", "invalid")
		os.Setenv("CIRCUIT_BREAKER_STT_INTERVAL_SECONDS", "-1")
		defer func() {
			os.Unsetenv("CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD")
			os.Unsetenv("CIRCUIT_BREAKER_STT_INTERVAL_SECONDS")
		}()

		cfg := LoadCircuitBreakerConfig()
		assert.Equal(t, uint32(5), cfg.FailureThreshold) // default
		assert.Equal(t, 60*time.Second, cfg.Interval)    // default
	})
}
