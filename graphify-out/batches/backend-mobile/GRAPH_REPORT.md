# Graph Report - services/backend/mobile/**/*  (2026-06-02)

## Corpus Check
- 37 files · ~17,141 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 355 nodes · 687 edges · 18 communities (16 shown, 2 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 65 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-mobile 0|backend-mobile 0]]
- [[_COMMUNITY_backend-mobile 1|backend-mobile 1]]
- [[_COMMUNITY_backend-mobile 2|backend-mobile 2]]
- [[_COMMUNITY_backend-mobile 3|backend-mobile 3]]
- [[_COMMUNITY_backend-mobile 4|backend-mobile 4]]
- [[_COMMUNITY_backend-mobile 5|backend-mobile 5]]
- [[_COMMUNITY_backend-mobile 6|backend-mobile 6]]
- [[_COMMUNITY_backend-mobile 7|backend-mobile 7]]
- [[_COMMUNITY_backend-mobile 8|backend-mobile 8]]
- [[_COMMUNITY_backend-mobile 9|backend-mobile 9]]
- [[_COMMUNITY_backend-mobile 10|backend-mobile 10]]
- [[_COMMUNITY_backend-mobile 11|backend-mobile 11]]
- [[_COMMUNITY_backend-mobile 12|backend-mobile 12]]
- [[_COMMUNITY_backend-mobile 13|backend-mobile 13]]
- [[_COMMUNITY_backend-mobile 14|backend-mobile 14]]

## God Nodes (most connected - your core abstractions)
1. `newTestService()` - 37 edges
2. `Context` - 33 edges
3. `testContext()` - 22 edges
4. `requireTenant()` - 20 edges
5. `getUserID()` - 17 edges
6. `getRole()` - 17 edges
7. `Context` - 16 edges
8. `Service` - 16 edges
9. `Context` - 16 edges
10. `Service` - 12 edges

## Surprising Connections (you probably didn't know these)
- `shiftQueryRowResult()` --calls--> `ShiftStatus`  [INFERRED]
  api_shifts_test.go → types.go
- `TestCreateShift_Overlap_Returns409()` --calls--> `newTestService()`  [INFERRED]
  api_shifts_test.go → api_test.go
- `TestCreateShift_NoOverlap_Returns200()` --calls--> `newTestService()`  [INFERRED]
  api_shifts_test.go → api_test.go
- `TestCreateShift_Exceeds48h_Returns422()` --calls--> `newTestService()`  [INFERRED]
  api_shifts_test.go → api_test.go
- `TestCreateShift_Under48h_Returns200()` --calls--> `newTestService()`  [INFERRED]
  api_shifts_test.go → api_test.go

## Import Cycles
- None detected.

## Communities (18 total, 2 thin omitted)

### Community 0 - "backend-mobile 0"
Cohesion: 0.08
Nodes (41): Context, ExchangeDeviceTokenRequest, ExchangeDeviceTokenResponse, LogBiometricAttemptRequest, LogBiometricAttemptResponse, Service, canModifyTask(), getRole() (+33 more)

### Community 1 - "backend-mobile 1"
Cohesion: 0.07
Nodes (59): AddClinicalNote(), AddClinicalNoteV1(), AdministerMedication(), AdministerMedicationV1(), ClockIn(), ClockInV1(), ClockOut(), ClockOutV1() (+51 more)

### Community 2 - "backend-mobile 2"
Cohesion: 0.13
Nodes (36): T, TestExchangeDeviceToken_EmptyToken(), TestExchangeDeviceToken_InvalidFormat(), TestExchangeDeviceToken_NotFound(), TestExchangeDeviceToken_TooShort(), TestExchangeDeviceToken_ValidToken(), TestExchangeDeviceToken_WrongUser(), Context (+28 more)

### Community 3 - "backend-mobile 3"
Cohesion: 0.07
Nodes (25): AddClinicalNoteRequest, AdministerMedicationRequest, ClinicalNoteResponse, ClockInResponse, ClockOutResponse, CompleteTaskRequest, Context, CreateShiftRequest (+17 more)

### Community 4 - "backend-mobile 4"
Cohesion: 0.11
Nodes (34): AddClinicalNoteRequest, AdministerMedicationRequest, ClinicalNote, ClinicalNoteResponse, ClockInResponse, ClockOutResponse, CompleteTaskRequest, CreateShiftRequest (+26 more)

### Community 5 - "backend-mobile 5"
Cohesion: 0.15
Nodes (16): T, TestErrorMiddleware_GenericErrorBecomesInternal(), TestErrorMiddleware_NoErrorPassthrough(), TestErrorMiddleware_ProblemDetailsFromEncoreError(), TestErrorMiddleware_RetryableLogic(), ErrCode, Error, ErrorMiddleware() (+8 more)

### Community 6 - "backend-mobile 6"
Cohesion: 0.16
Nodes (13): Context, ListLabResultsResponse, ListVitalsResponse, Service, TimelineResponse, ParsedRange, parseReferenceRange(), floatPtrEqual() (+5 more)

### Community 7 - "backend-mobile 7"
Cohesion: 0.27
Nodes (16): Context, T, Time, UUID, shiftQueryRowResult(), TestClockIn_Idempotent(), TestClockIn_Success(), TestClockOut_Success() (+8 more)

### Community 8 - "backend-mobile 8"
Cohesion: 0.21
Nodes (10): Database, Logger, dbQueryExecutor, rowIterator, rowScanner, sqldbExecutor, Context, ExecResult (+2 more)

### Community 9 - "backend-mobile 9"
Cohesion: 0.36
Nodes (9): float64Ptr(), T, intPtr(), strPtr(), TestAddClinicalNoteValidation(), TestCreateShiftValidation(), TestRecordVitalValidation(), TestUpdateClinicalNoteValidation() (+1 more)

### Community 10 - "backend-mobile 10"
Cohesion: 0.43
Nodes (5): Context, ExecResult, fakeQueryExecutor, rowIterator, rowScanner

### Community 11 - "backend-mobile 11"
Cohesion: 0.32
Nodes (7): ExchangeDeviceTokenRequest, ExchangeDeviceTokenResponse, LogBiometricAttemptRequest, LogBiometricAttemptResponse, RawMessage, Time, UUID

### Community 13 - "backend-mobile 13"
Cohesion: 0.40
Nodes (4): Next, Request, Response, MobileAuthMiddleware()

## Knowledge Gaps
- **71 isolated node(s):** `UpdateTaskRequest`, `CompleteTaskRequest`, `RecordVitalRequest`, `VitalResponse`, `AddClinicalNoteRequest` (+66 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `newTestService()` connect `backend-mobile 2` to `backend-mobile 7`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `shiftQueryRowResult()` connect `backend-mobile 7` to `backend-mobile 4`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `ShiftStatus` connect `backend-mobile 4` to `backend-mobile 7`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `newTestService()` (e.g. with `TestExchangeDeviceToken_EmptyToken()` and `TestExchangeDeviceToken_InvalidFormat()`) actually correct?**
  _`newTestService()` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Are the 9 inferred relationships involving `testContext()` (e.g. with `TestExchangeDeviceToken_EmptyToken()` and `TestExchangeDeviceToken_InvalidFormat()`) actually correct?**
  _`testContext()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 9 inferred relationships involving `requireTenant()` (e.g. with `.ClockIn()` and `.ClockOut()`) actually correct?**
  _`requireTenant()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 6 inferred relationships involving `getUserID()` (e.g. with `.ClockIn()` and `.ClockOut()`) actually correct?**
  _`getUserID()` has 6 INFERRED edges - model-reasoned connections that need verification._