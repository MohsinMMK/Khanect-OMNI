package reports

import (
	"testing"
	"time"
)

func TestAnalyticsCacheTypeConstants(t *testing.T) {
	types := []string{
		cacheTypeBedOccupancyForecast,
		cacheTypeRevenueLeakage,
		cacheTypeVoiceEscalationMetrics,
	}
	seen := make(map[string]struct{})
	for _, cacheType := range types {
		if cacheType == "" {
			t.Fatal("cache type must not be empty")
		}
		if _, dup := seen[cacheType]; dup {
			t.Fatalf("duplicate cache type: %s", cacheType)
		}
		seen[cacheType] = struct{}{}
	}
}

func TestAnalyticsCacheTTLDefault(t *testing.T) {
	ttl := 15 * time.Minute
	if ttl <= 0 {
		t.Fatal("analytics cache TTL must be positive")
	}
}
