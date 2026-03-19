package agent

import (
	"time"

	"backend/agent"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

var (
	VoiceSessionsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "khanect_agent_voice_sessions_total",
			Help: "Total number of voice sessions initiated",
		},
		[]string{"tenant_id", "language", "outcome"},
	)

	EscalationsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "khanect_agent_escalations_total",
			Help: "Total number of escalations by reason",
		},
		[]string{"tenant_id", "reason"},
	)

	P0TriggersTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "khanect_agent_p0_triggers_total",
			Help: "Total number of P0 emergency triggers",
		},
		[]string{"tenant_id", "keyword_matched"},
	)

	ToolCallsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "khanect_agent_tool_calls_total",
			Help: "Total number of tool calls by name",
		},
		[]string{"tenant_id", "tool_name"},
	)

	RequestDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "khanect_agent_request_duration_seconds",
			Help:    "Request duration in seconds",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"operation"},
	)

	ActiveSessions = promauto.NewGaugeVec(
		prometheus.GaugeOpts{
			Name: "khanect_agent_active_sessions",
			Help: "Number of currently active voice sessions",
		},
		[]string{"tenant_id"},
	)

	CircuitBreakerState = promauto.NewGaugeVec(
		prometheus.GaugeOpts{
			Name: "khanect_agent_circuit_breaker_state",
			Help: "Circuit breaker state (0=closed, 1=open, 2=half-open)",
		},
		[]string{"service"},
	)
)

// PrometheusMetricsCollector implements agent.MetricsCollector
type PrometheusMetricsCollector struct{}

func NewPrometheusMetricsCollector() *PrometheusMetricsCollector {
	return &PrometheusMetricsCollector{}
}

func (p *PrometheusMetricsCollector) RecordCircuitBreakerStateChange(name string, from, to int) {
	CircuitBreakerState.WithLabelValues(name).Set(float64(to))
}

func (p *PrometheusMetricsCollector) RecordVoiceSessionStarted(tenantID, language string) {
	ActiveSessions.WithLabelValues(hashTenantID(tenantID)).Inc()
}

func (p *PrometheusMetricsCollector) RecordVoiceSessionEnded(tenantID, language, outcome string, duration time.Duration) {
	ActiveSessions.WithLabelValues(hashTenantID(tenantID)).Dec()
	VoiceSessionsTotal.WithLabelValues(hashTenantID(tenantID), language, outcome).Inc()
}

func (p *PrometheusMetricsCollector) RecordEscalation(tenantID string, reason agent.EscalationReason) {
	EscalationsTotal.WithLabelValues(hashTenantID(tenantID), string(reason)).Inc()
}

func (p *PrometheusMetricsCollector) RecordP0Trigger(tenantID, keyword string) {
	P0TriggersTotal.WithLabelValues(hashTenantID(tenantID), keyword).Inc()
}

func (p *PrometheusMetricsCollector) RecordToolCall(tenantID, toolName string) {
	ToolCallsTotal.WithLabelValues(hashTenantID(tenantID), toolName).Inc()
}

func (p *PrometheusMetricsCollector) RecordRequestDuration(operation string, duration time.Duration) {
	RequestDuration.WithLabelValues(operation).Observe(duration.Seconds())
}

func hashTenantID(tenantID string) string {
	if tenantID == "" {
		return "unknown"
	}
	return "hash:" + tenantID[:8]
}
