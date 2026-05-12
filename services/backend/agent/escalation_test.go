package agent

import (
	"context"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestCheckP0Emergency(t *testing.T) {
	tests := []struct {
		name           string
		text           string
		shouldEscalate bool
		keyword        string
	}{
		{
			name:           "chest pain - should escalate",
			text:           "I have chest pain",
			shouldEscalate: true,
			keyword:        "chest pain",
		},
		{
			name:           "heart attack - should escalate",
			text:           "I think I'm having a heart attack",
			shouldEscalate: true,
			keyword:        "heart attack",
		},
		{
			name:           "can't breathe - should escalate",
			text:           "Help, I can't breathe",
			shouldEscalate: true,
			keyword:        "can't breathe",
		},
		{
			name:           "cannot breathe - should escalate",
			text:           "I cannot breathe properly",
			shouldEscalate: true,
			keyword:        "cannot breathe",
		},
		{
			name:           "unconscious - should escalate",
			text:           "My father is unconscious",
			shouldEscalate: true,
			keyword:        "unconscious",
		},
		{
			name:           "seizure - should escalate",
			text:           "She's having a seizure",
			shouldEscalate: true,
			keyword:        "seizure",
		},
		{
			name:           "stroke - should escalate",
			text:           "Signs of a stroke",
			shouldEscalate: true,
			keyword:        "stroke",
		},
		{
			name:           "severe bleeding - should escalate",
			text:           "There's severe bleeding",
			shouldEscalate: true,
			keyword:        "severe bleeding",
		},
		{
			name:           "suicide - should escalate",
			text:           "I'm having thoughts of suicide",
			shouldEscalate: true,
			keyword:        "suicide",
		},
		{
			name:           "self-harm - should escalate",
			text:           "I want to self-harm",
			shouldEscalate: true,
			keyword:        "self-harm",
		},
		{
			name:           "killing myself - should escalate",
			text:           "I'm killing myself",
			shouldEscalate: true,
			keyword:        "killing myself",
		},
		{
			name:           "want to die - should escalate",
			text:           "I want to die",
			shouldEscalate: true,
			keyword:        "want to die",
		},
		{
			name:           "chest is painful - should NOT escalate (not exact keyword)",
			text:           "My chest is painful but not too bad",
			shouldEscalate: false,
			keyword:        "",
		},
		{
			name:           "regular checkup - should NOT escalate",
			text:           "I need a regular checkup",
			shouldEscalate: false,
			keyword:        "",
		},
		{
			name:           "empty text - should NOT escalate",
			text:           "",
			shouldEscalate: false,
			keyword:        "",
		},
		{
			name:           "case insensitive - should escalate",
			text:           "I have CHEST PAIN",
			shouldEscalate: true,
			keyword:        "chest pain",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := CheckP0Emergency(tt.text)

			if tt.shouldEscalate {
				if result == nil {
					t.Errorf("CheckP0Emergency(%q) = nil, want escalation trigger", tt.text)
					return
				}
				if !result.ShouldEscalate {
					t.Errorf("CheckP0Emergency(%q).ShouldEscalate = false, want true", tt.text)
				}
				if result.Reason != EscalationP0Emergency {
					t.Errorf("CheckP0Emergency(%q).Reason = %v, want %v", tt.text, result.Reason, EscalationP0Emergency)
				}
				if result.Keyword != tt.keyword {
					t.Errorf("CheckP0Emergency(%q).Keyword = %q, want %q", tt.text, result.Keyword, tt.keyword)
				}
				if result.Confidence != 1.0 {
					t.Errorf("CheckP0Emergency(%q).Confidence = %f, want 1.0", tt.text, result.Confidence)
				}
			} else {
				if result != nil {
					t.Errorf("CheckP0Emergency(%q) = %v, want nil", tt.text, result)
				}
			}
		})
	}
}

