// Package auth provides alert configuration and detection for authentication flows.
//
// This package implements:
//   - High auth failure rate detection
//   - Replay attack detection
//   - Unusual token refresh pattern detection
//   - Clock skew issue detection
//
// Alert rules are defined as PrometheusRule YAML configurations
// and as Go functions for programmatic use.
package auth

import (
	"context"
	"sync"
	"time"
)

// AlertSeverity represents the severity of an alert
type AlertSeverity string

const (
	AlertSeverityP1Critical AlertSeverity = "p1-critical"
	AlertSeverityP2High     AlertSeverity = "p2-high"
	AlertSeverityP3Medium   AlertSeverity = "p3-medium"
	AlertSeverityP4Low      AlertSeverity = "p4-low"
)

// Alert represents a detected alert condition
type Alert struct {
	Name          string                 `json:"name"`
	Severity      AlertSeverity          `json:"severity"`
	Message       string                 `json:"message"`
	Timestamp     time.Time              `json:"timestamp"`
	CorrelationID string                 `json:"correlation_id,omitempty"`
	Labels        map[string]string      `json:"labels"`
	Annotations   map[string]string      `json:"annotations"`
}

// AlertHandler is a function that handles alerts
type AlertHandler func(alert Alert)

// AlertManager manages auth-related alerts
type AlertManager struct {
	handlers []AlertHandler
	mu       sync.RWMutex
	
	// Detection state
	failureWindow    *SlidingWindow
	refreshWindow    *SlidingWindow
	clockSkewHistory map[string]*ClockSkewRecord
}

// ClockSkewRecord tracks clock skew for a user
type ClockSkewRecord struct {
	UserID         string
	FirstSeen      time.Time
	SkewCount      int
	TotalSkew      time.Duration
	LastDirection  string
}

// SlidingWindow maintains a sliding window of events for rate detection
type SlidingWindow struct {
	events []time.Time
	window time.Duration
	mu     sync.RWMutex
}

// NewSlidingWindow creates a new sliding window
func NewSlidingWindow(window time.Duration) *SlidingWindow {
	return &SlidingWindow{
		events: make([]time.Time, 0),
		window: window,
	}
}

// Add adds an event to the window
func (sw *SlidingWindow) Add(t time.Time) {
	sw.mu.Lock()
	defer sw.mu.Unlock()
	
	// Clean old events
	cutoff := t.Add(-sw.window)
	newEvents := make([]time.Time, 0, len(sw.events))
	for _, e := range sw.events {
		if e.After(cutoff) {
			newEvents = append(newEvents, e)
		}
	}
	
	sw.events = append(newEvents, t)
}

// Count returns the number of events in the window
func (sw *SlidingWindow) Count() int {
	sw.mu.RLock()
	defer sw.mu.RUnlock()
	
	// Clean old events
	cutoff := time.Now().Add(-sw.window)
	count := 0
	for _, e := range sw.events {
		if e.After(cutoff) {
			count++
		}
	}
	return count
}

// Rate returns the rate of events per second
func (sw *SlidingWindow) Rate() float64 {
	return float64(sw.Count()) / sw.window.Seconds()
}

// NewAlertManager creates a new alert manager
func NewAlertManager() *AlertManager {
	return &AlertManager{
		handlers:         make([]AlertHandler, 0),
		failureWindow:    NewSlidingWindow(5 * time.Minute),
		refreshWindow:    NewSlidingWindow(5 * time.Minute),
		clockSkewHistory: make(map[string]*ClockSkewRecord),
	}
}

// RegisterHandler registers an alert handler
func (am *AlertManager) RegisterHandler(handler AlertHandler) {
	am.mu.Lock()
	defer am.mu.Unlock()
	am.handlers = append(am.handlers, handler)
}

// fireAlert fires an alert to all registered handlers
func (am *AlertManager) fireAlert(alert Alert) {
	am.mu.RLock()
	handlers := make([]AlertHandler, len(am.handlers))
	copy(handlers, am.handlers)
	am.mu.RUnlock()
	
	for _, handler := range handlers {
		go handler(alert)
	}
}

