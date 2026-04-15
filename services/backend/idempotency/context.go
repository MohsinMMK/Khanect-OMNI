// Package idempotency provides context utilities for idempotency key extraction.
package idempotency

import (
	"context"
	"net/http"
	"strings"

	"encore.dev/middleware"
)

// contextKey is used for storing idempotency key in context.
type contextKey string

const idempotencyKeyContextKey contextKey = "idempotencyKey"

// HeaderIdempotencyKey is the HTTP header for idempotency keys.
const HeaderIdempotencyKey = "Idempotency-Key"

// WithKey adds an idempotency key to the context.
func WithKey(ctx context.Context, key string) context.Context {
	if ctx == nil {
		return nil
	}
	return context.WithValue(ctx, idempotencyKeyContextKey, key)
}

// KeyFrom extracts the idempotency key from context.
func KeyFrom(ctx context.Context) (string, bool) {
	if ctx == nil {
		return "", false
	}
	key, ok := ctx.Value(idempotencyKeyContextKey).(string)
	return key, ok
}

// MustKey extracts the idempotency key or returns empty string.
func MustKey(ctx context.Context) string {
	key, _ := KeyFrom(ctx)
	return key
}

// Middleware extracts idempotency key from request headers and adds to context.
func Middleware() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		// Extract from header (case-insensitive)
		key := extractFromHeaders(req)
		
		if key != "" {
			// Add to context
			newCtx := WithKey(req.Context(), key)
			req = req.WithContext(newCtx)
		}
		
		return next(req)
	}
}

// extractFromHeaders extracts the idempotency key from request headers.
func extractFromHeaders(req middleware.Request) string {
	headers := req.Data().Headers
	
	// Check exact case first
	if key := headers.Get(HeaderIdempotencyKey); key != "" {
		return strings.TrimSpace(key)
	}
	
	// Check lowercase variant
	if key := headers.Get(strings.ToLower(HeaderIdempotencyKey)); key != "" {
		return strings.TrimSpace(key)
	}
	
	// Check with underscore separator
	if key := headers.Get("Idempotency_Key"); key != "" {
		return strings.TrimSpace(key)
	}
	
	// Check X-Idempotency-Key (common alternative)
	if key := headers.Get("X-Idempotency-Key"); key != "" {
		return strings.TrimSpace(key)
	}
	
	return ""
}

// GetIdempotencyKey extracts idempotency key from HTTP headers.
// This is a helper function for use in API handlers.
func GetIdempotencyKey(r *http.Request) string {
	if r == nil {
		return ""
	}
	
	if key := r.Header.Get(HeaderIdempotencyKey); key != "" {
		return strings.TrimSpace(key)
	}
	
	if key := r.Header.Get("X-Idempotency-Key"); key != "" {
		return strings.TrimSpace(key)
	}
	
	return ""
}
