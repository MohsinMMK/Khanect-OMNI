# Phase 13: Adapters and Observability - Research Document

> **Purpose:** Research findings to inform the implementation plan for Phase 13  
> **Requirement:** AGENT-12 (Observability Integration)  
> **Date:** 2026-03-19  
> **Status:** Research Complete

---

## Executive Summary

This document provides comprehensive research findings for implementing Phase 13: Adapters and Observability. It covers technical approaches, existing codebase patterns, library recommendations, and integration points with Phase 11-12 code.

### Key Findings

1. **Prometheus client is already available** (`github.com/prometheus/client_golang v1.23.2`) - no new dependencies needed
2. **Adapter pattern already exists** - `booking.go` shows the `AppointmentService` interface pattern
3. **Circuit breaker pattern established** - can extend `MetricsCollector` interface for metrics
4. **Slog is standard for Go** - use `log/slog` for structured JSON logging (Go 1.21+)
5. **Environment-based feature flags** - follow existing pattern from `circuit_breaker.go`

---

## 1. Backend: Appointments Adapter

### 1.1 Current State Analysis

The existing `booking.go` already implements an adapter pattern:

```go
// AppointmentService interface - already defined in booking.go
type AppointmentService interface {
    GetSlots(ctx context.Context, req *SlotsRequest) ([]SlotInfo, error)
    Create(ctx context.Context, req *BookingRequest) (*appointments.Appointment, error)
    Cancel(ctx context.Context, appointmentID string) error
    Get(ctx context.Context, appointmentID string) (*appointments.Appointment, error)
    Reschedule(ctx context.Context, req *RescheduleRequest) (*appointments.Appointment, error)
    ListByPatient(ctx context.Context, patientID string, statuses []string) (*appointments.AppointmentListResponse, error)
}
```

The `AppointmentAdapter` struct implements this interface by calling Encore API methods:
- `appointments.GetProviderAvailability()`
- `appointments.CreateAppointment()`
- `appointments.CancelAppointment()`
- etc.

### 1.2 Technical Approach

**Decision:** Create `appointments/agent_adapter.go` as a thin wrapper

The adapter should:
1. **Expose domain-specific methods** for voice booking flows
2. **Handle error mapping** - convert Encore errors to agent-friendly errors
3. **Add observability hooks** - emit metrics for adapter operations
4. **Maintain tenant isolation** - all calls must include tenant context

**File Structure:**
```
services/backend/appointments/
├── agent_adapter.go          # NEW: Voice booking adapter
├── agent_adapter_test.go     # NEW: Adapter tests
├── appointment.go            # EXISTING
├── service.go                # EXISTING
└── ...
```

**Code Pattern:**
```go
// appointments/agent_adapter.go
package appointments

import (
    "context"
    "fmt"
    "time"
    
    "github.com/google/uuid"
)

// AgentAdapter provides voice-friendly appointment operations
type AgentAdapter struct {
    svc *Service
}

func NewAgentAdapter(svc *Service) *AgentAdapter {
    return &AgentAdapter{svc: svc}
}

// SlotInfo represents a bookable slot for voice responses
type SlotInfo struct {
    SlotID          string    `json:"slot_id"`
    StartTime       time.Time `json:"start_time"`
    EndTime         time.Time `json:"end_time"`
    ProviderID      string    `json:"provider_id"`
    ProviderName    string    `json:"provider_name"`
    Department      string    `json:"department"`
    IsAvailable     bool      `json:"is_available"`
}

// FindAvailableSlots returns slots for voice booking
func (a *AgentAdapter) FindAvailableSlots(
    ctx context.Context,
    tenantID uuid.UUID,
    department string,
    date time.Time,
    durationMinutes int,
) ([]SlotInfo, error) {
    // Implementation calls existing service methods
    // with transformation for voice-friendly format
}

// CreateBookingFromVoice creates appointment from voice session
func (a *AgentAdapter) CreateBookingFromVoice(
    ctx context.Context,
    tenantID uuid.UUID,
    patientID uuid.UUID,
    slot SlotInfo,
    reason string,
) (*Appointment, error) {
    // Transform voice slot to appointment request
    // Call CreateAppointment internally
}
```