func TestCheckExplicitHumanRequest(t *testing.T) {
	tests := []struct {
		name           string
		text           string
		shouldEscalate bool
	}{
		{
			name:           "talk to human",
			text:           "I want to talk to human",
			shouldEscalate: true,
		},
		{
			name:           "talk to reception",
			text:           "Can I talk to reception?",
			shouldEscalate: true,
		},
		{
			name:           "connect me to",
			text:           "Please connect me to someone",
			shouldEscalate: true,
		},
		{
			name:           "real person",
			text:           "I need to speak to a real person",
			shouldEscalate: true,
		},
		{
			name:           "human please",
			text:           "Human please!",
			shouldEscalate: true,
		},
		{
			name:           "help me",
			text:           "Help me, I need assistance",
			shouldEscalate: true,
		},
		{
			name:           "customer service",
			text:           "Transfer me to customer service",
			shouldEscalate: true,
		},
		{
			name:           "book appointment - should NOT escalate",
			text:           "I want to book an appointment",
			shouldEscalate: false,
		},
		{
			name:           "normal question - should NOT escalate",
			text:           "What are your opening hours?",
			shouldEscalate: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := CheckExplicitHumanRequest(tt.text)

			if tt.shouldEscalate {
				if result == nil {
					t.Errorf("CheckExplicitHumanRequest(%q) = nil, want escalation trigger", tt.text)
					return
				}
				if !result.ShouldEscalate {
					t.Errorf("CheckExplicitHumanRequest(%q).ShouldEscalate = false, want true", tt.text)
				}
				if result.Reason != EscalationManualRequest {
					t.Errorf("CheckExplicitHumanRequest(%q).Reason = %v, want %v", tt.text, result.Reason, EscalationManualRequest)
				}
			} else {
				if result != nil {
					t.Errorf("CheckExplicitHumanRequest(%q) = %v, want nil", tt.text, result)
				}
			}
		})
	}
}

func TestCheckLowConfidence(t *testing.T) {
	tests := []struct {
		name           string
		confidence     float64
		turnCount      int
		shouldEscalate bool
	}{
		{
			name:           "very low confidence immediate",
			confidence:     0.4,
			turnCount:      1,
			shouldEscalate: true,
		},
		{
			name:           "low confidence threshold",
			confidence:     0.49,
			turnCount:      1,
			shouldEscalate: true,
		},
		{
			name:           "just above low threshold",
			confidence:     0.5,
			turnCount:      1,
			shouldEscalate: false,
		},
		{
			name:           "medium confidence early turns",
			confidence:     0.6,
			turnCount:      1,
			shouldEscalate: false,
		},
		{
			name:           "medium confidence many turns",
			confidence:     0.6,
			turnCount:      3,
			shouldEscalate: true,
		},
		{
			name:           "just below medium many turns",
			confidence:     0.69,
			turnCount:      3,
			shouldEscalate: true,
		},
		{
			name:           "at medium threshold many turns",
			confidence:     0.7,
			turnCount:      3,
			shouldEscalate: false,
		},
		{
			name:           "high confidence no escalation",
			confidence:     0.95,
			turnCount:      10,
			shouldEscalate: false,
		},
		{
			name:           "zero confidence",
			confidence:     0.0,
			turnCount:      1,
			shouldEscalate: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := CheckLowConfidence(tt.confidence, tt.turnCount)

			if tt.shouldEscalate {
				if result == nil {
					t.Errorf("CheckLowConfidence(%f, %d) = nil, want escalation trigger", tt.confidence, tt.turnCount)
					return
				}
				if !result.ShouldEscalate {
					t.Errorf("CheckLowConfidence(%f, %d).ShouldEscalate = false, want true", tt.confidence, tt.turnCount)
				}
				if result.Reason != EscalationLowConfidence {
					t.Errorf("CheckLowConfidence(%f, %d).Reason = %v, want %v", tt.confidence, tt.turnCount, result.Reason, EscalationLowConfidence)
				}
			} else {
				if result != nil {
					t.Errorf("CheckLowConfidence(%f, %d) = %v, want nil", tt.confidence, tt.turnCount, result)
				}
			}
		})
	}
}

