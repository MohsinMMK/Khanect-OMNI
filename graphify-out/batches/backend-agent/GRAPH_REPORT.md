# Graph Report - services/backend/agent/**/*  (2026-06-02)

## Corpus Check
- 90 files · ~61,948 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1324 nodes · 2843 edges · 43 communities (42 shown, 1 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 409 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-agent 0|backend-agent 0]]
- [[_COMMUNITY_backend-agent 1|backend-agent 1]]
- [[_COMMUNITY_backend-agent 2|backend-agent 2]]
- [[_COMMUNITY_backend-agent 3|backend-agent 3]]
- [[_COMMUNITY_backend-agent 4|backend-agent 4]]
- [[_COMMUNITY_backend-agent 5|backend-agent 5]]
- [[_COMMUNITY_backend-agent 6|backend-agent 6]]
- [[_COMMUNITY_backend-agent 7|backend-agent 7]]
- [[_COMMUNITY_backend-agent 8|backend-agent 8]]
- [[_COMMUNITY_backend-agent 9|backend-agent 9]]
- [[_COMMUNITY_backend-agent 10|backend-agent 10]]
- [[_COMMUNITY_backend-agent 11|backend-agent 11]]
- [[_COMMUNITY_backend-agent 12|backend-agent 12]]
- [[_COMMUNITY_backend-agent 13|backend-agent 13]]
- [[_COMMUNITY_backend-agent 14|backend-agent 14]]
- [[_COMMUNITY_backend-agent 15|backend-agent 15]]
- [[_COMMUNITY_backend-agent 16|backend-agent 16]]
- [[_COMMUNITY_backend-agent 17|backend-agent 17]]
- [[_COMMUNITY_backend-agent 18|backend-agent 18]]
- [[_COMMUNITY_backend-agent 19|backend-agent 19]]
- [[_COMMUNITY_backend-agent 20|backend-agent 20]]
- [[_COMMUNITY_backend-agent 21|backend-agent 21]]
- [[_COMMUNITY_backend-agent 22|backend-agent 22]]
- [[_COMMUNITY_backend-agent 23|backend-agent 23]]
- [[_COMMUNITY_backend-agent 24|backend-agent 24]]
- [[_COMMUNITY_backend-agent 25|backend-agent 25]]
- [[_COMMUNITY_backend-agent 26|backend-agent 26]]
- [[_COMMUNITY_backend-agent 27|backend-agent 27]]
- [[_COMMUNITY_backend-agent 28|backend-agent 28]]
- [[_COMMUNITY_backend-agent 29|backend-agent 29]]
- [[_COMMUNITY_backend-agent 30|backend-agent 30]]
- [[_COMMUNITY_backend-agent 31|backend-agent 31]]
- [[_COMMUNITY_backend-agent 32|backend-agent 32]]
- [[_COMMUNITY_backend-agent 33|backend-agent 33]]
- [[_COMMUNITY_backend-agent 34|backend-agent 34]]
- [[_COMMUNITY_backend-agent 35|backend-agent 35]]
- [[_COMMUNITY_backend-agent 36|backend-agent 36]]
- [[_COMMUNITY_backend-agent 37|backend-agent 37]]
- [[_COMMUNITY_backend-agent 38|backend-agent 38]]
- [[_COMMUNITY_backend-agent 39|backend-agent 39]]

## God Nodes (most connected - your core abstractions)
1. `T` - 40 edges
2. `contains()` - 38 edges
3. `Context` - 29 edges
4. `resolveIdentity()` - 29 edges
5. `ContextManager` - 28 edges
6. `LiveKitAgent` - 24 edges
7. `ResponseWriter` - 23 edges
8. `NewToolCatalog()` - 22 edges
9. `initService()` - 21 edges
10. `VoiceSessionManager` - 21 edges

## Surprising Connections (you probably didn't know these)
- `TestCanQueryClinicalAgentByRole()` --calls--> `canQueryAgent()`  [INFERRED]
  access_test.go → query.go
- `TestVoiceSessionManager_EscalateSession()` --calls--> `dereferenceString()`  [INFERRED]
  escalation_test.go → api.go
- `writeJSON()` --calls--> `NewEncoder()`  [INFERRED]
  api.go → audio/encoder.go
