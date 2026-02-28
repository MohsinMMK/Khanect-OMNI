// Package auth provides structured logging for authentication flows.
//
// This package implements privacy-compliant logging that:
//   - Never logs full tokens
//   - Masks user IDs in logs (hash or partial)
//   - Doesn't log tenant IDs in plain text
//   - Redacts sensitive claims
//   - Includes correlation IDs for tracing
//
// All logs are structured JSON following Phase 09 logging standards.
package auth

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"time"
)

// LogLevel represents the severity level of a log entry
type LogLevel string

const (
	LogLevelDebug LogLevel = "DEBUG"
	LogLevelInfo  LogLevel = "INFO"
	LogLevelWarn  LogLevel = "WARN"
	LogLevelError LogLevel = "ERROR"
	LogLevelFatal LogLevel = "FATAL"
)

// Logger provides structured logging for auth events
type Logger struct {
	service   string
	output    *json.Encoder
	minLevel  LogLevel
}

// LogEntry represents a structured log entry
type LogEntry struct {
	Timestamp     string                 `json:"timestamp"`
	Level         LogLevel               `json:"level"`
	Service       string                 `json:"service"`
	TraceID       string                 `json:"trace_id,omitempty"`
	CorrelationID string                 `json:"correlation_id,omitempty"`
	Message       string                 `json:"message"`
	UserHash      string                 `json:"user_hash,omitempty"`
	TenantHash    string                 `json:"tenant_hash,omitempty"`
	EventType     string                 `json:"event_type,omitempty"`
	Error         *ErrorInfo             `json:"error,omitempty"`
	Metadata      map[string]interface{} `json:"metadata,omitempty"`
	DurationMs    int64                  `json:"duration_ms,omitempty"`
}

// ErrorInfo contains error details (safe for logging)
type ErrorInfo struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// NewLogger creates a new auth logger
func NewLogger() *Logger {
	minLevel := LogLevelInfo
	if lvl := os.Getenv("AUTH_LOG_LEVEL"); lvl != "" {
		minLevel = LogLevel(lvl)
	}
	
	return &Logger{
		service:  "auth-gateway",
		output:   json.NewEncoder(os.Stdout),
		minLevel: minLevel,
	}
}

// NewLoggerWithWriter creates a logger with a custom output
func NewLoggerWithWriter(writer interface{ Encode(interface{}) error }) *Logger {
	return &Logger{
		service:  "auth-gateway",
		output:   writer,
		minLevel: LogLevelInfo,
	}
}

// hashID creates a SHA-256 hash of an ID for safe logging
func hashID(id string) string {
	if id == "" {
		return ""
	}
	hash := sha256.Sum256([]byte(id))
	return hex.EncodeToString(hash[:8]) // Use first 8 bytes for brevity
}

// maskID masks an ID showing only first n characters
func maskID(id string, show int) string {
	if id == "" {
		return ""
	}
	if len(id) <= show {
		return "***"
	}
	return id[:show] + "***"
}

// shouldLog checks if the given level should be logged
func (l *Logger) shouldLog(level LogLevel) bool {
	levels := map[LogLevel]int{
		LogLevelDebug: 10,
		LogLevelInfo:  20,
		LogLevelWarn:  30,
		LogLevelError: 40,
		LogLevelFatal: 50,
	}
	return levels[level] >= levels[l.minLevel]
}

// log writes a log entry
func (l *Logger) log(ctx context.Context, level LogLevel, message string, fields ...LogField) {
	if !l.shouldLog(level) {
		return
	}

	entry := LogEntry{
		Timestamp: time.Now().UTC().Format(time.RFC3339Nano),
		Level:     level,
		Service:   l.service,
		Message:   message,
		Metadata:  make(map[string]interface{}),
	}

	// Extract context values
	if ctx != nil {
		if cid := ctx.Value("correlation_id"); cid != nil {
			entry.CorrelationID = fmt.Sprintf("%v", cid)
		}
		if tid := ctx.Value("trace_id"); tid != nil {
			entry.TraceID = fmt.Sprintf("%v", tid)
		}
	}

	// Apply fields
	for _, f := range fields {
		f(&entry)
	}

	// Ensure sensitive data is masked
	redactSensitiveData(&entry)

	_ = l.output.Encode(entry)
}

// LogField is a function that modifies a log entry
type LogField func(*LogEntry)

// WithUserID adds a hashed user ID to the log
func WithUserID(userID string) LogField {
	return func(e *LogEntry) {
		e.UserHash = hashID(userID)
	}
}

// WithTenantID adds a hashed tenant ID to the log
func WithTenantID(tenantID string) LogField {
	return func(e *LogEntry) {
		e.TenantHash = hashID(tenantID)
	}
}

// WithCorrelationID adds a correlation ID to the log
func WithCorrelationID(correlationID string) LogField {
	return func(e *LogEntry) {
		e.CorrelationID = correlationID
	}
}

// WithTraceID adds a trace ID to the log
func WithTraceID(traceID string) LogField {
	return func(e *LogEntry) {
		e.TraceID = traceID
	}
}

