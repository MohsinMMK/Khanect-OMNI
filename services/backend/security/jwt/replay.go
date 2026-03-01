// Package jwt provides JWT security validation for the Khanect backend.
package jwt

import (
	"context"
	"encoding/json"
	"fmt"
	"time"
)

// ReplayCache is the interface for replay protection storage.
type ReplayCache interface {
	// IsReplay checks if the given JTI has been seen before.
	IsReplay(ctx context.Context, jti string) (bool, error)

	// MarkUsed marks the given JTI as used with the specified TTL.
	MarkUsed(ctx context.Context, jti string, ttl time.Duration) error
}

// SecurityEvent represents a logged security event.
type SecurityEvent struct {
	Timestamp     time.Time `json:"timestamp"`
	EventType     string    `json:"event_type"`
	CorrelationID string    `json:"correlation_id"`
	Details       string    `json:"details"`
	MaskedToken   string    `json:"masked_token,omitempty"`
	UserID        string    `json:"user_id,omitempty"`
	TenantID      string    `json:"tenant_id,omitempty"`
	SourceIP      string    `json:"source_ip,omitempty"`
}

// SecurityEventLogger is the interface for logging security events.
type SecurityEventLogger interface {
	LogEvent(ctx context.Context, event SecurityEvent)
}

// RedisReplayCache implements ReplayCache using Redis.
type RedisReplayCache struct {
	client RedisClient
	prefix string
}

// RedisClient is the interface for Redis operations.
type RedisClient interface {
	Get(ctx context.Context, key string) (string, error)
	Set(ctx context.Context, key string, value string, ttl time.Duration) error
	Exists(ctx context.Context, key string) (bool, error)
}

// NewRedisReplayCache creates a new Redis-backed replay cache.
func NewRedisReplayCache(client RedisClient, prefix string) *RedisReplayCache {
	if prefix == "" {
		prefix = "jwt:replay:"
	}
	return &RedisReplayCache{
		client: client,
		prefix: prefix,
	}
}

// IsReplay checks if the JTI exists in Redis.
func (r *RedisReplayCache) IsReplay(ctx context.Context, jti string) (bool, error) {
	key := r.prefix + jti
	exists, err := r.client.Exists(ctx, key)
	if err != nil {
		return false, fmt.Errorf("redis exists check failed: %w", err)
	}
	return exists, nil
}

// MarkUsed stores the JTI in Redis with the specified TTL.
func (r *RedisReplayCache) MarkUsed(ctx context.Context, jti string, ttl time.Duration) error {
	key := r.prefix + jti

	// Store metadata about the token usage
	metadata := map[string]interface{}{
		"jti":        jti,
		"used_at":    time.Now().UTC().Format(time.RFC3339),
		"expires_at": time.Now().UTC().Add(ttl).Format(time.RFC3339),
	}

	value, err := json.Marshal(metadata)
	if err != nil {
		return fmt.Errorf("failed to marshal metadata: %w", err)
	}

	if err := r.client.Set(ctx, key, string(value), ttl); err != nil {
		return fmt.Errorf("redis set failed: %w", err)
	}
	return nil
}

// InMemoryReplayCache implements ReplayCache using an in-memory map.
// This is suitable for testing and single-instance deployments only.
type InMemoryReplayCache struct {
	entries map[string]time.Time // jti -> expiration time
}

// NewInMemoryReplayCache creates a new in-memory replay cache.
func NewInMemoryReplayCache() *InMemoryReplayCache {
	return &InMemoryReplayCache{
		entries: make(map[string]time.Time),
	}
}

// IsReplay checks if the JTI exists in the cache and hasn't expired.
func (m *InMemoryReplayCache) IsReplay(ctx context.Context, jti string) (bool, error) {
	expiry, exists := m.entries[jti]
	if !exists {
		return false, nil
	}

	// Check if entry has expired
	if time.Now().UTC().After(expiry) {
		// Clean up expired entry
		delete(m.entries, jti)
		return false, nil
	}

	return true, nil
}

// MarkUsed adds the JTI to the cache.
func (m *InMemoryReplayCache) MarkUsed(ctx context.Context, jti string, ttl time.Duration) error {
	m.entries[jti] = time.Now().UTC().Add(ttl)
	return nil
}

// Cleanup removes expired entries from the cache.
func (m *InMemoryReplayCache) Cleanup() {
	now := time.Now().UTC()
	for jti, expiry := range m.entries {
		if now.After(expiry) {
			delete(m.entries, jti)
		}
	}
}

// Size returns the current number of entries in the cache.
func (m *InMemoryReplayCache) Size() int {
	return len(m.entries)
}

// NoOpReplayCache is a ReplayCache that does nothing (for testing/mocking).
type NoOpReplayCache struct{}