- `VoiceStream()` --calls--> `writeJSON()`  [INFERRED]
  voice_gateway.go → api.go
- `parseQueryRequest()` --calls--> `NewDecoder()`  [INFERRED]
  api.go → audio/decoder.go

## Import Cycles
- None detected.

## Communities (43 total, 1 thin omitted)

### Community 0 - "backend-agent 0"
Cohesion: 0.06
Nodes (69): Identity, ListJobsRequest, ListToolsRequest, ListVoiceEscalationsResponse, TriageDepartmentRequest, VoiceEscalationItem, BookingList(), bookingResponseMap() (+61 more)

### Community 1 - "backend-agent 1"
Cohesion: 0.05
Nodes (73): LiveKitConfig, TriageEngine, VoiceFlowPipeline, VoicePipelineState, contains(), classifyIntentDeterministic(), AppointmentService, Context (+65 more)

### Community 2 - "backend-agent 2"
Cohesion: 0.05
Nodes (54): BackendNotificationRecipientResolver, BookingNotificationRequest, fakeNotificationDispatcher, fakeNotificationResolver, fakeNotificationScheduler, HTTPNotificationDispatcher, JobsServiceScheduler, NotificationDispatcher (+46 more)

### Community 3 - "backend-agent 3"
Cohesion: 0.05
Nodes (66): EscalationReason, EscalationTrigger, FailureTracker, SessionFailures, AgentAuditWriter, CheckExplicitHumanRequest(), CheckLowConfidence(), CheckP0Emergency() (+58 more)

### Community 4 - "backend-agent 4"
Cohesion: 0.07
Nodes (47): LanguageDetectionResult, MockSTTClient, STTClient, STTConfig, STTEnvConfig, STTMode, STTResult, STTStreamHandler (+39 more)

### Community 5 - "backend-agent 5"
Cohesion: 0.08
Nodes (41): fakeAgentStore, fakeAuditWriter, fakeQueryRuntime, noopNotificationDispatcher, AgentAuditLogEntry, boolPtr(), buildCreateBookingConfirmation(), bookingTestContext() (+33 more)

### Community 6 - "backend-agent 6"
Cohesion: 0.07
Nodes (33): ContextManager, ContextManagerFactory, ContextMode, ContextStats, ContextSummary, CriticalState, SummarizerFunc, EstimateTokens() (+25 more)

### Community 7 - "backend-agent 7"
Cohesion: 0.07
Nodes (42): AppointmentAdapter, AppointmentService, buildBookedResponse(), buildCancelledResponse(), buildPendingBookingResponse(), buildRescheduleBookingConfirmation(), doctorNameFrom(), executeBookingConfirmation() (+34 more)

### Community 8 - "backend-agent 8"
Cohesion: 0.08
Nodes (39): T, TestABDMToolAccessByRole(), TestABDMToolDefinitions(), TestABDMToolsRequireFeatureFlag(), T, TestCanQueryClinicalAgentByRole(), TestCanUseClinicalAgentToolReadVsMutate(), TestClinicalToolAccessMatrix() (+31 more)

### Community 9 - "backend-agent 9"
Cohesion: 0.08
Nodes (31): Decoder, Context, NewDecoder(), Encoder, NewEncoder(), generateSineWave(), T, sin() (+23 more)

### Community 10 - "backend-agent 10"
Cohesion: 0.07
Nodes (42): AgentJob, AgentJobStep, AgentQueryRequest, AgentQueryResponse, BookingConfirmation, BookingConfirmationAction, BookingConfirmationStatus, BookingDetails (+34 more)

### Community 11 - "backend-agent 11"
Cohesion: 0.08
Nodes (24): audioPublisher, LiveKitAgent, noopFallback, publisherTTSHandler, createAndPublishTrack(), Room, CancelFunc, FailureTracker (+16 more)

### Community 12 - "backend-agent 12"
Cohesion: 0.16
Nodes (13): SessionConfig, SessionState, Turn, VoiceSession, VoiceSessionManager, CanTransition(), Repository, Context (+5 more)

### Community 13 - "backend-agent 13"
Cohesion: 0.12
Nodes (34): DeterministicQueryRuntime, GenkitQueryRuntime, QueryRuntime, runtimeRoute, GenerateOption, agentModelEnvKey(), buildGenerateOptions(), buildRuntimePrompt() (+26 more)