// WithEventType adds an event type to the log
func WithEventType(eventType string) LogField {
	return func(e *LogEntry) {
		e.EventType = eventType
	}
}

// WithError adds error information to the log (safe message only)
func WithError(err error) LogField {
	return func(e *LogEntry) {
		if err != nil {
			e.Error = &ErrorInfo{
				Code:    "AUTH_ERROR",
				Message: getSafeErrorMessage(err),
			}
		}
	}
}

// WithAuthError adds auth error details to the log
func WithAuthError(code string, safeMessage string) LogField {
	return func(e *LogEntry) {
		e.Error = &ErrorInfo{
			Code:    code,
			Message: safeMessage,
		}
	}
}

// WithDuration adds operation duration to the log
func WithDuration(duration time.Duration) LogField {
	return func(e *LogEntry) {
		e.DurationMs = duration.Milliseconds()
	}
}

// WithMetadata adds metadata to the log (values are checked for PII)
func WithMetadata(key string, value interface{}) LogField {
	return func(e *LogEntry) {
		if e.Metadata == nil {
			e.Metadata = make(map[string]interface{})
		}
		e.Metadata[key] = sanitizeValue(key, value)
	}
}

// redactSensitiveData ensures no sensitive data appears in logs
func redactSensitiveData(entry *LogEntry) {
	// Redact any token-like patterns in the message
	entry.Message = redactTokens(entry.Message)
	
	// Redact sensitive metadata
	if entry.Metadata != nil {
		for key, value := range entry.Metadata {
			entry.Metadata[key] = sanitizeValue(key, value)
		}
	}
}

// redactTokens removes token patterns from strings
func redactTokens(s string) string {
	// Redact JWT-like patterns (three base64url parts separated by dots)
	jwtPattern := "eyJ"
	if strings.Contains(s, jwtPattern) && strings.Count(s, ".") >= 2 {
		// This looks like a JWT, redact it
		return "[REDACTED-JWT]"
	}
	return s
}

// sanitizeValue sanitizes a value based on its key name
func sanitizeValue(key string, value interface{}) interface{} {
	keyLower := strings.ToLower(key)
	
	// List of sensitive keys that should be redacted
	sensitiveKeys := []string{
		"token", "password", "secret", "key", "credential",
		"jwt", "authorization", "auth", "bearer", "cookie",
		"session", "pin", "otp", "ssn", "mrn", "email",
		"phone", "mobile", "address", "dob", "birth",
	}
	
	for _, sensitive := range sensitiveKeys {
		if strings.Contains(keyLower, sensitive) {
			return "[REDACTED]"
		}
	}
	
	// If value is a string that looks like a token, redact it
	if str, ok := value.(string); ok {
		return redactTokens(str)
	}
	
	return value
}

// getSafeErrorMessage returns a safe error message for logging
func getSafeErrorMessage(err error) string {
	if err == nil {
		return ""
	}
	msg := err.Error()
	// Redact any potential tokens in error messages
	return redactTokens(msg)
}

// Logging methods

// Debug logs a debug message
func (l *Logger) Debug(ctx context.Context, message string, fields ...LogField) {
	l.log(ctx, LogLevelDebug, message, fields...)
}

// Info logs an info message
func (l *Logger) Info(ctx context.Context, message string, fields ...LogField) {
	l.log(ctx, LogLevelInfo, message, fields...)
}

// Warn logs a warning message
func (l *Logger) Warn(ctx context.Context, message string, fields ...LogField) {
	l.log(ctx, LogLevelWarn, message, fields...)
}

// Error logs an error message
func (l *Logger) Error(ctx context.Context, message string, fields ...LogField) {
	l.log(ctx, LogLevelError, message, fields...)
}

// Fatal logs a fatal message
func (l *Logger) Fatal(ctx context.Context, message string, fields ...LogField) {
	l.log(ctx, LogLevelFatal, message, fields...)
}

// Convenience methods for common auth events

// LogAuthAttempt logs an authentication attempt
func (l *Logger) LogAuthAttempt(ctx context.Context, success bool, userID, tenantID string, err error, duration time.Duration) {
	eventType := "auth_success"
	if !success {
		eventType = "auth_failure"
	}
	
	fields := []LogField{
		WithUserID(userID),
		WithTenantID(tenantID),
		WithEventType(eventType),
		WithDuration(duration),
	}
	
	if err != nil {
		fields = append(fields, WithError(err))
	}
	
	if success {
		l.Info(ctx, "Authentication successful", fields...)
	} else {
		l.Warn(ctx, "Authentication failed", fields...)
	}
}

// LogTokenRefresh logs a token refresh event
func (l *Logger) LogTokenRefresh(ctx context.Context, success bool, userID string, err error, duration time.Duration) {
	eventType := "token_refresh_success"
	if !success {
		eventType = "token_refresh_failure"
	}
	
	fields := []LogField{
		WithUserID(userID),
		WithEventType(eventType),
		WithDuration(duration),
	}
	
	if err != nil {
		fields = append(fields, WithError(err))
	}
	
	if success {
		l.Info(ctx, "Token refreshed successfully", fields...)
	} else {
		l.Warn(ctx, "Token refresh failed", fields...)
	}
}