// NewNoOpReplayCache creates a new no-op replay cache.
func NewNoOpReplayCache() *NoOpReplayCache {
	return &NoOpReplayCache{}
}

// IsReplay always returns false.
func (n *NoOpReplayCache) IsReplay(ctx context.Context, jti string) (bool, error) {
	return false, nil
}

// MarkUsed does nothing.
func (n *NoOpReplayCache) MarkUsed(ctx context.Context, jti string, ttl time.Duration) error {
	return nil
}

// StructuredEventLogger logs security events in a structured format.
type StructuredEventLogger struct {
	output func(ctx context.Context, event SecurityEvent)
}

// NewStructuredEventLogger creates a new structured event logger.
func NewStructuredEventLogger(output func(ctx context.Context, event SecurityEvent)) *StructuredEventLogger {
	return &StructuredEventLogger{output: output}
}

// LogEvent logs a security event.
func (s *StructuredEventLogger) LogEvent(ctx context.Context, event SecurityEvent) {
	if s.output != nil {
		s.output(ctx, event)
	}
}

// JSONEventLogger creates a logger that outputs JSON to the provided function.
func JSONEventLogger(writeFunc func([]byte)) SecurityEventLogger {
	return NewStructuredEventLogger(func(ctx context.Context, event SecurityEvent) {
		data, err := json.Marshal(event)
		if err != nil {
			return
		}
		writeFunc(data)
	})
}

// NoOpEventLogger is a SecurityEventLogger that does nothing.
type NoOpEventLogger struct{}

// LogEvent does nothing.
func (n *NoOpEventLogger) LogEvent(ctx context.Context, event SecurityEvent) {}

// ReplayStats holds statistics about replay cache operations.
type ReplayStats struct {
	TotalChecks   int64
	ReplaysFound  int64
	MarkedUsed    int64
	Errors        int64
	LastError     string
	LastErrorTime time.Time
}

// InstrumentedReplayCache wraps a ReplayCache with metrics.
type InstrumentedReplayCache struct {
	cache  ReplayCache
	stats  *ReplayStats
}

// NewInstrumentedReplayCache creates an instrumented replay cache.
func NewInstrumentedReplayCache(cache ReplayCache) *InstrumentedReplayCache {
	return &InstrumentedReplayCache{
		cache: cache,
		stats: &ReplayStats{},
	}
}

// IsReplay checks for replay and records metrics.
func (i *InstrumentedReplayCache) IsReplay(ctx context.Context, jti string) (bool, error) {
	i.stats.TotalChecks++
	isReplay, err := i.cache.IsReplay(ctx, jti)
	if err != nil {
		i.stats.Errors++
		i.stats.LastError = err.Error()
		i.stats.LastErrorTime = time.Now().UTC()
		return false, err
	}
	if isReplay {
		i.stats.ReplaysFound++
	}
	return isReplay, nil
}

// MarkUsed marks as used and records metrics.
func (i *InstrumentedReplayCache) MarkUsed(ctx context.Context, jti string, ttl time.Duration) error {
	err := i.cache.MarkUsed(ctx, jti, ttl)
	if err != nil {
		i.stats.Errors++
		i.stats.LastError = err.Error()
		i.stats.LastErrorTime = time.Now().UTC()
		return err
	}
	i.stats.MarkedUsed++
	return nil
}

// Stats returns current statistics.
func (i *InstrumentedReplayCache) Stats() ReplayStats {
	return *i.stats
}

// JTIValidator provides additional JTI validation utilities.
type JTIValidator struct {
	minLength int
	maxLength int
}

// NewJTIValidator creates a new JTI validator with length constraints.
func NewJTIValidator(minLength, maxLength int) *JTIValidator {
	if minLength < 1 {
		minLength = 16
	}
	if maxLength < minLength {
		maxLength = 256
	}
	return &JTIValidator{
		minLength: minLength,
		maxLength: maxLength,
	}
}

// Validate checks if a JTI meets requirements.
func (v *JTIValidator) Validate(jti string) error {
	if jti == "" {
		return fmt.Errorf("JTI is empty")
	}

	if len(jti) < v.minLength {
		return fmt.Errorf("JTI too short: %d < %d", len(jti), v.minLength)
	}

	if len(jti) > v.maxLength {
		return fmt.Errorf("JTI too long: %d > %d", len(jti), v.maxLength)
	}

	// Check for reasonable characters (alphanumeric, hyphens, underscores)
	for _, c := range jti {
		if !isValidJTIChar(c) {
			return fmt.Errorf("JTI contains invalid character: %c", c)
		}
	}

	return nil
}

func isValidJTIChar(c rune) bool {
	return (c >= 'a' && c <= 'z') ||
		(c >= 'A' && c <= 'Z') ||
		(c >= '0' && c <= '9') ||
		c == '-' || c == '_' || c == '.'
}