### Community 14 - "backend-agent 14"
Cohesion: 0.11
Nodes (27): DetectedLanguage, LanguageDetector, DefaultLanguageDetector(), GetAllSupportedLanguages(), GetPriorityLanguages(), STTResult, NewLanguageDetector(), T (+19 more)

### Community 15 - "backend-agent 15"
Cohesion: 0.08
Nodes (36): Interface, BookingCancel(), BookingConfirm(), BookingCreate(), BookingReschedule(), BookingSlots(), EndLiveKitSession(), GetJob() (+28 more)

### Community 16 - "backend-agent 16"
Cohesion: 0.13
Nodes (25): piiPattern, SafetyScreeningResult, B, Regexp, ContainsPII(), DetectJailbreak(), DetectSensitiveContent(), BenchmarkDetectJailbreak() (+17 more)

### Community 17 - "backend-agent 17"
Cohesion: 0.13
Nodes (22): HandoffOption, VoiceAvailabilityCode, VoiceErrorPayload, VoiceTokenErrorResponse, VoiceTokenRequest, VoiceTokenResponse, HandoffOption, createRoom() (+14 more)

### Community 18 - "backend-agent 18"
Cohesion: 0.16
Nodes (13): fakeAppointmentService, Appointment, AppointmentListCriteria, AppointmentListResponse, AvailabilityRequest, AvailabilityResponse, BookingRequest, Context (+5 more)

### Community 19 - "backend-agent 19"
Cohesion: 0.14
Nodes (18): CircuitBreakerConfig, CircuitBreakerError, CircuitBreakers, ClientError, LiveKitMetricsCollector, MetricsCollector, ServerError, containsSubstring() (+10 more)

### Community 20 - "backend-agent 20"
Cohesion: 0.18
Nodes (20): AgentAuditLogEntry, AgentAuditWriter, SQLAgentAuditWriter, buildClinicalMutationAuditEntries(), buildComplianceMutationAuditEntries(), Service, AgentQueryRequest, AgentQueryResponse (+12 more)

### Community 21 - "backend-agent 21"
Cohesion: 0.16
Nodes (18): DailyUsage, LLMProvider, PricingConfig, UsageRecord, UsageTracker, DailyUsage, Context, RWMutex (+10 more)

### Community 22 - "backend-agent 22"
Cohesion: 0.19
Nodes (21): AlertSeverity, AlertType, ComplianceAlert, NotificationRecipient, CreateAlert(), GetActiveAlerts(), GetNotificationRecipients(), Context (+13 more)

### Community 23 - "backend-agent 23"
Cohesion: 0.19
Nodes (20): AuditJob, AuditSchedule, ReportFormat, ReportSchedule, ScheduleFrequency, CalculateNextRun(), CreateAuditSchedule(), CreateReportSchedule() (+12 more)

### Community 24 - "backend-agent 24"
Cohesion: 0.19
Nodes (19): ABDMQueryContext, buildABDMContent(), buildABDMQueryResponse(), buildDeterministicQueryResponse(), canQueryAgent(), consentStateLabel(), extractABDMContext(), AgentQueryRequest (+11 more)

### Community 25 - "backend-agent 25"
Cohesion: 0.17
Nodes (15): AgentAccessLevel, FeatureFlags, getBoolEnv(), getStringEnv(), CompatRole, LoadFeatureFlagsFromEnv(), T, TestAgentAccessLevel() (+7 more)

### Community 26 - "backend-agent 26"
Cohesion: 0.19
Nodes (17): SentryConfig, Event, CaptureAgentError(), FlushSentry(), Context, Duration, InitSentry(), RecoverPanic() (+9 more)

### Community 27 - "backend-agent 27"
Cohesion: 0.23
Nodes (10): AgentStore, BookingConfirmationMutator, bookingConfirmationScanner, Repository, AgentJob, AgentJobStep, BookingConfirmation, Context (+2 more)

### Community 28 - "backend-agent 28"
Cohesion: 0.20
Nodes (11): fakeVoiceSessionManager, fakeVoiceSynthesizer, fakeVoiceTranscriber, Mutex, SessionState, TTSStreamHandler, Context, RawMessage (+3 more)