func TestFailureTracker_TrackFailure(t *testing.T) {
	ft := NewFailureTracker()
	sessionID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")

	// Initial state should be nil
	if stats := ft.GetSessionStats(sessionID); stats != nil {
		t.Error("Expected nil stats for new session")
	}

	// Track first failure
	ft.TrackFailure(sessionID, "error_1")
	stats := ft.GetSessionStats(sessionID)
	if stats == nil {
		t.Fatal("Expected stats after tracking failure")
	}
	if stats.ConsecutiveFailures != 1 {
		t.Errorf("Expected 1 consecutive failure, got %d", stats.ConsecutiveFailures)
	}
	if stats.TotalAttempts != 1 {
		t.Errorf("Expected 1 total attempt, got %d", stats.TotalAttempts)
	}

	// Track more failures
	ft.TrackFailure(sessionID, "error_2")
	ft.TrackFailure(sessionID, "error_3")

	stats = ft.GetSessionStats(sessionID)
	if stats.ConsecutiveFailures != 3 {
		t.Errorf("Expected 3 consecutive failures, got %d", stats.ConsecutiveFailures)
	}
	if stats.TotalAttempts != 3 {
		t.Errorf("Expected 3 total attempts, got %d", stats.TotalAttempts)
	}
	if len(stats.FrustrationSignals) != 3 {
		t.Errorf("Expected 3 frustration signals, got %d", len(stats.FrustrationSignals))
	}
}

func TestFailureTracker_CheckFrustration(t *testing.T) {
	ft := NewFailureTracker()
	sessionID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")

	// No failures yet - should not trigger
	if result := ft.CheckFrustration(sessionID); result != nil {
		t.Error("Expected no frustration trigger for new session")
	}

	// 2 failures - should not trigger yet
	ft.TrackFailure(sessionID, "error_1")
	ft.TrackFailure(sessionID, "error_2")
	if result := ft.CheckFrustration(sessionID); result != nil {
		t.Error("Expected no frustration trigger at 2 failures")
	}

	// 3 failures - should trigger
	ft.TrackFailure(sessionID, "error_3")
	result := ft.CheckFrustration(sessionID)
	if result == nil {
		t.Fatal("Expected frustration trigger at 3 failures")
	}
	if !result.ShouldEscalate {
		t.Error("Expected ShouldEscalate to be true")
	}
	if result.Reason != EscalationFrustration {
		t.Errorf("Expected reason %v, got %v", EscalationFrustration, result.Reason)
	}

	// 4 failures - should still trigger
	ft.TrackFailure(sessionID, "error_4")
	result = ft.CheckFrustration(sessionID)
	if result == nil {
		t.Fatal("Expected frustration trigger at 4 failures")
	}
}

func TestFailureTracker_ResetFailures(t *testing.T) {
	ft := NewFailureTracker()
	sessionID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")

	// Track failures
	ft.TrackFailure(sessionID, "error_1")
	ft.TrackFailure(sessionID, "error_2")
	ft.TrackFailure(sessionID, "error_3")

	// Verify we're at frustration threshold
	if result := ft.CheckFrustration(sessionID); result == nil {
		t.Error("Expected frustration trigger before reset")
	}

	// Reset failures
	ft.ResetFailures(sessionID)

	// Verify reset
	stats := ft.GetSessionStats(sessionID)
	if stats == nil {
		t.Fatal("Expected stats after reset")
	}
	if stats.ConsecutiveFailures != 0 {
		t.Errorf("Expected 0 consecutive failures after reset, got %d", stats.ConsecutiveFailures)
	}
	if stats.TotalAttempts != 3 {
		// Total attempts should not be reset
		t.Errorf("Expected 3 total attempts after reset, got %d", stats.TotalAttempts)
	}

	// Should not trigger frustration anymore
	if result := ft.CheckFrustration(sessionID); result != nil {
		t.Error("Expected no frustration trigger after reset")
	}
}