---

## 2. Backend: Patients Adapter

### 2.1 Current State Analysis

The `patients` service provides:
- `CreatePatient()`
- `GetPatient()`
- `UpdatePatient()`
- `ListPatients()` (with search)

### 2.2 Technical Approach

**Decision:** Create `patients/agent_adapter.go` for patient context retrieval

**Key Methods Needed:**

| Method | Purpose |
|--------|---------|
| `GetPatientForVoice()` | Patient lookup by ID for voice context |
| `FindPatientByPhone()` | Phone-based lookup for returning patients |
| `GetPatientHistory()` | Recent visits/appointments for context |
| `VerifyPatientIdentity()` | Confirm patient identity before booking |

**Code Pattern:**
```go
// patients/agent_adapter.go
package patients

import (
    "context"
    "time"
    
    "github.com/google/uuid"
)

// AgentAdapter provides patient operations for voice agent
type AgentAdapter struct {
    svc *Service
}

func NewAgentAdapter(svc *Service) *AgentAdapter {
    return &AgentAdapter{svc: svc}
}

// VoicePatientContext represents patient data for voice sessions
type VoicePatientContext struct {
    PatientID       string     `json:"patient_id"`
    FullName        string     `json:"full_name"`
    Phone           string     `json:"phone"`
    ABHANumber      *string    `json:"abha_number,omitempty"`
    LastVisit       *time.Time `json:"last_visit,omitempty"`
    PreferredLang   string     `json:"preferred_language"`
    HasAppointment  bool       `json:"has_upcoming_appointment"`
}

// GetPatientForVoice returns patient context for voice session
func (a *AgentAdapter) GetPatientForVoice(
    ctx context.Context,
    tenantID uuid.UUID,
    patientID uuid.UUID,
) (*VoicePatientContext, error) {
    // Get patient + recent appointments
    // Return voice-optimized context
}

// FindPatientByPhone lookups patient by phone (for voice identification)
func (a *AgentAdapter) FindPatientByPhone(
    ctx context.Context,
    tenantID uuid.UUID,
    phone string,
) (*VoicePatientContext, error) {
    // Use ListPatients with phone filter
    // Return single match or error if ambiguous
}
```

---

## 3. Backend: Observability Infrastructure

### 3.1 Prometheus Metrics

**Current State:** Prometheus client already in go.mod:
```
github.com/prometheus/client_golang v1.23.2
```

**Recommended Metric Types:**

| Metric Name | Type | Purpose |
|-------------|------|---------|
| `khanect_agent_voice_sessions_total` | Counter | Total voice sessions |
| `khanect_agent_escalations_total` | Counter | Escalations by reason |
| `khanect_agent_p0_triggers_total` | Counter | Emergency triggers |
| `khanect_agent_stt_requests_duration_seconds` | Histogram | STT latency |
| `khanect_agent_tts_requests_duration_seconds` | Histogram | TTS latency |
| `khanect_agent_llm_requests_duration_seconds` | Histogram | LLM latency |
| `khanect_agent_tool_calls_total` | Counter | Tool usage by name |
| `khanect_agent_active_sessions` | Gauge | Current active sessions |
| `khanect_agent_circuit_breaker_state` | Gauge | Circuit breaker state (0=closed, 1=open, 2=half-open) |

**File Structure:**
```
services/backend/observability/agent/
├── metrics.go           # Prometheus metrics definitions
├── metrics_test.go      # Metrics validation tests
├── logging.go           # Structured JSON logging
├── logging_test.go      # Logging tests
└── alerts.go            # Alert rule definitions (documentation)
```

**Implementation Pattern:**

