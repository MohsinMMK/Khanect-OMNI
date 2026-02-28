// Package auth provides observability metrics for authentication flows.
//
// This package implements Prometheus metrics for:
//   - Auth success/failure rates
//   - Token refresh rates
//   - Latency histograms (validation, refresh)
//   - Active session counts by tenant
//
// All metrics follow Phase 09 observability patterns and include
// proper labeling for multi-tenant healthcare environments.
package auth

import (
	"time"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

// Metric namespaces and subsystems
const (
	namespace = "khanect"
	subsystem = "auth"
)

// Prometheus metrics for auth observability
var (
	// AuthAttemptsTotal tracks all authentication attempts with outcome labels
	// Labels: outcome=[success|failure], reason=[missing_token|invalid_format|expired|invalid_signature|invalid_claims|malformed|replay|other]
	AuthAttemptsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "attempts_total",
			Help:      "Total number of authentication attempts",
		},
		[]string{"outcome", "reason"},
	)

	// AuthLatencyHistogram tracks authentication latency in seconds
	// Buckets: 1ms, 5ms, 10ms, 25ms, 50ms, 100ms, 250ms, 500ms, 1s, 2.5s, 5s, 10s
	AuthLatencyHistogram = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "latency_seconds",
			Help:      "Authentication latency in seconds",
			Buckets:   []float64{0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10},
		},
		[]string{"operation"},
	)

	// TokenRefreshTotal tracks token refresh operations
	// Labels: outcome=[success|failure], reason=[expired|revoked|invalid|network|other]
	TokenRefreshTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "token_refresh_total",
			Help:      "Total number of token refresh operations",
		},
		[]string{"outcome", "reason"},
	)

	// TokenRefreshLatency tracks token refresh latency
	TokenRefreshLatency = promauto.NewHistogram(
		prometheus.HistogramOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "token_refresh_latency_seconds",
			Help:      "Token refresh latency in seconds",
			Buckets:   []float64{0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5},
		},
	)

	// ActiveSessionsGauge tracks active sessions by tenant
	// Labels: tenant_hash (hashed tenant ID for privacy)
	ActiveSessionsGauge = promauto.NewGaugeVec(
		prometheus.GaugeOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "active_sessions",
			Help:      "Number of active authenticated sessions by tenant (tenant ID hashed)",
		},
		[]string{"tenant_hash"},
	)

	// ActiveSessionsTotal tracks total active sessions across all tenants
	ActiveSessionsTotal = promauto.NewGauge(
		prometheus.GaugeOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "active_sessions_total",
			Help:      "Total number of active authenticated sessions across all tenants",
		},
	)

	// SecurityEventsTotal tracks security-related events
	// Labels: event_type=[replay_detected|invalid_signature|clock_skew|suspicious_refresh|brute_force_attempt]
	SecurityEventsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "security_events_total",
			Help:      "Total number of security events detected",
		},
		[]string{"event_type", "severity"},
	)

	// ValidationLatencyHistogram tracks JWT validation latency by validation type
	// Labels: type=[signature|claims|expiry|full]
	ValidationLatencyHistogram = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "validation_latency_seconds",
			Help:      "JWT validation latency in seconds by validation type",
			Buckets:   []float64{0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5},
		},
		[]string{"validation_type"},
	)

	// TokenTypeCounter tracks token usage by type
	// Labels: token_type=[access|refresh|id]
	TokenTypeCounter = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "token_usage_total",
			Help:      "Total number of tokens used by type",
		},
		[]string{"token_type"},
	)

	// ClockSkewDetected tracks clock skew issues
	// Labels: direction=[ahead|behind]
	ClockSkewDetected = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "clock_skew_detected_total",
			Help:      "Total number of clock skew issues detected",
		},
		[]string{"direction"},
	)

	// UnusualRefreshPatterns tracks suspicious token refresh patterns
	// Labels: pattern=[rapid_fire|off_hours|geographic_anomaly]
	UnusualRefreshPatterns = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Namespace: namespace,
			Subsystem: subsystem,
			Name:      "unusual_refresh_patterns_total",
			Help:      "Total number of unusual token refresh patterns detected",
		},
		[]string{"pattern"},
	)
)

// RecordAuthSuccess records a successful authentication attempt
func RecordAuthSuccess() {
	AuthAttemptsTotal.WithLabelValues("success", "").Inc()
}

// RecordAuthFailure records a failed authentication attempt with reason
func RecordAuthFailure(reason string) {
	AuthAttemptsTotal.WithLabelValues("failure", reason).Inc()
}