func TestFailureTracker_CleanupSession(t *testing.T) {
	ft := NewFailureTracker()
	sessionID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")

	// Track failures
	ft.TrackFailure(sessionID, "error_1")
	ft.TrackFailure(sessionID, "error_2")

	// Verify session exists
	if stats := ft.GetSessionStats(sessionID); stats == nil {
		t.Error("Expected stats before cleanup")
	}

	// Cleanup session
	ft.CleanupSession(sessionID)

	// Verify session is gone
	if stats := ft.GetSessionStats(sessionID); stats != nil {
		t.Error("Expected nil stats after cleanup")
	}

	// Cleanup non-existent session should not panic
	ft.CleanupSession(uuid.MustParse("550e8400-e29b-41d4-a716-446655440099"))
}

func TestFailureTracker_MultipleSessions(t *testing.T) {
	ft := NewFailureTracker()
	session1 := uuid.MustParse("550e8400-e29b-41d4-a716-446655440004")
	session2 := uuid.MustParse("550e8400-e29b-41d4-a716-446655440005")

	// Track failures for different sessions
	ft.TrackFailure(session1, "error_1")
	ft.TrackFailure(session1, "error_2")
	ft.TrackFailure(session1, "error_3")
	ft.TrackFailure(session2, "error_1")

	// Check session 1 stats
	stats1 := ft.GetSessionStats(session1)
	if stats1.ConsecutiveFailures != 3 {
		t.Errorf("Session 1: Expected 3 failures, got %d", stats1.ConsecutiveFailures)
	}

	// Check session 2 stats
	stats2 := ft.GetSessionStats(session2)
	if stats2.ConsecutiveFailures != 1 {
		t.Errorf("Session 2: Expected 1 failure, got %d", stats2.ConsecutiveFailures)
	}

	// Only session 1 should trigger frustration
	if ft.CheckFrustration(session1) == nil {
		t.Error("Session 1 should trigger frustration")
	}
	if ft.CheckFrustration(session2) != nil {
		t.Error("Session 2 should not trigger frustration")
	}
}

func TestFailureTracker_ConcurrentAccess(t *testing.T) {
	ft := NewFailureTracker()
	sessionID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440006")

	// Run concurrent operations
	done := make(chan bool, 3)

	go func() {
		for i := 0; i < 100; i++ {
			ft.TrackFailure(sessionID, "error")
		}
		done <- true
	}()

	go func() {
		for i := 0; i < 100; i++ {
			ft.CheckFrustration(sessionID)
		}
		done <- true
	}()

	go func() {
		for i := 0; i < 50; i++ {
			ft.ResetFailures(sessionID)
		}
		done <- true
	}()

	// Wait for all goroutines
	for i := 0; i < 3; i++ {
		<-done
	}

	// Verify final state is consistent (no panic = success for this test)
	stats := ft.GetSessionStats(sessionID)
	if stats == nil {
		t.Fatal("Expected stats after concurrent access")
	}
	// After concurrent access, we should have some failures tracked
	if stats.TotalAttempts != 100 {
		t.Errorf("Expected 100 total attempts, got %d", stats.TotalAttempts)
	}
}

func TestEscalationTrigger_Message(t *testing.T) {
	// Verify all escalation reasons have appropriate messages
	tests := []struct {
		name     string
		trigger  *EscalationTrigger
		contains string
	}{
		{
			name:     "P0 emergency message",
			trigger:  CheckP0Emergency("I have chest pain"),
			contains: "medical emergency",
		},
		{
			name:     "Human request message",
			trigger:  CheckExplicitHumanRequest("talk to human"),
			contains: "connect you",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if tt.trigger == nil {
				t.Fatal("Expected trigger")
			}
			if tt.trigger.Message == "" {
				t.Error("Expected non-empty message")
			}
			if !contains(tt.trigger.Message, tt.contains) {
				t.Errorf("Message %q does not contain %q", tt.trigger.Message, tt.contains)
			}
		})
	}
}

func contains(s, substr string) bool {
	return len(s) >= len(substr) && (s == substr || len(s) > 0 && containsHelper(s, substr))
}

func containsHelper(s, substr string) bool {
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}

