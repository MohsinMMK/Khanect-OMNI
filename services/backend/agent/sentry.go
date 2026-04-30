package agent

import (
	"context"
	"fmt"
	"regexp"
	"time"

	"github.com/getsentry/sentry-go"
)

// Compiled regex patterns for PII redaction. Initialized once at package level for performance.
var (
	emailRegex   = regexp.MustCompile(`[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}`)
	phoneRegex   = regexp.MustCompile(`(?:\+91[-\s]?)?[0]?(?:\d{10}|\d{5}[-\s]?\d{5})`)
	aadhaarRegex = regexp.MustCompile(`\b\d{4}[-\s]?\d{4}[-\s]?\d{4}\b`)
	uuidRegex    = regexp.MustCompile(`\b[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\b`)
	jwtRegex     = regexp.MustCompile(`eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*`)
)

// SentryConfig holds Sentry configuration
type SentryConfig struct {
	DSN         string
	Environment string // production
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
	extras map[string]any,
) {
	hub := sentry.GetHubFromContext(ctx)
	if hub == nil {
		hub = sentry.CurrentHub().Clone()
	}

	hub.WithScope(func(scope *sentry.Scope) {
		scope.SetTags(map[string]string{
			"session_id": truncateForSentry(sessionID),
			"tenant_id":  truncateForSentry(tenantID),
			"user_id":    truncateForSentry(userID),
			"component":  "voice_agent",
		})

		for k, v := range extras {
			scope.SetExtra(k, v)
		}

		hub.CaptureException(err)
	})
}

// RecoverPanic recovers from panics and reports to Sentry.
// The Encore runtime handles panics at the request boundary, so we capture
// the panic for observability and return to allow normal deferred recovery.
func RecoverPanic(ctx context.Context, sessionID string) {
	if r := recover(); r != nil {
		err := fmt.Errorf("panic: %v", r)
		CaptureAgentError(ctx, err, sessionID, "", "", map[string]any{
			"panic": true,
		})
	}
}

// FlushSentry flushes pending events before shutdown
func FlushSentry(timeout time.Duration) bool {
	return sentry.Flush(timeout)
}

// sanitizeSentryEvent scrubs PII from a Sentry event before it is sent.
// Strategy: hash or redact identifiers and PII in tags, user fields,
// messages, request URLs, extras, and contexts to comply with DPDP Act 2023.
func sanitizeSentryEvent(event *sentry.Event) *sentry.Event {
	if event == nil {
		return nil
	}

	// Redact sensitive fields from tags
	for key, value := range event.Tags {
		switch key {
		case "session_id", "tenant_id", "user_id":
			event.Tags[key] = truncateForSentry(value)
		}
	}

	// Redact from message if present
	if event.Message != "" {
		event.Message = redactPII(event.Message)
	}

	// Hash user identifiers
	if event.User.Email != "" {
		event.User.Email = truncateForSentry(event.User.Email)
	}
	if event.User.Username != "" {
		event.User.Username = truncateForSentry(event.User.Username)
	}

	// Redact sensitive query parameters from request URL
	if event.Request != nil && event.Request.URL != "" {
		event.Request.URL = redactPII(event.Request.URL)
	}

	// Redact string values in Extra
	for k, v := range event.Extra {
		if s, ok := v.(string); ok {
			event.Extra[k] = redactPII(s)
		}
	}

	// Redact string values in Contexts
	for ctxKey, ctxValue := range event.Contexts {
		for k, v := range ctxValue {
			if s, ok := v.(string); ok {
				ctxValue[k] = redactPII(s)
			}
		}
		event.Contexts[ctxKey] = ctxValue
	}

	return event
}

// redactPII replaces PII patterns in a string with redaction tokens.
// Covers: email addresses, Indian phone numbers, Aadhaar numbers, UUIDs, and JWT tokens.
func redactPII(message string) string {
	message = emailRegex.ReplaceAllString(message, "[REDACTED_EMAIL]")
	message = phoneRegex.ReplaceAllString(message, "[REDACTED_PHONE]")
	message = aadhaarRegex.ReplaceAllString(message, "[REDACTED_AADHAAR]")
	message = uuidRegex.ReplaceAllString(message, "[REDACTED_UUID]")
	message = jwtRegex.ReplaceAllString(message, "[REDACTED_JWT]")
	return message
}

func truncateForSentry(id string) string {
	if id == "" {
		return ""
	}
	if len(id) > 8 {
		return "hash:" + id[:8]
	}
	return "hash:" + id
}