```go
// observability/agent/metrics.go
package agent

import (
    "github.com/prometheus/client_golang/prometheus"
    "github.com/prometheus/client_golang/prometheus/promauto"
)

var (
    // VoiceSessionsTotal counts total voice sessions
    VoiceSessionsTotal = promauto.NewCounterVec(
        prometheus.CounterOpts{
            Name: "khanect_agent_voice_sessions_total",
            Help: "Total number of voice sessions initiated",
        },
        []string{"tenant_id", "language", "outcome"}, // outcome: success|escalated|error
    )
    
    // EscalationsTotal counts escalations by reason
    EscalationsTotal = promauto.NewCounterVec(
        prometheus.CounterOpts{
            Name: "khanect_agent_escalations_total",
            Help: "Total number of escalations by reason",
        },
        []string{"tenant_id", "reason"}, // reason: p0_emergency|low_confidence|frustration|...
    )
    
    // P0TriggersTotal counts emergency triggers
    P0TriggersTotal = promauto.NewCounterVec(
        prometheus.CounterOpts{
            Name: "khanect_agent_p0_triggers_total",
            Help: "Total number of P0 emergency triggers",
        },
        []string{"tenant_id", "keyword_matched"},
    )
    
    // RequestDuration tracks latency histograms
    RequestDuration = promauto.NewHistogramVec(
        prometheus.HistogramOpts{
            Name:    "khanect_agent_request_duration_seconds",
            Help:    "Request duration in seconds",
            Buckets: prometheus.DefBuckets, // 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10
        },
        []string{"operation"}, // operation: stt|tts|llm|tool_call
    )
    
    // ActiveSessions gauge for current sessions
    ActiveSessions = promauto.NewGaugeVec(
        prometheus.GaugeOpts{
            Name: "khanect_agent_active_sessions",
            Help: "Number of currently active voice sessions",
        },
        []string{"tenant_id"},
    )
)
```

**Integration with Circuit Breaker:**

The existing `circuit_breaker.go` already has a `MetricsCollector` interface:

```go
// Extend the existing interface
type MetricsCollector interface {
    RecordCircuitBreakerStateChange(name string, from, to gobreaker.State)
    RecordVoiceSessionStarted(tenantID, language string)
    RecordVoiceSessionEnded(tenantID, language, outcome string, duration time.Duration)
    RecordEscalation(tenantID string, reason EscalationReason)
    RecordP0Trigger(tenantID, keyword string)
}
```

---

## 4. Backend: Sentry Integration

### 4.1 Library Recommendation

**Library:** `github.com/getsentry/sentry-go` (standard Sentry Go SDK)

**Version:** Latest stable (v0.31.0 as of 2026)

**Installation:**
```bash
cd services/backend
go get github.com/getsentry/sentry-go
```

### 4.2 Technical Approach

**File:** `services/backend/agent/sentry.go`

**Key Features:**
1. **Panic recovery** - Capture unhandled panics in voice pipeline
2. **Error tracking** - Send agent errors with context
3. **Performance monitoring** - Track voice pipeline stages
4. **Correlation ID integration** - Link Sentry events with logs

**Implementation Pattern:**

```go
// sentry.go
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
        DSN:              cfg.DSN,
        Environment:      cfg.Environment,
        Release:          cfg.Release,
        TracesSampleRate: cfg.SampleRate,
        BeforeSend: func(event *sentry.Event, hint *sentry.EventHint) *sentry.Event {
            // Filter out PII before sending
            event = sanitizeSentryEvent(event)
            return event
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
            "session_id": sessionID,
            "tenant_id":  tenantID,
            "user_id":    userID,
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
        // Re-panic after reporting (optional, depending on desired behavior)
        // panic(r)
    }
}

func sanitizeSentryEvent(event *sentry.Event) *sentry.Event {
    // Remove PII from event messages and contexts
    // Apply same redaction rules as logging
    event.Message = RedactPII(event.Message)
    return event
}
```

**Integration with LiveKit Agent:**