// CheckAuthFailureRate checks if the auth failure rate exceeds thresholds
func (am *AlertManager) CheckAuthFailureRate(ctx context.Context, correlationID string) {
	count := am.failureWindow.Count()
	rate := float64(count) / 5.0 // per minute over 5 minute window
	
	// P1: > 100 failures per minute (sustained)
	if rate > 100 {
		RecordSecurityEvent(SecurityEventBruteForceAttempt, SeverityCritical)
		am.fireAlert(Alert{
			Name:          "HighAuthFailureRate",
			Severity:      AlertSeverityP1Critical,
			Message:       "Auth failure rate exceeds critical threshold",
			Timestamp:     time.Now(),
			CorrelationID: correlationID,
			Labels: map[string]string{
				"alert":    "HighAuthFailureRate",
				"severity": "p1",
				"service":  "auth",
			},
			Annotations: map[string]string{
				"summary":     "Critical: High authentication failure rate detected",
				"description": "Auth failure rate is {{ $value }} failures/minute over 5 minutes",
				"runbook_url": "https://wiki.khanect.health/runbooks/auth-failure-rate",
				"dashboard":   "https://grafana.khanect.health/d/auth-overview",
			},
		})
		LogSecurityEvent(ctx, EventTypeBruteForceAttempt, SeverityCritical, "", "", map[string]interface{}{
			"failure_rate": rate,
			"window":       "5m",
		})
		return
	}
	
	// P2: > 20 failures per minute (sustained)
	if rate > 20 {
		am.fireAlert(Alert{
			Name:          "ElevatedAuthFailureRate",
			Severity:      AlertSeverityP2High,
			Message:       "Auth failure rate exceeds elevated threshold",
			Timestamp:     time.Now(),
			CorrelationID: correlationID,
			Labels: map[string]string{
				"alert":    "ElevatedAuthFailureRate",
				"severity": "p2",
				"service":  "auth",
			},
			Annotations: map[string]string{
				"summary":     "High: Elevated authentication failure rate",
				"description": "Auth failure rate is {{ $value }} failures/minute over 5 minutes",
				"runbook_url": "https://wiki.khanect.health/runbooks/auth-failure-rate",
				"dashboard":   "https://grafana.khanect.health/d/auth-overview",
			},
		})
	}
}

// DetectReplayAttack detects and handles token replay attempts
func (am *AlertManager) DetectReplayAttack(ctx context.Context, tokenID, userID, tenantID, correlationID string) {
	RecordSecurityEvent(SecurityEventReplayDetected, SeverityCritical)
	
	am.fireAlert(Alert{
		Name:          "TokenReplayDetected",
		Severity:      AlertSeverityP1Critical,
		Message:       "Token replay attack detected",
		Timestamp:     time.Now(),
		CorrelationID: correlationID,
		Labels: map[string]string{
			"alert":       "TokenReplayDetected",
			"severity":    "p1",
			"service":     "auth",
			"event_type":  "security",
		},
		Annotations: map[string]string{
			"summary":     "CRITICAL: Token replay attack detected",
			"description": "A token has been reused, indicating potential replay attack or token theft",
			"runbook_url": "https://wiki.khanect.health/runbooks/replay-attack",
			"dashboard":   "https://grafana.khanect.health/d/auth-security",
		},
	})
	
	LogReplayAttempt(ctx, tokenID, userID, tenantID)
}

// DetectUnusualRefreshPattern detects suspicious token refresh patterns
func (am *AlertManager) DetectUnusualRefreshPattern(ctx context.Context, userID, tenantID, correlationID string, refreshCount int, timeWindow time.Duration) {
	am.refreshWindow.Add(time.Now())
	
	// Rapid fire: > 10 refreshes in 1 minute
	if refreshCount > 10 && timeWindow < time.Minute {
		RecordUnusualRefreshPattern(RefreshPatternRapidFire)
		RecordSecurityEvent(SecurityEventSuspiciousRefresh, SeverityHigh)
		
		am.fireAlert(Alert{
			Name:          "RapidTokenRefresh",
			Severity:      AlertSeverityP2High,
			Message:       "Rapid token refresh pattern detected",
			Timestamp:     time.Now(),
			CorrelationID: correlationID,
			Labels: map[string]string{
				"alert":       "RapidTokenRefresh",
				"severity":    "p2",
				"service":     "auth",
				"pattern":     "rapid_fire",
			},
			Annotations: map[string]string{
				"summary":     "High: Rapid token refresh detected",
				"description": "User has refreshed token {{ $value }} times in {{ $window }}",
				"runbook_url": "https://wiki.khanect.health/runbooks/suspicious-refresh",
				"dashboard":   "https://grafana.khanect.health/d/auth-security",
			},
		})
		
		LogSecurityEvent(ctx, EventTypeSuspiciousRefresh, SeverityHigh, userID, tenantID, map[string]interface{}{
			"pattern":       "rapid_fire",
			"refresh_count": refreshCount,
			"time_window":   timeWindow.String(),
		})
		return
	}
	
	// Off-hours refresh (simplified - in production, check against user timezone)
	hour := time.Now().Hour()
	if hour < 6 || hour > 23 {
		RecordUnusualRefreshPattern(RefreshPatternOffHours)
		
		am.fireAlert(Alert{
			Name:          "OffHoursTokenRefresh",
			Severity:      AlertSeverityP3Medium,
			Message:       "Off-hours token refresh detected",
			Timestamp:     time.Now(),
			CorrelationID: correlationID,
			Labels: map[string]string{
				"alert":       "OffHoursTokenRefresh",
				"severity":    "p3",
				"service":     "auth",
				"pattern":     "off_hours",
			},
			Annotations: map[string]string{
				"summary":     "Medium: Off-hours token refresh",
				"description": "Token refresh at unusual hour: {{ $hour }}",
				"runbook_url": "https://wiki.khanect.health/runbooks/off-hours-activity",
			},
		})
	}
}

