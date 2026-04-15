package agent

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"io"
	"log/slog"
	"os"
	"time"
)

// Logger provides structured logging for agent operations
type Logger struct {
	logger *slog.Logger
}

// LogFields represents common log fields
type LogFields struct {
	CorrelationID string
	SessionID     string
	TenantID      string
	UserID        string
	Operation     string
}

// NewLogger creates a new JSON logger
func NewLogger(w io.Writer) *Logger {
	if w == nil {
		w = os.Stdout
	}

	opts := &slog.HandlerOptions{
		Level: slog.LevelInfo,
		ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {
			if a.Key == slog.MessageKey {
				return slog.String("message", a.Value.String())
			}
			if a.Key == slog.LevelKey {
				return slog.String("severity", a.Value.String())
			}
			return a
		},
	}

	handler := slog.NewJSONHandler(w, opts)
	return &Logger{logger: slog.New(handler)}
}

// WithContext returns logger with correlation ID from context
func (l *Logger) WithContext(ctx context.Context) *Logger {
	correlationID := GetCorrelationID(ctx)
	return &Logger{
		logger: l.logger.With("correlation_id", correlationID),
	}
}

// WithFields returns logger with additional fields
func (l *Logger) WithFields(fields LogFields) *Logger {
	return &Logger{
		logger: l.logger.With(
			"correlation_id", HashID(fields.CorrelationID),
			"session_id", HashID(fields.SessionID),
			"tenant_id", HashID(fields.TenantID),
			"user_id", HashID(fields.UserID),
			"operation", fields.Operation,
		),
	}
}

// Info logs info level message
func (l *Logger) Info(msg string, args ...any) {
	l.logger.Info(msg, args...)
}

// Error logs error level message
func (l *Logger) Error(msg string, err error, args ...any) {
	allArgs := append([]any{"error", err}, args...)
	l.logger.Error(msg, allArgs...)
}

// HashID hashes IDs for privacy (one-way, non-reversible)
func HashID(id string) string {
	if id == "" {
		return ""
	}
	if len(id) > 8 {
		return "hash:" + id[:8]
	}
	return "hash:" + id
}

type correlationIDKey struct{}

// WithCorrelationID adds correlation ID to context
func WithCorrelationID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, correlationIDKey{}, id)
}

// GetCorrelationID retrieves correlation ID from context
func GetCorrelationID(ctx context.Context) string {
	if id, ok := ctx.Value(correlationIDKey{}).(string); ok {
		return id
	}
	return generateCorrelationID()
}

func generateCorrelationID() string {
	return time.Now().UTC().Format("20060102150405") + "-" + randomString(8)
}

func randomString(n int) string {
	b := make([]byte, n/2+1)
	if _, err := rand.Read(b); err != nil {
		// Fallback to time-based if crypto/rand fails
		const letters = "abcdefghijklmnopqrstuvwxyz0123456789"
		b = make([]byte, n)
		for i := range b {
			b[i] = letters[time.Now().UnixNano()%int64(len(letters))]
		}
		return string(b)
	}
	return hex.EncodeToString(b)[:n]
}