```go
// In livekit_agent.go - add defer RecoverPanic
go func() {
    defer RecoverPanic(ctx, session.SessionID.String())
    // ... audio processing logic
}()
```

---

## 5. Backend: Structured JSON Logging

### 5.1 Technical Approach

**Decision:** Use standard library `log/slog` (Go 1.21+)

**Rationale:**
- No external dependencies
- Structured JSON output
- Context-aware logging
- Correlation ID support

### 5.2 Implementation Pattern

**File:** `observability/agent/logging.go`

```go
package agent

import (
    "context"
    "encoding/json"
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
            // Rename "msg" to "message" for consistency
            if a.Key == slog.MessageKey {
                return slog.String("message", a.Value.String())
            }
            // Rename "level" to "severity"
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
    // Simple hash for demonstration - use proper hashing in production
    // Consider HMAC with secret for security
    return "hash:" + id[:8]
}

// Correlation ID context key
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
    // Generate ULID or similar
    return time.Now().UTC().Format("20060102150405") + "-" + generateRandomString(8)
}
```

**Correlation ID Propagation:**

```go
// middleware/correlation.go or in agent service
func CorrelationMiddleware() func(context.Context) context.Context {
    return func(ctx context.Context) context.Context {
        // Extract from incoming request header or generate new
        correlationID := extractOrGenerateCorrelationID(ctx)
        return WithCorrelationID(ctx, correlationID)
    }
}
```

---

## 6. Backend: Feature Flags

### 6.1 Technical Approach

**Decision:** Environment-based feature flags (simple, no external dependencies)

**Rationale:**
- No additional infrastructure needed
- Consistent with existing `circuit_breaker.go` config pattern
- Can migrate to feature flag service later without code changes

### 6.2 Required Feature Flags

| Flag | Description | Default |
|------|-------------|---------|
| `AGENT_VOICE_ENABLED` | Enable voice agent functionality | `true` |
| `AGENT_CLINICAL_ENABLED` | Enable clinical agent tools | `false` |
| `AGENT_BILLING_ENABLED` | Enable billing agent tools | `false` |
| `AGENT_COMPLIANCE_ENABLED` | Enable compliance agent tools | `false` |
| `AI_PROVIDER_MODE` | STT/TTS mode: `live` or `mock` | `live` |
| `AGENT_SENTRY_ENABLED` | Enable Sentry error reporting | `false` |
| `AGENT_PROMETHEUS_ENABLED` | Enable Prometheus metrics | `true` |
| `AGENT_DEBUG_LOGGING` | Enable debug-level logging | `false` |

### 6.3 Implementation Pattern

**File:** `services/backend/agent/config.go` (extend existing)

```go
// feature_flags.go
package agent

import (
    "os"
    "strconv"
    "strings"
)

// FeatureFlags holds all feature flag configurations
type FeatureFlags struct {
    VoiceEnabled     bool
    ClinicalEnabled  bool
    BillingEnabled   bool
    ComplianceEnabled bool
    AIProviderMode   string // "live" | "mock"
    SentryEnabled    bool
    PrometheusEnabled bool
    DebugLogging     bool
}

// LoadFeatureFlagsFromEnv loads feature flags from environment
func LoadFeatureFlagsFromEnv() FeatureFlags {
    return FeatureFlags{
        VoiceEnabled:      getBoolEnv("AGENT_VOICE_ENABLED", true),
        ClinicalEnabled:   getBoolEnv("AGENT_CLINICAL_ENABLED", false),
        BillingEnabled:    getBoolEnv("AGENT_BILLING_ENABLED", false),
        ComplianceEnabled: getBoolEnv("AGENT_COMPLIANCE_ENABLED", false),
        AIProviderMode:    getStringEnv("AI_PROVIDER_MODE", "live"),
        SentryEnabled:     getBoolEnv("AGENT_SENTRY_ENABLED", false),
        PrometheusEnabled: getBoolEnv("AGENT_PROMETHEUS_ENABLED", true),
        DebugLogging:      getBoolEnv("AGENT_DEBUG_LOGGING", false),
    }
}

// IsAgentEnabled checks if a specific agent type is enabled for a role
func (f *FeatureFlags) IsAgentEnabled(agentType string, role CompatRole) bool {
    switch agentType {
    case "voice":
        return f.VoiceEnabled
    case "clinical":
        // Clinical only for provider/nurse/admin when enabled
        if !f.ClinicalEnabled {
            return false
        }
        return role == CompatRoleProvider || role == CompatRoleNurse || role == CompatRoleAdmin
    case "billing":
        // Billing for staff/provider/admin when enabled
        if !f.BillingEnabled {
            return false
        }
        return role == CompatRoleStaff || role == CompatRoleProvider || role == CompatRoleAdmin
    case "compliance":
        // Compliance for admin only when enabled
        return f.ComplianceEnabled && role == CompatRoleAdmin
    default:
        return false
    }
}

func getBoolEnv(key string, defaultVal bool) bool {
    if v := os.Getenv(key); v != "" {
        if b, err := strconv.ParseBool(v); err == nil {
            return b
        }
    }
    return defaultVal
}

func getStringEnv(key, defaultVal string) string {
    if v := os.Getenv(key); v != "" {
        return strings.TrimSpace(v)
    }
    return defaultVal
}
```