// RecordAuthLatency records the latency of an auth operation
func RecordAuthLatency(operation string, duration time.Duration) {
	AuthLatencyHistogram.WithLabelValues(operation).Observe(duration.Seconds())
}

// RecordTokenRefreshSuccess records a successful token refresh
func RecordTokenRefreshSuccess() {
	TokenRefreshTotal.WithLabelValues("success", "").Inc()
}

// RecordTokenRefreshFailure records a failed token refresh with reason
func RecordTokenRefreshFailure(reason string) {
	TokenRefreshTotal.WithLabelValues("failure", reason).Inc()
}

// RecordTokenRefreshLatency records token refresh latency
func RecordTokenRefreshLatency(duration time.Duration) {
	TokenRefreshLatency.Observe(duration.Seconds())
}

// RecordSecurityEvent records a security-related event
func RecordSecurityEvent(eventType, severity string) {
	SecurityEventsTotal.WithLabelValues(eventType, severity).Inc()
}

// RecordValidationLatency records JWT validation latency
func RecordValidationLatency(validationType string, duration time.Duration) {
	ValidationLatencyHistogram.WithLabelValues(validationType).Observe(duration.Seconds())
}

// RecordTokenUsage records token usage by type
func RecordTokenUsage(tokenType string) {
	TokenTypeCounter.WithLabelValues(tokenType).Inc()
}

// RecordClockSkew records a clock skew detection
func RecordClockSkew(direction string) {
	ClockSkewDetected.WithLabelValues(direction).Inc()
}

// RecordUnusualRefreshPattern records an unusual refresh pattern
func RecordUnusualRefreshPattern(pattern string) {
	UnusualRefreshPatterns.WithLabelValues(pattern).Inc()
}

// UpdateActiveSessions updates the active session count for a tenant
// tenantHash should be a hashed/anonymized tenant identifier
func UpdateActiveSessions(tenantHash string, count float64) {
	ActiveSessionsGauge.WithLabelValues(tenantHash).Set(count)
}

// UpdateTotalActiveSessions updates the total active session count
func UpdateTotalActiveSessions(count float64) {
	ActiveSessionsTotal.Set(count)
}

// AuthOutcome reasons for failure labeling
const (
	AuthFailureMissingToken      = "missing_token"
	AuthFailureInvalidFormat     = "invalid_format"
	AuthFailureExpired           = "expired"
	AuthFailureInvalidSignature  = "invalid_signature"
	AuthFailureInvalidClaims     = "invalid_claims"
	AuthFailureMalformed         = "malformed"
	AuthFailureReplay            = "replay"
	AuthFailureInvalidIssuer     = "invalid_issuer"
	AuthFailureInvalidAudience   = "invalid_audience"
	AuthFailureTokenNotYetValid  = "not_yet_valid"
	AuthFailureOther             = "other"
)

// Refresh failure reasons
const (
	RefreshFailureExpired   = "expired"
	RefreshFailureRevoked   = "revoked"
	RefreshFailureInvalid   = "invalid"
	RefreshFailureNetwork   = "network"
	RefreshFailureOther     = "other"
)

// Security event types
const (
	SecurityEventReplayDetected      = "replay_detected"
	SecurityEventInvalidSignature    = "invalid_signature"
	SecurityEventClockSkew           = "clock_skew"
	SecurityEventSuspiciousRefresh   = "suspicious_refresh"
	SecurityEventBruteForceAttempt   = "brute_force_attempt"
)

// Severity levels
const (
	SeverityCritical = "critical"
	SeverityHigh     = "high"
	SeverityMedium   = "medium"
	SeverityLow      = "low"
)

// Validation types
const (
	ValidationTypeSignature = "signature"
	ValidationTypeClaims    = "claims"
	ValidationTypeExpiry    = "expiry"
	ValidationTypeFull      = "full"
)

// Token types
const (
	TokenTypeAccess  = "access"
	TokenTypeRefresh = "refresh"
	TokenTypeID      = "id"
)

// Clock skew directions
const (
	ClockSkewAhead  = "ahead"
	ClockSkewBehind = "behind"
)

// Refresh pattern types
const (
	RefreshPatternRapidFire         = "rapid_fire"
	RefreshPatternOffHours          = "off_hours"
	RefreshPatternGeographicAnomaly = "geographic_anomaly"
)

// Auth operations for latency tracking
const (
	AuthOperationValidate   = "validate"
	AuthOperationRefresh    = "refresh"
	AuthOperationLogout     = "logout"
	AuthOperationMiddleware = "middleware"
)
