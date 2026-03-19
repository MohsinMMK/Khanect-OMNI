package agent

import (
	"testing"
	"time"

	"backend/agent"
	"github.com/prometheus/client_golang/prometheus/testutil"
)

func TestRecordVoiceSessionStarted(t *testing.T) {
	collector := NewPrometheusMetricsCollector()

	collector.RecordVoiceSessionStarted("tenant-123", "en")

	value := testutil.ToFloat64(ActiveSessions.WithLabelValues("hash:tenant-12"))
	if value != 1 {
		t.Errorf("Expected ActiveSessions=1, got %f", value)
	}
}

func TestRecordVoiceSessionEnded(t *testing.T) {
	collector := NewPrometheusMetricsCollector()

	collector.RecordVoiceSessionStarted("tenant-123", "en")
	collector.RecordVoiceSessionEnded("tenant-123", "en", "success", 30*time.Second)

	active := testutil.ToFloat64(ActiveSessions.WithLabelValues("hash:tenant-12"))
	if active != 0 {
		t.Errorf("Expected ActiveSessions=0 after end, got %f", active)
	}
}

func TestRecordEscalation(t *testing.T) {
	collector := NewPrometheusMetricsCollector()

	collector.RecordEscalation("tenant-123", agent.EscalationP0Emergency)

	count := testutil.CollectAndCount(EscalationsTotal)
	if count == 0 {
		t.Error("Expected EscalationsTotal metric to be collected")
	}
}

func TestRecordP0Trigger(t *testing.T) {
	collector := NewPrometheusMetricsCollector()

	collector.RecordP0Trigger("tenant-123", "chest pain")

	count := testutil.CollectAndCount(P0TriggersTotal)
	if count == 0 {
		t.Error("Expected P0TriggersTotal metric to be collected")
	}
}

func TestHashTenantID(t *testing.T) {
	tests := []struct {
		input    string
		expected string
	}{
		{"", "unknown"},
		{"tenant-123-uuid", "hash:tenant-1"},
		{"abc", "hash:abc"},
	}

	for _, tt := range tests {
		result := hashTenantID(tt.input)
		if result != tt.expected {
			t.Errorf("hashTenantID(%q) = %q, want %q", tt.input, result, tt.expected)
		}
	}
}