---

## 7. Backend: Pricing/LLM Usage Tracking

### 7.1 Technical Approach

**File:** `services/backend/agent/pricing.go`

**Purpose:** Track LLM usage for cost monitoring and alerts

**Implementation:**

```go
// pricing.go
package agent

import (
    "context"
    "sync"
    "time"
)

// LLMProvider represents supported LLM providers
type LLMProvider string

const (
    ProviderGoogle    LLMProvider = "google"
    ProviderOpenAI    LLMProvider = "openai"
    ProviderAnthropic LLMProvider = "anthropic"
)

// PricingConfig holds per-provider pricing (cents per 1K tokens)
type PricingConfig struct {
    InputTokenCostCents  float64
    OutputTokenCostCents float64
}

var defaultPricing = map[LLMProvider]PricingConfig{
    ProviderGoogle: {
        InputTokenCostCents:  0.03,  // $0.30 per 1M tokens
        OutputTokenCostCents: 0.25,  // $2.50 per 1M tokens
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
    Timestamp     time.Time
    TenantID      string
    SessionID     string
    Provider      LLMProvider
    Model         string
    InputTokens   int
    OutputTokens  int
    CostCents     float64
    Operation     string // e.g., "intent_classification", "response_generation"
    DurationMs    int64
}

// DailyUsage aggregates usage by day
type DailyUsage struct {
    Date          string
    TenantID      string
    TotalCalls    int
    TotalTokens   int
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
        Timestamp:     time.Now().UTC(),
        TenantID:      tenantID,
        SessionID:     sessionID,
        Provider:      provider,
        Model:         model,
        InputTokens:   inputTokens,
        OutputTokens:  outputTokens,
        CostCents:     costCents,
        Operation:     operation,
        DurationMs:    durationMs,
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
```

---

## 8. Mobile: Analytics Integration

### 8.1 Technical Approach

**Files to Create:**
```
apps/mobile-patient/src/lib/analytics/
├── voice.ts              # Voice usage tracking
├── types.ts              # Analytics type definitions
└── __tests__/
    └── voice.test.ts     # Tests

apps/mobile-patient/src/lib/errors/
├── voice.ts              # Voice error handling + telemetry
└── index.ts              # Error exports
```

### 8.2 Voice Analytics Pattern