func TestConfidenceThresholds(t *testing.T) {
	// Verify threshold constants
	if ConfidenceThresholdLow != 0.5 {
		t.Errorf("ConfidenceThresholdLow = %f, want 0.5", ConfidenceThresholdLow)
	}
	if ConfidenceThresholdMedium != 0.7 {
		t.Errorf("ConfidenceThresholdMedium = %f, want 0.7", ConfidenceThresholdMedium)
	}
	if ConfidenceThresholdHigh != 0.9 {
		t.Errorf("ConfidenceThresholdHigh = %f, want 0.9", ConfidenceThresholdHigh)
	}
}

func TestP0KeywordsCount(t *testing.T) {
	// Ensure we have at least 9 core P0 keywords as per spec
	minKeywords := 9
	if len(p0EmergencyKeywords) < minKeywords {
		t.Errorf("Expected at least %d P0 keywords, got %d", minKeywords, len(p0EmergencyKeywords))
	}
}

func TestHumanRequestPatternsCount(t *testing.T) {
	// Ensure we have at least 10 human request patterns as per spec
	minPatterns := 10
	if len(humanRequestPatterns) < minPatterns {
		t.Errorf("Expected at least %d human request patterns, got %d", minPatterns, len(humanRequestPatterns))
	}
}

func TestFailureTracker_LastFailureTime(t *testing.T) {
	ft := NewFailureTracker()
	sessionID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440007")

	before := time.Now()
	time.Sleep(10 * time.Millisecond)
	ft.TrackFailure(sessionID, "error")
	time.Sleep(10 * time.Millisecond)
	after := time.Now()

	stats := ft.GetSessionStats(sessionID)
	if stats.LastFailureTime.Before(before) || stats.LastFailureTime.After(after) {
		t.Error("LastFailureTime should be between before and after timestamps")
	}
}

func TestVoiceSessionManager_EscalateSession(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)
	ctx := context.Background()
	tenantID := uuid.New()
	setTestTenant(t, ctx, testDB, tenantID)

	session, err := manager.CreateSession(ctx, tenantID, uuid.New().String(), "corr", nil)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	// Transition to listening so escalation is valid
	_ = manager.UpdateSessionState(ctx, session.SessionID, SessionStateAuthenticating)
	_ = manager.UpdateSessionState(ctx, session.SessionID, SessionStateLanguageDetecting)
	_ = manager.UpdateSessionState(ctx, session.SessionID, SessionStateListening)

	err = manager.EscalateSession(ctx, session.SessionID, string(EscalationP0Emergency), "chest pain")
	if err != nil {
		t.Fatalf("EscalateSession failed: %v", err)
	}

	updated, err := manager.GetSession(ctx, session.SessionID)
	if err != nil {
		t.Fatalf("GetSession failed: %v", err)
	}
	if updated.State != SessionStateEscalated {
		t.Errorf("State = %v, want %v", updated.State, SessionStateEscalated)
	}
	if updated.EscalatedAt == nil {
		t.Error("EscalatedAt should be set")
	}
	if updated.EscalationReason == nil || *updated.EscalationReason != string(EscalationP0Emergency) {
		t.Errorf("EscalationReason = %v, want %v", dereferenceString(updated.EscalationReason), string(EscalationP0Emergency))
	}
	if updated.EscalationKeyword == nil || *updated.EscalationKeyword != "chest pain" {
		t.Errorf("EscalationKeyword = %v, want %q", dereferenceString(updated.EscalationKeyword), "chest pain")
	}
}

func TestVoiceSessionManager_EscalateSession_InvalidTransition(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)
	ctx := context.Background()
	tenantID := uuid.New()
	setTestTenant(t, ctx, testDB, tenantID)

	session, err := manager.CreateSession(ctx, tenantID, uuid.New().String(), "corr", nil)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	// Session is in "connecting" state — escalation from connecting is not allowed
	err = manager.EscalateSession(ctx, session.SessionID, string(EscalationP0Emergency), "chest pain")
	if err == nil {
		t.Fatal("Expected error for invalid state transition, got nil")
	}
}