// DetectClockSkew detects and handles clock skew issues
func (am *AlertManager) DetectClockSkew(ctx context.Context, userID string, skew time.Duration, direction, correlationID string) {
	RecordClockSkew(direction)
	
	// Track in history
	record, exists := am.clockSkewHistory[userID]
	if !exists {
		record = &ClockSkewRecord{
			UserID:    userID,
			FirstSeen: time.Now(),
		}
		am.clockSkewHistory[userID] = record
	}
	record.SkewCount++
	record.TotalSkew += skew
	record.LastDirection = direction
	
	// Alert on significant skew (> 5 minutes)
	if skew > 5*time.Minute {
		severity := AlertSeverityP3Medium
		if skew > 15*time.Minute {
			severity = AlertSeverityP2High
		}
		
		am.fireAlert(Alert{
			Name:          "ClockSkewDetected",
			Severity:      severity,
			Message:       "Significant clock skew detected",
			Timestamp:     time.Now(),
			CorrelationID: correlationID,
			Labels: map[string]string{
				"alert":     "ClockSkewDetected",
				"severity":  string(severity),
				"service":   "auth",
				"direction": direction,
			},
			Annotations: map[string]string{
				"summary":     "Clock skew detected",
				"description": "Client clock is {{ $direction }} by {{ $skew }}",
				"runbook_url": "https://wiki.khanect.health/runbooks/clock-skew",
				"dashboard":   "https://grafana.khanect.health/d/auth-security",
			},
		})
		
		LogClockSkew(ctx, direction, skew, userID)
	}
}

// RecordAuthFailure records an auth failure for rate tracking
func (am *AlertManager) RecordAuthFailure() {
	am.failureWindow.Add(time.Now())
}

// RecordTokenRefresh records a token refresh
func (am *AlertManager) RecordTokenRefresh() {
	am.refreshWindow.Add(time.Now())
}