```typescript
// lib/analytics/voice.ts
import { createClient } from '@supabase/supabase-js';

interface VoiceSessionEvent {
  sessionId: string;
  eventType: 'started' | 'ended' | 'escalated' | 'booking_confirmed' | 'error';
  timestamp: Date;
  durationMs?: number;
  language?: string;
  errorType?: string;
  metadata?: Record<string, unknown>;
}

interface VoiceAnalytics {
  trackSessionStart(language: string): void;
  trackSessionEnd(durationMs: number, outcome: 'success' | 'escalated' | 'error'): void;
  trackEscalation(reason: string): void;
  trackBookingConfirmed(): void;
  trackError(errorType: string, errorMessage: string): void;
}

class VoiceAnalyticsImpl implements VoiceAnalytics {
  private sessionId: string | null = null;
  private sessionStartTime: number | null = null;
  
  trackSessionStart(language: string): void {
    this.sessionId = generateSessionId();
    this.sessionStartTime = Date.now();
    
    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'started',
      timestamp: new Date(),
      language,
    });
  }
  
  trackSessionEnd(durationMs: number, outcome: 'success' | 'escalated' | 'error'): void {
    if (!this.sessionId) return;
    
    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'ended',
      timestamp: new Date(),
      durationMs,
    });
    
    // Clear session
    this.sessionId = null;
    this.sessionStartTime = null;
  }
  
  trackEscalation(reason: string): void {
    if (!this.sessionId) return;
    
    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'escalated',
      timestamp: new Date(),
      metadata: { reason },
    });
  }
  
  trackBookingConfirmed(): void {
    if (!this.sessionId) return;
    
    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'booking_confirmed',
      timestamp: new Date(),
    });
  }
  
  trackError(errorType: string, errorMessage: string): void {
    if (!this.sessionId) return;
    
    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'error',
      timestamp: new Date(),
      errorType,
      metadata: { message: errorMessage },
    });
  }
  
  private async sendEvent(event: VoiceSessionEvent): Promise<void> {
    // Send to analytics endpoint or queue for batching
    try {
      await fetch('/api/analytics/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
    } catch {
      // Fail silently - analytics should not break functionality
    }
  }
}

function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export const voiceAnalytics = new VoiceAnalyticsImpl();
```

---

## 9. Mobile: Error Telemetry

### 9.1 Sentry for React Native

**Library:** `@sentry/react-native`

**Installation:**
```bash
cd apps/mobile-patient
npx expo install @sentry/react-native
```

**Setup:**
```typescript
// lib/errors/sentry.ts
import * as Sentry from '@sentry/react-native';

export function initSentry() {
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    environment: process.env.EXPO_PUBLIC_ENVIRONMENT || 'development',
    
    // Performance monitoring
    tracesSampleRate: 0.1,
    
    // Session replay for errors
    replaysSessionSampleRate: 0.0,
    replaysOnErrorSampleRate: 1.0,
    
    beforeSend: (event) => {
      // Filter out PII
      return sanitizeEvent(event);
    },
  });
}

function sanitizeEvent(event: Sentry.Event): Sentry.Event {
  // Remove sensitive data
  if (event.extra?.sessionId) {
    event.extra.sessionId = hashId(event.extra.sessionId as string);
  }
  return event;
}

function hashId(id: string): string {
  // One-way hash for privacy
  return `hash:${id.slice(0, 8)}`;
}
```

**Voice Error Handling:**
```typescript
// lib/errors/voice.ts
import * as Sentry from '@sentry/react-native';

export enum VoiceErrorType {
  CONNECTION_FAILED = 'CONNECTION_FAILED',
  TOKEN_REFRESH_FAILED = 'TOKEN_REFRESH_FAILED',
  STT_ERROR = 'STT_ERROR',
  TTS_ERROR = 'TTS_ERROR',
  SESSION_TIMEOUT = 'SESSION_TIMEOUT',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export class VoiceError extends Error {
  constructor(
    public type: VoiceErrorType,
    message: string,
    public sessionId?: string,
    public originalError?: Error,
  ) {
    super(message);
    this.name = 'VoiceError';
  }
}

export function reportVoiceError(error: VoiceError): void {
  Sentry.withScope((scope) => {
    scope.setTag('error_type', error.type);
    scope.setTag('component', 'voice');
    
    if (error.sessionId) {
      scope.setTag('session_id_hash', hashId(error.sessionId));
    }
    
    Sentry.captureException(error);
  });
}
```

