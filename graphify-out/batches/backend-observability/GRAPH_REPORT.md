# Graph Report - services/backend/observability/**/*  (2026-06-02)

## Corpus Check
- 10 files · ~6,388 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 152 nodes · 324 edges · 11 communities
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-observability 0|backend-observability 0]]
- [[_COMMUNITY_backend-observability 1|backend-observability 1]]
- [[_COMMUNITY_backend-observability 2|backend-observability 2]]
- [[_COMMUNITY_backend-observability 3|backend-observability 3]]
- [[_COMMUNITY_backend-observability 4|backend-observability 4]]
- [[_COMMUNITY_backend-observability 5|backend-observability 5]]
- [[_COMMUNITY_backend-observability 6|backend-observability 6]]
- [[_COMMUNITY_backend-observability 7|backend-observability 7]]
- [[_COMMUNITY_backend-observability 8|backend-observability 8]]
- [[_COMMUNITY_backend-observability 9|backend-observability 9]]

## God Nodes (most connected - your core abstractions)
1. `Logger` - 21 edges
2. `Context` - 19 edges
3. `AlertManager` - 16 edges
4. `PrometheusMetricsCollector` - 14 edges
5. `hashTenantID()` - 12 edges
6. `LogField` - 10 edges
7. `WithUserID()` - 10 edges
8. `WithEventType()` - 9 edges
9. `NewPrometheusMetricsCollector()` - 8 edges
10. `SlidingWindow` - 8 edges

## Surprising Connections (you probably didn't know these)
- `TestHashTenantID()` --calls--> `hashTenantID()`  [INFERRED]
  agent/metrics_test.go → agent/metrics.go
- `TestCorrelationIDContext()` --calls--> `GetCorrelationID()`  [INFERRED]
  agent/logging_test.go → agent/logging.go
- `TestGetCorrelationIDGeneratesNew()` --calls--> `GetCorrelationID()`  [INFERRED]
  agent/logging_test.go → agent/logging.go
- `TestLiveKitMetrics()` --calls--> `NewPrometheusMetricsCollector()`  [INFERRED]
  agent/metrics_test.go → agent/metrics.go
- `TestRecordCircuitBreakerStateChange()` --calls--> `NewPrometheusMetricsCollector()`  [INFERRED]
  agent/metrics_test.go → agent/metrics.go

## Import Cycles
- None detected.

## Communities (11 total, 0 thin omitted)

### Community 0 - "backend-observability 0"
Cohesion: 0.12
Nodes (22): Alert, AlertHandler, AlertManager, DetectClockSkew(), DetectReplayAttack(), DetectUnusualRefreshPattern(), GetDefaultAlertManager(), Context (+14 more)

### Community 1 - "backend-observability 1"
Cohesion: 0.13
Nodes (18): correlationIDKey, LogFields, Logger, generateCorrelationID(), GetCorrelationID(), Context, Writer, HashID() (+10 more)

### Community 2 - "backend-observability 2"
Cohesion: 0.20
Nodes (4): Duration, hashTenantID(), PrometheusMetricsCollector, State

### Community 3 - "backend-observability 3"
Cohesion: 0.25
Nodes (12): ErrorInfo, LogEntry, LogField, getSafeErrorMessage(), redactSensitiveData(), redactTokens(), sanitizeValue(), WithAuthError() (+4 more)

### Community 4 - "backend-observability 4"
Cohesion: 0.16
Nodes (6): Duration, RecordAuthLatency(), RecordClockSkew(), RecordTokenRefreshLatency(), RecordUnusualRefreshPattern(), RecordValidationLatency()

### Community 5 - "backend-observability 5"
Cohesion: 0.41
Nodes (5): hashID(), WithEventType(), WithMetadata(), WithTenantID(), WithUserID()

### Community 6 - "backend-observability 6"
Cohesion: 0.44
Nodes (9): NewPrometheusMetricsCollector(), T, TestHashTenantID(), TestLiveKitMetrics(), TestRecordCircuitBreakerStateChange(), TestRecordEscalation(), TestRecordP0Trigger(), TestRecordVoiceSessionEnded() (+1 more)

### Community 7 - "backend-observability 7"
Cohesion: 0.33
Nodes (4): Context, LogInvalidSignature(), LogReplayAttempt(), LogSecurityEvent()

### Community 8 - "backend-observability 8"
Cohesion: 0.28
Nodes (8): Logger, GetDefaultLogger(), Writer, NewLogger(), NewLoggerWithWriter(), SetDefaultLogger(), LogLevel, Encoder

### Community 9 - "backend-observability 9"
Cohesion: 0.40
Nodes (5): Duration, LogAuthAttempt(), LogClockSkew(), LogTokenRefresh(), WithDuration()

## Knowledge Gaps
- **9 isolated node(s):** `Writer`, `correlationIDKey`, `State`, `SlidingWindow`, `ClockSkewRecord` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `redactTokens()` connect `backend-observability 3` to `backend-observability 0`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._
- **Why does `RecordSecurityEvent()` connect `backend-observability 0` to `backend-observability 4`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **What connects `Writer`, `correlationIDKey`, `State` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-observability 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Should `backend-observability 1` be split into smaller, more focused modules?**
  _Cohesion score 0.13405797101449277 - nodes in this community are weakly interconnected._