package agent

import (
	"context"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestNewUsageTracker(t *testing.T) {
	tracker := NewUsageTracker()
	if tracker == nil {
		t.Fatal("Expected tracker to not be nil")
	}
	if tracker.records == nil {
		t.Error("Expected records slice to be initialized")
	}
	if tracker.daily == nil {
		t.Error("Expected daily map to be initialized")
	}
}

func TestRecordUsage_CostCalculation(t *testing.T) {
	tracker := NewUsageTracker()
	ctx := context.Background()

	// Google pricing: $0.30/1M input = $0.0003/1K, $2.50/1M output = $0.0025/1K
	// For 1000 input + 500 output: (1000/1000)*0.03 + (500/1000)*0.25 = 0.03 + 0.125 = 0.155 cents
	tracker.RecordUsage(ctx, "tenant-123", "session-456", LLMProvider(ProviderGoogle), "gemini-2.5-flash", 1000, 500, "test_op", 100)

	record := tracker.records[0]
	expectedCost := 0.03 + 0.125 // 0.155 cents

	if record.CostCents != expectedCost {
		t.Errorf("Expected cost %f cents, got %f", expectedCost, record.CostCents)
	}
}

func TestGetDailyUsage(t *testing.T) {
	tracker := NewUsageTracker()
	ctx := context.Background()

	today := time.Now().UTC().Format("2006-01-02")

	// Record usage
	tracker.RecordUsage(ctx, "tenant-123", "session-456", LLMProvider(ProviderGoogle), "gemini", 1000, 1000, "op1", 100)
	tracker.RecordUsage(ctx, "tenant-123", "session-457", LLMProvider(ProviderGoogle), "gemini", 2000, 2000, "op2", 100)

	// Check daily aggregate
	daily := tracker.GetDailyUsage("tenant-123", today)
	if daily == nil {
		t.Fatal("Expected daily usage to exist")
	}

	if daily.TotalCalls != 2 {
		t.Errorf("Expected 2 total calls, got %d", daily.TotalCalls)
	}

	expectedTokens := 6000 // 1000+1000 + 2000+2000
	if daily.TotalTokens != expectedTokens {
		t.Errorf("Expected %d total tokens, got %d", expectedTokens, daily.TotalTokens)
	}
}

func TestGetTotalCostCents(t *testing.T) {
	tracker := NewUsageTracker()
	ctx := context.Background()

	now := time.Now().UTC()
	yesterday := now.Add(-24 * time.Hour)

	tracker.RecordUsage(ctx, "tenant-123", "session-1", LLMProvider(ProviderGoogle), "gemini", 1000, 1000, "op", 100)

	total := tracker.GetTotalCostCents("tenant-123", yesterday, now.Add(time.Hour))
	if total <= 0 {
		t.Errorf("Expected positive total cost, got %f", total)
	}

	// Test with different tenant
	totalOther := tracker.GetTotalCostCents("tenant-999", yesterday, now.Add(time.Hour))
	if totalOther != 0 {
		t.Errorf("Expected 0 cost for different tenant, got %f", totalOther)
	}
}

func TestRecordUsage_Concurrent(t *testing.T) {
	tracker := NewUsageTracker()
	ctx := context.Background()

	// Run concurrent recordings
	done := make(chan bool, 10)
	for i := 0; i < 10; i++ {
		go func(idx int) {
			sessionID := uuid.New().String()
			tracker.RecordUsage(ctx, "tenant-123", sessionID, LLMProvider(ProviderGoogle), "gemini", 100, 100, "op", 10)
			done <- true
		}(i)
	}

	// Wait for all
	for i := 0; i < 10; i++ {
		<-done
	}

	// Verify records
	if len(tracker.records) != 10 {
		t.Errorf("Expected 10 records, got %d", len(tracker.records))
	}
}

func TestDefaultPricing(t *testing.T) {
	// Verify Google pricing is set
	googlePricing := defaultPricing[LLMProvider(ProviderGoogle)]
	if googlePricing.InputTokenCostCents != 0.03 {
		t.Errorf("Expected Google input cost 0.03, got %f", googlePricing.InputTokenCostCents)
	}
	if googlePricing.OutputTokenCostCents != 0.25 {
		t.Errorf("Expected Google output cost 0.25, got %f", googlePricing.OutputTokenCostCents)
	}
}