// LogSecurityEvent logs a security-related event
func (l *Logger) LogSecurityEvent(ctx context.Context, eventType, severity string, userID, tenantID string, details map[string]interface{}) {
	fields := []LogField{
		WithUserID(userID),
		WithTenantID(tenantID),
		WithEventType(eventType),
	}
	
	// Add details as metadata
	for k, v := range details {
		fields = append(fields, WithMetadata(k, v))
	}
	
	msg := fmt.Sprintf("Security event: %s", eventType)
	
	switch severity {
	case "critical":
		l.Error(ctx, msg, fields...)
	case "high":
		l.Error(ctx, msg, fields...)
	case "medium":
		l.Warn(ctx, msg, fields...)
	default:
		l.Info(ctx, msg, fields...)
	}
}

// LogReplayAttempt logs a token replay attempt
func (l *Logger) LogReplayAttempt(ctx context.Context, tokenID, userID, tenantID string) {
	l.Error(ctx, "Token replay attempt detected",
		WithUserID(userID),
		WithTenantID(tenantID),
		WithEventType("replay_attempt"),
		WithMetadata("token_id_hash", hashID(tokenID)),
	)
}

// LogInvalidSignature logs an invalid signature event
func (l *Logger) LogInvalidSignature(ctx context.Context, userID, tenantID string) {
	l.Error(ctx, "Invalid token signature detected",
		WithUserID(userID),
		WithTenantID(tenantID),
		WithEventType("invalid_signature"),
	)
}

// LogClockSkew logs a clock skew detection
func (l *Logger) LogClockSkew(ctx context.Context, direction string, skew time.Duration, userID string) {
	l.Warn(ctx, "Clock skew detected",
		WithUserID(userID),
		WithEventType("clock_skew"),
		WithMetadata("direction", direction),
		WithMetadata("skew_seconds", skew.Seconds()),
	)
}

// LogSessionActivity logs session-related activity
func (l *Logger) LogSessionActivity(ctx context.Context, activity string, userID, tenantID string, sessionCount int) {
	l.Info(ctx, fmt.Sprintf("Session activity: %s", activity),
		WithUserID(userID),
		WithTenantID(tenantID),
		WithEventType("session_"+activity),
		WithMetadata("session_count", sessionCount),
	)
}

// Global logger instance
var defaultLogger = NewLogger()

// SetDefaultLogger sets the global logger instance
func SetDefaultLogger(logger *Logger) {
	defaultLogger = logger
}

// GetDefaultLogger returns the global logger instance
func GetDefaultLogger() *Logger {
	return defaultLogger
}

// Convenience functions using the default logger

// LogAuthAttempt logs using the default logger
func LogAuthAttempt(ctx context.Context, success bool, userID, tenantID string, err error, duration time.Duration) {
	defaultLogger.LogAuthAttempt(ctx, success, userID, tenantID, err, duration)
}

// LogTokenRefresh logs using the default logger
func LogTokenRefresh(ctx context.Context, success bool, userID string, err error, duration time.Duration) {
	defaultLogger.LogTokenRefresh(ctx, success, userID, err, duration)
}

// LogSecurityEvent logs using the default logger
func LogSecurityEvent(ctx context.Context, eventType, severity string, userID, tenantID string, details map[string]interface{}) {
	defaultLogger.LogSecurityEvent(ctx, eventType, severity, userID, tenantID, details)
}

// LogReplayAttempt logs using the default logger
func LogReplayAttempt(ctx context.Context, tokenID, userID, tenantID string) {
	defaultLogger.LogReplayAttempt(ctx, tokenID, userID, tenantID)
}

// LogInvalidSignature logs using the default logger
func LogInvalidSignature(ctx context.Context, userID, tenantID string) {
	defaultLogger.LogInvalidSignature(ctx, userID, tenantID)
}

// LogClockSkew logs using the default logger
func LogClockSkew(ctx context.Context, direction string, skew time.Duration, userID string) {
	defaultLogger.LogClockSkew(ctx, direction, skew, userID)
}

// Event type constants for consistent logging
const (
	EventTypeAuthSuccess        = "auth_success"
	EventTypeAuthFailure        = "auth_failure"
	EventTypeTokenRefresh       = "token_refresh"
	EventTypeTokenRefreshFail   = "token_refresh_failure"
	EventTypeSessionCreated     = "session_created"
	EventTypeSessionDestroyed   = "session_destroyed"
	EventTypeReplayAttempt      = "replay_attempt"
	EventTypeInvalidSignature   = "invalid_signature"
	EventTypeClockSkew          = "clock_skew"
	EventTypeSuspiciousRefresh  = "suspicious_refresh"
	EventTypeBruteForceAttempt  = "brute_force_attempt"
	EventTypeLogout             = "logout"
	EventTypeMiddlewareCheck    = "middleware_check"
)