---

## 10. Alert Definitions

### 10.1 Prometheus Alert Rules

**File:** `infra/prometheus/alerts-agent.yml`

```yaml
groups:
  - name: agent_alerts
    rules:
      # High escalation rate
      - alert: AgentHighEscalationRate
        expr: |
          sum(rate(khanect_agent_escalations_total[5m])) 
          / sum(rate(khanect_agent_voice_sessions_total[5m])) > 0.3
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High agent escalation rate"
          description: "More than 30% of voice sessions are escalating"

      # P0 Emergency detected
      - alert: AgentP0Emergency
        expr: increase(khanect_agent_p0_triggers_total[1m]) > 0
        for: 0m
        labels:
          severity: critical
        annotations:
          summary: "P0 emergency keyword detected"
          description: "Emergency escalation triggered"

      # Circuit breaker open
      - alert: AgentCircuitBreakerOpen
        expr: khanect_agent_circuit_breaker_state == 1
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "Circuit breaker open for {{ $labels.service }}"

      # High latency
      - alert: AgentHighLatency
        expr: |
          histogram_quantile(0.99, 
            sum(rate(khanect_agent_request_duration_seconds_bucket[5m])) by (le, operation)
          ) > 5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High latency for {{ $labels.operation }}"

      # No sessions (outage detection)
      - alert: AgentNoSessions
        expr: sum(rate(khanect_agent_voice_sessions_total[10m])) == 0
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "No voice sessions detected"
          description: "Verify voice service is operational"
```

---

## 11. Integration Points with Phase 11-12

### 11.1 Integration Matrix

| Phase 13 Component | Integrates With | How |
|-------------------|-----------------|-----|
| Appointments Adapter | `booking.go` | Extend existing `AppointmentService` interface |
| Patients Adapter | `patients/service.go` | New adapter file, calls service methods |
| Metrics | `circuit_breaker.go` | Extend `MetricsCollector` interface |
| Metrics | `livekit_agent.go` | Emit metrics in agent lifecycle |
| Metrics | `escalation.go` | Emit escalation metrics |
| Logging | All agent files | Pass context with correlation ID |
| Sentry | `livekit_agent.go` | Defer `RecoverPanic()` in goroutines |
| Feature Flags | `service.go` | Check flags during service init |
| Feature Flags | `tools.go` | Filter tools based on flags |
| Pricing | `genkit_voice_pipeline.go` | Track LLM usage per operation |

### 11.2 Service Initialization Update

**File:** `services/backend/agent/service.go` (modifications)

```go
func initService() (*Service, error) {
    // ... existing init ...
    
    // Load feature flags
    featureFlags := LoadFeatureFlagsFromEnv()
    
    // Initialize observability
    var metricsCollector MetricsCollector
    if featureFlags.PrometheusEnabled {
        metricsCollector = NewPrometheusMetricsCollector()
    } else {
        metricsCollector = noopMetrics{}
    }
    
    // Initialize Sentry if enabled
    if featureFlags.SentryEnabled {
        if err := InitSentry(SentryConfig{
            DSN:         os.Getenv("SENTRY_DSN"),
            Environment: os.Getenv("ENCORE_ENV"),
            SampleRate:  0.1,
        }); err != nil {
            // Log but don't fail
        }
    }
    
    // Initialize logger
    logger := NewLogger(nil)
    if featureFlags.DebugLogging {
        // Set debug level
    }
    
    // Initialize usage tracker
    usageTracker := NewUsageTracker()
    
    // ... rest of init ...
}
```

---

## 12. Validation Architecture

### 12.1 Testing Strategy