### Community 29 - "backend-agent 29"
Cohesion: 0.30
Nodes (16): DefaultCircuitBreakerConfig(), DefaultTTSConfig(), NewTTSClient(), T, TestDecodeBase64Audio(), TestGenerateMockWAV(), TestLoadTTSConfigFromEnv(), TestMockTTSClient_CustomDelay() (+8 more)

### Community 30 - "backend-agent 30"
Cohesion: 0.17
Nodes (12): EndLiveKitSessionRequest, EndLiveKitSessionResponse, voiceSessionLifecycle, voiceSynthesizer, voiceTranscriber, Service, Context, Request (+4 more)

### Community 31 - "backend-agent 31"
Cohesion: 0.26
Nodes (8): mockTTSHandler, TTSClient, TTSStreamHandler, decodeBase64Audio(), CircuitBreaker, Conn, Context, Dialer

### Community 32 - "backend-agent 32"
Cohesion: 0.23
Nodes (13): MockTTSClient, TTSConfig, TTSLanguage, ttsRequest, ttsResponse, TTSResult, generateMockWAV(), Duration (+5 more)

### Community 33 - "backend-agent 33"
Cohesion: 0.14
Nodes (3): noopLiveKitMetrics, noopMetrics, Duration

### Community 34 - "backend-agent 34"
Cohesion: 0.36
Nodes (9): T, TestCircuitBreaker_Configuration(), TestCircuitBreaker_IsSuccessful_4xxNotCounted(), TestCircuitBreaker_SeparateBreakers(), TestCircuitBreaker_StateTransitions(), TestCircuitBreakers_New(), TestIsCircuitOpen(), TestIsMockMode() (+1 more)

### Community 35 - "backend-agent 35"
Cohesion: 0.29
Nodes (5): liveKitAudioPublisher, audioPublisher, Room, newAudioPublisher(), PCMLocalTrack

### Community 36 - "backend-agent 36"
Cohesion: 0.29
Nodes (4): cgoUnavailablePublisher, audioPublisher, Room, newAudioPublisher()

### Community 37 - "backend-agent 37"
Cohesion: 0.40
Nodes (4): AgentAuthMiddleware(), Request, Response, Next

### Community 39 - "backend-agent 39"
Cohesion: 0.67
Nodes (3): IsServerError(), classifyTTSError(), TestClassifyTTSError()

## Knowledge Gaps
- **161 isolated node(s):** `ListToolsRequest`, `Service`, `TriageRequest`, `TriageResponse`, `DepartmentRecommendation` (+156 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `initService()` connect `backend-agent 3` to `backend-agent 32`, `backend-agent 1`, `backend-agent 2`, `backend-agent 4`, `backend-agent 7`, `backend-agent 8`, `backend-agent 11`, `backend-agent 13`, `backend-agent 19`, `backend-agent 20`, `backend-agent 25`, `backend-agent 29`?**
  _High betweenness centrality (0.291) - this node is a cross-community bridge._
- **Why does `contains()` connect `backend-agent 1` to `backend-agent 0`, `backend-agent 2`, `backend-agent 3`, `backend-agent 4`, `backend-agent 5`, `backend-agent 6`, `backend-agent 39`, `backend-agent 13`, `backend-agent 16`, `backend-agent 24`, `backend-agent 29`?**
  _High betweenness centrality (0.262) - this node is a cross-community bridge._
- **Why does `NewToolCatalog()` connect `backend-agent 8` to `backend-agent 0`, `backend-agent 3`, `backend-agent 5`, `backend-agent 20`, `backend-agent 25`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Are the 35 inferred relationships involving `contains()` (e.g. with `.lookupResponse()` and `.RecommendDepartment()`) actually correct?**
  _`contains()` has 35 INFERRED edges - model-reasoned connections that need verification._
- **Are the 24 inferred relationships involving `resolveIdentity()` (e.g. with `.BookingCancel()` and `.BookingConfirm()`) actually correct?**
  _`resolveIdentity()` has 24 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ListToolsRequest`, `Service`, `TriageRequest` to the rest of the system?**
  _161 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-agent 0` be split into smaller, more focused modules?**
  _Cohesion score 0.06422466422466422 - nodes in this community are weakly interconnected._