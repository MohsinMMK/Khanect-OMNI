package agent

import (
	"testing"
	"time"

	"backend/agent"
	"github.com/prometheus/client_golang/prometheus/testutil"
	"github.com/sony/gobreaker"
)

func TestRecordVoiceSessionStarted(t *testing.T) {
	collector := NewPrometheusMetricsCollector()

	collector.RecordVoiceSessionStarted("tenant-123", "en")

	value := testutil.ToFloat64(ActiveSessions.WithLabelValues("hash:tenant-12"))
	if value != 1 {
		t.Errorf("Expected ActiveSessions=1, got %f", value)
	}
}

func TestRecordCircuitBreakerStateChange(t *testing.T) {
	collector := NewPrometheusMetricsCollector()

	// Test state change from closed to open
	collector.RecordCircuitBreakerStateChange("sarvam-stt", gobreaker.StateClosed, gobreaker.StateOpen)

	value := testutil.ToFloat64(CircuitBreakerState.WithLabelValues("sarvam-stt"))
	if value != float64(gobreaker.StateOpen) {
		t.Errorf("Expected CircuitBreakerState=%d, got %f", gobreaker.StateOpen, value)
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

func TestLiveKitMetrics(t *testing.T) {
	collector := NewPrometheusMetricsCollector()

	// Test room join
	collector.RecordLiveKitRoomJoined("tenant-123", "success")
	count := testutil.CollectAndCount(LiveKitRoomJoinsTotal)
	if count == 0 {
		t.Error("Expected LiveKitRoomJoinsTotal metric to be collected")
	}

	// Test room disconnect
	collector.RecordLiveKitRoomDisconnected("tenant-123", "disconnected")
	count = testutil.CollectAndCount(LiveKitRoomDisconnectsTotal)
	if count == 0 {
		t.Error("Expected LiveKitRoomDisconnectsTotal metric to be collected")
	}

	// Test reconnect
	collector.RecordLiveKitReconnect("tenant-123", "success")
	count = testutil.CollectAndCount(LiveKitReconnectsTotal)
	if count == 0 {
		t.Error("Expected LiveKitReconnectsTotal metric to be collected")
	}

	// Test audio publish failure
	collector.RecordLiveKitAudioPublishFailure("tenant-123")
	count = testutil.CollectAndCount(LiveKitAudioPublishFailuresTotal)
	if count == 0 {
		t.Error("Expected LiveKitAudioPublishFailuresTotal metric to be collected")
	}

	// Test active room gauge
	collector.RecordLiveKitActiveRoomChange("tenant-123", 1)
	value := testutil.ToFloat64(LiveKitActiveRooms.WithLabelValues("hash:tenant-12"))
	if value != 1 {
		t.Errorf("Expected LiveKitActiveRooms=1, got %f", value)
	}

	collector.RecordLiveKitActiveRoomChange("tenant-123", -1)
	value = testutil.ToFloat64(LiveKitActiveRooms.WithLabelValues("hash:tenant-12"))
	if value != 0 {
		t.Errorf("Expected LiveKitActiveRooms=0, got %f", value)
	}
}