// PrometheusRuleYAML returns the PrometheusRule YAML for auth alerts
const PrometheusRuleYAML = `# Auth Observability Alerts for Phase 11
# PrometheusRule for authentication flow monitoring
# Phase: 11 - Auth Integration And JWT Gateway
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: auth-observability-alerts
  namespace: observability
  labels:
    app: prometheus-rules
    component: auth
    phase: "11"
spec:
  groups:
    # ============================================
    # P1 (Critical) Auth Alerts
    # ============================================
    - name: auth-p1-critical
      interval: 30s
      rules:
        # High Auth Failure Rate - Potential Brute Force
        - alert: HighAuthFailureRate
          expr: |
            (
              sum(rate(khanect_auth_attempts_total{outcome="failure"}[5m]))
              /
              sum(rate(khanect_auth_attempts_total[5m]))
            ) > 0.5
            and
            sum(rate(khanect_auth_attempts_total[5m])) > 0.1
          for: 2m
          labels:
            severity: p1
            priority: critical
            service: auth
            category: security
            team: security
          annotations:
            summary: "CRITICAL: High authentication failure rate"
            description: |
              Auth failure rate is {{ $value | humanizePercentage }} over 5 minutes.
              Potential brute force attack in progress.
            impact: |
              - User accounts may be compromised
              - Service availability at risk
              - Regulatory compliance concern
            runbook_url: "https://wiki.khanect.health/runbooks/auth-failure-rate"
            dashboard_url: "https://grafana.khanect.health/d/auth-overview"
            playbook_steps: |
              1. Check auth logs for source IPs
              2. Enable rate limiting if not already active
              3. Consider IP blocking for repeat offenders
              4. Notify security team

        # Token Replay Attack Detected
        - alert: TokenReplayDetected
          expr: |
            sum(rate(khanect_auth_security_events_total{event_type="replay_detected"}[1m])) > 0
          for: 1m
          labels:
            severity: p1
            priority: critical
            service: auth
            category: security
            team: security
          annotations:
            summary: "CRITICAL: Token replay attack detected"
            description: |
              Token replay attempts detected. Token may have been stolen or compromised.
            impact: |
              - Session hijacking in progress
              - User credentials potentially compromised
              - Immediate containment required
            runbook_url: "https://wiki.khanect.health/runbooks/replay-attack"
            dashboard_url: "https://grafana.khanect.health/d/auth-security"
            playbook_steps: |
              1. PAGE SECURITY ON-CALL IMMEDIATELY
              2. Identify affected user accounts
              3. Revoke all active tokens for affected users
              4. Force password reset
              5. Analyze access logs for unauthorized activity

    # ============================================
    # P2 (High) Auth Alerts
    # ============================================
    - name: auth-p2-high
      interval: 1m
      rules:
        # Elevated Auth Failure Rate
        - alert: ElevatedAuthFailureRate
          expr: |
            (
              sum(rate(khanect_auth_attempts_total{outcome="failure"}[5m]))
              /
              sum(rate(khanect_auth_attempts_total[5m]))
            ) > 0.2
            and
            sum(rate(khanect_auth_attempts_total[5m])) > 0.1
          for: 5m
          labels:
            severity: p2
            priority: high
            service: auth
            category: reliability
            team: auth
          annotations:
            summary: "HIGH: Elevated authentication failure rate"
            description: |
              Auth failure rate is {{ $value | humanizePercentage }} over 5 minutes.
            impact: |
              - User experience degraded
              - Support tickets likely to increase
              - Possible misconfiguration
            runbook_url: "https://wiki.khanect.health/runbooks/auth-failure-rate"
            dashboard_url: "https://grafana.khanect.health/d/auth-overview"

        # Rapid Token Refresh Pattern
        - alert: RapidTokenRefresh
          expr: |
            sum(rate(khanect_auth_unusual_refresh_patterns_total{pattern="rapid_fire"}[5m])) > 0
          for: 5m
          labels:
            severity: p2
            priority: high
            service: auth
            category: security
            team: auth
          annotations:
            summary: "HIGH: Rapid token refresh pattern detected"
            description: |
              User(s) refreshing tokens at an unusually high rate.
              Possible token leakage or misconfigured client.
            impact: |
              - Increased load on auth service
              - Potential token compromise
              - Client may need configuration fix
            runbook_url: "https://wiki.khanect.health/runbooks/suspicious-refresh"
            dashboard_url: "https://grafana.khanect.health/d/auth-security"

        # Invalid Signature Spike
        - alert: InvalidSignatureSpike
          expr: |
            sum(rate(khanect_auth_security_events_total{event_type="invalid_signature"}[5m])) > 10
          for: 5m
          labels:
            severity: p2
            priority: high
            service: auth
            category: security
            team: security
          annotations:
            summary: "HIGH: Spike in invalid token signatures"
            description: |
              Multiple invalid token signatures detected.
              Possible attack or client library issue.
            impact: |
              - Potential token forgery attempts
              - Service load increase
              - Client compatibility issues
            runbook_url: "https://wiki.khanect.health/runbooks/invalid-signatures"
            dashboard_url: "https://grafana.khanect.health/d/auth-security"

        # Token Refresh Failures
        - alert: TokenRefreshFailures
          expr: |
            (
              sum(rate(khanect_auth_token_refresh_total{outcome="failure"}[5m]))
              /
              sum(rate(khanect_auth_token_refresh_total[5m]))
            ) > 0.3
            and
            sum(rate(khanect_auth_token_refresh_total[5m])) > 0.1
          for: 5m
          labels:
            severity: p2
            priority: high
            service: auth
            category: reliability
            team: auth
          annotations:
            summary: "HIGH: Token refresh failure rate elevated"
            description: |
              Token refresh failure rate is {{ $value | humanizePercentage }}.
              Users may be experiencing session timeouts.
            impact: |
              - Users logged out unexpectedly
              - Poor user experience
              - Mobile app sync issues
            runbook_url: "https://wiki.khanect.health/runbooks/token-refresh-failures"
            dashboard_url: "https://grafana.khanect.health/d/token-health"

    # ============================================
    # P3 (Medium) Auth Alerts
    # ============================================
    - name: auth-p3-medium
      interval: 5m
      rules:
        # Clock Skew Detected
        - alert: ClockSkewDetected
          expr: |
            sum(rate(khanect_auth_clock_skew_detected_total[15m])) > 0
          for: 15m
          labels:
            severity: p3
            priority: medium
            service: auth
            category: reliability
            team: auth
          annotations:
            summary: "MEDIUM: Clock skew detected"
            description: |
              Client clocks are out of sync. This may cause token validation issues.
            impact: |
              - Token validation may fail
              - Users may see intermittent auth errors
              - NTP configuration issue likely
            runbook_url: "https://wiki.khanect.health/runbooks/clock-skew"
            dashboard_url: "https://grafana.khanect.health/d/auth-security"

        # Auth Latency High
        - alert: AuthLatencyHigh
          expr: |
            (
              histogram_quantile(0.95,
                sum(rate(khanect_auth_latency_seconds_bucket[5m])) by (le)
              ) > 1
            )
            and
            (
              sum(rate(khanect_auth_attempts_total[5m])) > 0.1
            )
          for: 5m
          labels:
            severity: p3
            priority: medium
            service: auth
            category: performance
            team: auth
          annotations:
            summary: "MEDIUM: Auth latency is high"
            description: |
              P95 auth latency is {{ $value }}s, exceeding 1s threshold.
            impact: |
              - Slow login experience
              - API request delays
              - User frustration
            runbook_url: "https://wiki.khanect.health/runbooks/auth-latency"
            dashboard_url: "https://grafana.khanect.health/d/auth-overview"

        # Off-Hours Token Refresh
        - alert: OffHoursTokenRefresh
          expr: |
            sum(rate(khanect_auth_unusual_refresh_patterns_total{pattern="off_hours"}[1h])) > 0
          for: 1h
          labels:
            severity: p3
            priority: medium
            service: auth
            category: security
            team: security
          annotations:
            summary: "MEDIUM: Off-hours token refresh pattern"
            description: |
              Token refreshes detected during off-hours.
              May indicate automated scripts or unusual activity.
            runbook_url: "https://wiki.khanect.health/runbooks/off-hours-activity"
            dashboard_url: "https://grafana.khanect.health/d/auth-security"

    # ============================================
    # Auth Health Recording Rules
    # ============================================
    - name: auth-health-records
      interval: 1m
      rules:
        # Record auth success rate
        - record: auth:success_rate:ratio_5m
          expr: |
            sum(rate(khanect_auth_attempts_total{outcome="success"}[5m]))
            /
            sum(rate(khanect_auth_attempts_total[5m]))

        # Record auth latency p95
        - record: auth:latency:p95_5m
          expr: |
            histogram_quantile(0.95,
              sum(rate(khanect_auth_latency_seconds_bucket[5m])) by (le)
            )

        # Record active sessions total
        - record: auth:active_sessions:total
          expr: |
            khanect_auth_active_sessions_total

        # Record token refresh rate
        - record: auth:token_refresh_rate:total_5m
          expr: |
            sum(rate(khanect_auth_token_refresh_total[5m]))
`

