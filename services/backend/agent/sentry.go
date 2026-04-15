package agent

import (
	"context"
	"fmt"
	"time"

	"github.com/getsentry/sentry-go"
)

// SentryConfig holds Sentry configuration
type SentryConfig struct {
	DSN         string
	Environment string // staging|production
	Release     string
	SampleRate  float64 // 0.0 to 1.0
}

// InitSentry initializes Sentry with configuration
func InitSentry(cfg SentryConfig) error {
	return sentry.Init(sentry.ClientOptions{
		Dsn:              cfg.DSN,
		Environment:      cfg.Environment,
		Release:          cfg.Release,
		TracesSampleRate: cfg.SampleRate,
		BeforeSend: func(event *sentry.Event, hint *sentry.EventHint) *sentry.Event {
			return sanitizeSentryEvent(event)
		},
	})
}

// CaptureAgentError captures an error with voice session context
func CaptureAgentError(
	ctx context.Context,
	err error,
	sessionID string,
	tenantID string,
	userID string,
	extras map[string]interface{},
) {
	hub := sentry.GetHubFromContext(ctx)
	if hub == nil {
		hub = sentry.CurrentHub().Clone()
	}

	hub.WithScope(func(scope *sentry.Scope) {
		scope.SetTags(map[string]string{
			"session_id": hashForSentry(sessionID),
			"tenant_id":  hashForSentry(tenantID),
			"user_id":    hashForSentry(userID),
			"component":  "voice_agent",
		})

		for k, v := range extras {
			scope.SetExtra(k, v)
		}

		hub.CaptureException(err)
	})
}

// RecoverPanic recovers from panics and reports to Sentry
func RecoverPanic(ctx context.Context, sessionID string) {
	if r := recover(); r != nil {
		err := fmt.Errorf("panic: %v", r)
		CaptureAgentError(ctx, err, sessionID, "", "", map[string]interface{}{
			"panic": true,
		})
		// Re-panic after reporting for graceful degradation
		panic(r)
	}
}

// FlushSentry flushes pending events before shutdown
func FlushSentry(timeout time.Duration) bool {
	return sentry.Flush(timeout)
}

func sanitizeSentryEvent(event *sentry.Event) *sentry.Event {
	if event == nil {
		return nil
	}

	// Redact sensitive fields from tags
	for key, value := range event.Tags {
		switch key {
		case "session_id", "tenant_id", "user_id":
			event.Tags[key] = hashForSentry(value)
		}
	}

	// Redact from message if present
	if event.Message != "" {
		// Simple redaction - in production, use proper PII scrubbing
		event.Message = redactPII(event.Message)
	}

	return event
}

func redactPII(message string) string {
	// Placeholder: in production, use regex to redact phone numbers, IDs, etc.
	return message
}

func hashForSentry(id string) string {
	if id == "" {
		return ""
	}
	if len(id) > 8 {
		return "hash:" + id[:8]
	}
	return "hash:" + id
}