| Component | Test File | Coverage Focus |
|-----------|-----------|----------------|
| Appointments Adapter | `appointments/agent_adapter_test.go` | Slot lookup, booking creation, error mapping |
| Patients Adapter | `patients/agent_adapter_test.go` | Patient lookup, history retrieval |
| Metrics | `observability/agent/metrics_test.go` | Metric emission, label correctness |
| Logging | `observability/agent/logging_test.go` | JSON output, correlation ID propagation |
| Feature Flags | `agent/feature_flags_test.go` | Flag evaluation, role-based access |
| Pricing | `agent/pricing_test.go` | Cost calculation, aggregation |

### 12.2 Integration Tests

```go
// agent/observability_integration_test.go
func TestMetricsAreEmitted(t *testing.T) {
    // Start voice session
    // Verify counter incremented
}

func TestEscalationMetrics(t *testing.T) {
    // Trigger P0 emergency
    // Verify p0_triggers_total incremented
}
```

---

## 13. File Structure Summary

### Backend Files

```
services/backend/
├── agent/
│   ├── feature_flags.go           # NEW: Feature flag configuration
│   ├── feature_flags_test.go      # NEW
│   ├── pricing.go                 # NEW: LLM usage tracking
│   ├── pricing_test.go            # NEW
│   ├── sentry.go                  # NEW: Sentry integration
│   └── service.go                 # MODIFY: Add observability init
│
├── appointments/
│   └── agent_adapter.go           # NEW: Voice booking adapter
│
├── patients/
│   └── agent_adapter.go           # NEW: Voice patient adapter
│
└── observability/
    └── agent/
        ├── metrics.go             # NEW: Prometheus metrics
        ├── metrics_test.go        # NEW
        ├── logging.go             # NEW: Structured logging
        ├── logging_test.go        # NEW
        └── alerts.go              # NEW: Alert definitions (docs)
```

### Mobile Files

```
apps/mobile-patient/src/
├── lib/
│   ├── analytics/
│   │   ├── voice.ts               # NEW: Voice analytics
│   │   └── types.ts               # NEW
│   └── errors/
│       ├── voice.ts               # NEW: Voice error handling
│       └── sentry.ts              # NEW: Sentry setup
│
└── components/
    └── voice/
        ├── BookingConfirmation.tsx  # MODIFY: Add analytics
        └── voice-call.tsx           # MODIFY: Add telemetry
```

---

## 14. Dependencies

### Go Dependencies to Add

```bash
cd services/backend
go get github.com/getsentry/sentry-go  # Sentry SDK
```

**Already Available (no action needed):**
- `github.com/prometheus/client_golang` (v1.23.2)
- `log/slog` (standard library)

### Mobile Dependencies to Add

```bash
cd apps/mobile-patient
npx expo install @sentry/react-native
```

---

## 15. Configuration Summary

### Environment Variables

| Variable | Purpose | Example |
|----------|---------|---------|
| `AGENT_VOICE_ENABLED` | Enable voice agent | `true` |
| `AGENT_CLINICAL_ENABLED` | Enable clinical tools | `false` |
| `AGENT_BILLING_ENABLED` | Enable billing tools | `false` |
| `AGENT_COMPLIANCE_ENABLED` | Enable compliance tools | `false` |
| `AGENT_SENTRY_ENABLED` | Enable Sentry | `false` |
| `AGENT_PROMETHEUS_ENABLED` | Enable metrics | `true` |
| `AGENT_DEBUG_LOGGING` | Debug logging | `false` |
| `SENTRY_DSN` | Sentry project DSN | `https://...` |
| `AI_PROVIDER_MODE` | STT/TTS mode | `live` or `mock` |

---

## Appendix A: Existing Patterns Reference

### From `circuit_breaker.go`:
- Environment-based config loading (`LoadCircuitBreakerConfig()`)
- `MetricsCollector` interface for observability hooks
- `IsMockMode()` pattern for feature toggles

### From `booking.go`:
- Adapter pattern with interface definition
- Calling Encore service methods from agent
- Error transformation

### From `service.go`:
- Service initialization pattern
- Dependency injection structure
- Build-tag conditional compilation (for `livekit_audio`)

---

*End of Research Document*