// GetPrometheusRuleYAML returns the PrometheusRule YAML configuration
func GetPrometheusRuleYAML() string {
	return PrometheusRuleYAML
}

// Global alert manager instance
var defaultAlertManager = NewAlertManager()

// SetDefaultAlertManager sets the global alert manager
func SetDefaultAlertManager(am *AlertManager) {
	defaultAlertManager = am
}

// GetDefaultAlertManager returns the global alert manager
func GetDefaultAlertManager() *AlertManager {
	return defaultAlertManager
}

// Convenience functions

// RegisterAlertHandler registers a handler on the default alert manager
func RegisterAlertHandler(handler AlertHandler) {
	defaultAlertManager.RegisterHandler(handler)
}

// DetectReplayAttack detects replay attacks using the default manager
func DetectReplayAttack(ctx context.Context, tokenID, userID, tenantID, correlationID string) {
	defaultAlertManager.DetectReplayAttack(ctx, tokenID, userID, tenantID, correlationID)
}

// DetectUnusualRefreshPattern detects unusual refresh using the default manager
func DetectUnusualRefreshPattern(ctx context.Context, userID, tenantID, correlationID string, refreshCount int, timeWindow time.Duration) {
	defaultAlertManager.DetectUnusualRefreshPattern(ctx, userID, tenantID, correlationID, refreshCount, timeWindow)
}

// DetectClockSkew detects clock skew using the default manager
func DetectClockSkew(ctx context.Context, userID string, skew time.Duration, direction, correlationID string) {
	defaultAlertManager.DetectClockSkew(ctx, userID, skew, direction, correlationID)
}

// RecordAuthFailureAlert records auth failure using the default manager
func RecordAuthFailureAlert() {
	defaultAlertManager.RecordAuthFailure()
}

// RecordTokenRefresh records token refresh using the default manager
func RecordTokenRefresh() {
	defaultAlertManager.RecordTokenRefresh()
}
