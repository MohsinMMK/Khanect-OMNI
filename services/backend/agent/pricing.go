package agent

import (
	"context"
	"sync"
	"time"
)

// LLMProvider represents supported LLM providers
// Uses Provider* constants from genkit.go to avoid redeclaration

type LLMProvider string

// PricingConfig holds per-provider pricing (cents per 1K tokens)
type PricingConfig struct {
	InputTokenCostCents  float64
	OutputTokenCostCents float64
}

var defaultPricing = map[LLMProvider]PricingConfig{
	// Use constants from genkit.go (cast to LLMProvider)
	LLMProvider(ProviderGoogle): {
		InputTokenCostCents:  0.03, // $0.30 per 1M tokens = $0.0003 per 1K
		OutputTokenCostCents: 0.25, // $2.50 per 1M tokens = $0.0025 per 1K
	},
	LLMProvider("openai"): {
		InputTokenCostCents:  0.15, // Placeholder
		OutputTokenCostCents: 0.60, // Placeholder
	},
	LLMProvider(ProviderAnthropic): {
		InputTokenCostCents:  0.80, // Placeholder
		OutputTokenCostCents: 2.40, // Placeholder
	},
}

// UsageTracker tracks LLM usage for cost monitoring
type UsageTracker struct {
	mu      sync.RWMutex
	records []UsageRecord
	daily   map[string]*DailyUsage // key: tenantID:date
}

// UsageRecord represents a single LLM call
type UsageRecord struct {
	Timestamp    time.Time
	TenantID     string
	SessionID    string
	Provider     LLMProvider
	Model        string
	InputTokens  int
	OutputTokens int
	CostCents    float64
	Operation    string // e.g., "intent_classification", "response_generation"
	DurationMs   int64
}

// DailyUsage aggregates usage by day
type DailyUsage struct {
	Date           string
	TenantID       string
	TotalCalls     int
	TotalTokens    int
	TotalCostCents float64
}

// NewUsageTracker creates a new usage tracker
func NewUsageTracker() *UsageTracker {
	return &UsageTracker{
		records: make([]UsageRecord, 0),
		daily:   make(map[string]*DailyUsage),
	}
}

// RecordUsage records LLM usage
func (t *UsageTracker) RecordUsage(
	ctx context.Context,
	tenantID string,
	sessionID string,
	provider LLMProvider,
	model string,
	inputTokens int,
	outputTokens int,
	operation string,
	durationMs int64,
) {
	pricing := defaultPricing[provider]
	costCents := (float64(inputTokens)/1000.0)*pricing.InputTokenCostCents +
		(float64(outputTokens)/1000.0)*pricing.OutputTokenCostCents

	record := UsageRecord{
		Timestamp:    time.Now().UTC(),
		TenantID:     tenantID,
		SessionID:    sessionID,
		Provider:     provider,
		Model:        model,
		InputTokens:  inputTokens,
		OutputTokens: outputTokens,
		CostCents:    costCents,
		Operation:    operation,
		DurationMs:   durationMs,
	}

	t.mu.Lock()
	defer t.mu.Unlock()

	t.records = append(t.records, record)

	// Update daily aggregate
	dateKey := time.Now().UTC().Format("2006-01-02")
	dailyKey := tenantID + ":" + dateKey

	if t.daily[dailyKey] == nil {
		t.daily[dailyKey] = &DailyUsage{
			Date:     dateKey,
			TenantID: tenantID,
		}
	}

	daily := t.daily[dailyKey]
	daily.TotalCalls++
	daily.TotalTokens += inputTokens + outputTokens
	daily.TotalCostCents += costCents
}

// GetDailyUsage returns usage for a tenant on a specific date
func (t *UsageTracker) GetDailyUsage(tenantID, date string) *DailyUsage {
	t.mu.RLock()
	defer t.mu.RUnlock()

	return t.daily[tenantID+":"+date]
}

// GetTotalCostCents returns total cost for date range
func (t *UsageTracker) GetTotalCostCents(tenantID string, from, to time.Time) float64 {
	t.mu.RLock()
	defer t.mu.RUnlock()

	var total float64
	for _, record := range t.records {
		if record.TenantID == tenantID &&
			record.Timestamp.After(from) &&
			record.Timestamp.Before(to) {
			total += record.CostCents
		}
	}
	return total
}

// GetRecentUsage returns recent usage records for a tenant
func (t *UsageTracker) GetRecentUsage(tenantID string, limit int) []UsageRecord {
	t.mu.RLock()
	defer t.mu.RUnlock()

	var result []UsageRecord
	count := 0
	for i := len(t.records) - 1; i >= 0 && count < limit; i-- {
		if t.records[i].TenantID == tenantID {
			result = append(result, t.records[i])
			count++
		}
	}
	return result
}
