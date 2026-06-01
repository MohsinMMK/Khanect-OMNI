# Graph Report - services/backend/patients/**/*  (2026-06-02)

## Corpus Check
- 16 files · ~5,908 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 115 nodes · 242 edges · 7 communities
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-patients 0|backend-patients 0]]
- [[_COMMUNITY_backend-patients 1|backend-patients 1]]
- [[_COMMUNITY_backend-patients 2|backend-patients 2]]
- [[_COMMUNITY_backend-patients 3|backend-patients 3]]
- [[_COMMUNITY_backend-patients 4|backend-patients 4]]
- [[_COMMUNITY_backend-patients 5|backend-patients 5]]
- [[_COMMUNITY_backend-patients 6|backend-patients 6]]

## God Nodes (most connected - your core abstractions)
1. `initService()` - 18 edges
2. `testContext()` - 18 edges
3. `T` - 18 edges
4. `Patient` - 13 edges
5. `mustCreatePatient()` - 13 edges
6. `Service` - 12 edges
7. `Context` - 11 edges
8. `requireTenant()` - 8 edges
9. `AgentAdapter` - 7 edges
10. `T` - 7 edges

## Surprising Connections (you probably didn't know these)
- `TestCreatePatient_Success()` --calls--> `strPtr()`  [INFERRED]
  service_test.go → patient_test.go
- `TestAgentAdapter_CanBeCreated()` --calls--> `NewAgentAdapter()`  [INFERRED]
  agent_adapter_test.go → agent_adapter.go
- `TestGetPatientHistory_Placeholder()` --calls--> `NewAgentAdapter()`  [INFERRED]
  agent_adapter_test.go → agent_adapter.go
- `TestNewAgentAdapter()` --calls--> `NewAgentAdapter()`  [INFERRED]
  agent_adapter_test.go → agent_adapter.go
- `TestIsSensitiveChange()` --calls--> `IsSensitiveChange()`  [INFERRED]
  patient_test.go → patient.go

## Import Cycles
- None detected.

## Communities (7 total, 0 thin omitted)

### Community 0 - "backend-patients 0"
Cohesion: 0.20
Nodes (16): Database, Logger, CreatePatientRequest, Service, UpdatePatientRequest, getIdempotencyKey(), getUserID(), Address (+8 more)

### Community 1 - "backend-patients 1"
Cohesion: 0.28
Nodes (24): initService(), Context, Patient, Service, T, mustCreatePatient(), setTestTenant(), testContext() (+16 more)

### Community 2 - "backend-patients 2"
Cohesion: 0.18
Nodes (16): Context, Service, Time, UUID, NewAgentAdapter(), T, TestAgentAdapter_CanBeCreated(), TestAppointmentSummary_DefaultValues() (+8 more)

### Community 3 - "backend-patients 3"
Cohesion: 0.13
Nodes (10): Address, EmergencyContact, Time, UUID, Address, EmergencyContact, Patient, PatientListResponse (+2 more)

### Community 4 - "backend-patients 4"
Cohesion: 0.24
Nodes (11): CreatePatientRequest, CreatePatient(), GetPatient(), Context, Patient, PatientListResponse, PatientSearchCriteria, ListPatients() (+3 more)

### Community 5 - "backend-patients 5"
Cohesion: 0.33
Nodes (9): IsSensitiveChange(), T, strPtr(), TestCreatePatientRequest_Validation(), TestIsSensitiveChange(), TestPatient_Age(), TestPatient_FullName(), TestPatient_GetSetTenantID() (+1 more)

### Community 6 - "backend-patients 6"
Cohesion: 0.40
Nodes (4): PatientsAuthMiddleware(), Next, Request, Response

## Knowledge Gaps
- **22 isolated node(s):** `CreatePatientRequest`, `UpdatePatientRequest`, `PatientSearchCriteria`, `PatientListResponse`, `Interface` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `initService()` connect `backend-patients 1` to `backend-patients 0`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Why does `IsSensitiveChange()` connect `backend-patients 5` to `backend-patients 0`, `backend-patients 3`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Why does `Service` connect `backend-patients 0` to `backend-patients 1`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `initService()` (e.g. with `TestCreatePatient_IdempotencyKey()` and `TestCreatePatient_Success()`) actually correct?**
  _`initService()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **What connects `CreatePatientRequest`, `UpdatePatientRequest`, `PatientSearchCriteria` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-patients 3` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._