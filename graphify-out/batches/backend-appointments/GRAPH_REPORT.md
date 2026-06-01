# Graph Report - services/backend/appointments/**/*  (2026-06-02)

## Corpus Check
- 18 files · ~9,854 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 167 nodes · 385 edges · 9 communities
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 40 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-appointments 0|backend-appointments 0]]
- [[_COMMUNITY_backend-appointments 1|backend-appointments 1]]
- [[_COMMUNITY_backend-appointments 2|backend-appointments 2]]
- [[_COMMUNITY_backend-appointments 3|backend-appointments 3]]
- [[_COMMUNITY_backend-appointments 4|backend-appointments 4]]
- [[_COMMUNITY_backend-appointments 5|backend-appointments 5]]
- [[_COMMUNITY_backend-appointments 6|backend-appointments 6]]
- [[_COMMUNITY_backend-appointments 7|backend-appointments 7]]
- [[_COMMUNITY_backend-appointments 8|backend-appointments 8]]

## God Nodes (most connected - your core abstractions)
1. `initService()` - 33 edges
2. `T` - 32 edges
3. `testContext()` - 31 edges
4. `mustCreateAppointment()` - 24 edges
5. `Service` - 17 edges
6. `Context` - 15 edges
7. `requireTenant()` - 14 edges
8. `Appointment` - 11 edges
9. `Context` - 10 edges
10. `getUserID()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `TestIsValidStatus()` --calls--> `IsValidStatus()`  [INFERRED]
  appointment_test.go → appointment.go
- `TestCancelAppointment_GracePeriodBlocksPatient()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go
- `TestCancelAppointment_Success()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go
- `TestGetAppointment_PatientCannotAccessOtherPatient()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go
- `TestGetAppointment_Success()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "backend-appointments 0"
Cohesion: 0.15
Nodes (20): Service, Database, Logger, getUserID(), Appointment, AppointmentListCriteria, AppointmentListResponse, AvailabilityRequest (+12 more)

### Community 1 - "backend-appointments 1"
Cohesion: 0.10
Nodes (23): Time, UUID, IsValidStatus(), Appointment, AppointmentListCriteria, AppointmentListResponse, AppointmentStatus, AvailabilityRequest (+15 more)

### Community 2 - "backend-appointments 2"
Cohesion: 0.26
Nodes (26): initService(), T, strPtr(), TestCancelAppointment_NotFound(), TestCheckIn_CustomTime(), TestCheckIn_NotFound(), TestCheckIn_Success(), TestCheckMultiProviderAvailability() (+18 more)

### Community 3 - "backend-appointments 3"
Cohesion: 0.12
Nodes (25): Interface, CancelAppointment(), CheckIn(), CheckMultiProviderAvailability(), CreateAppointment(), GetAppointment(), GetProviderAvailability(), GetScheduleTimeline() (+17 more)

### Community 4 - "backend-appointments 4"
Cohesion: 0.19
Nodes (14): Appointment, Context, Service, Time, UUID, NewAgentAdapter(), T, TestAgentAdapter_CanBeCreated() (+6 more)

### Community 5 - "backend-appointments 5"
Cohesion: 0.33
Nodes (9): IsValidTransition(), T, TestAppointment_ComputeEndsAt(), TestAppointment_GetSetTenantID(), TestAppointment_IsConflicting(), TestAppointment_Validate(), TestIsValidStatus(), TestIsValidTransition() (+1 more)

### Community 6 - "backend-appointments 6"
Cohesion: 0.20
Nodes (10): Appointment, Service, Time, mustCreateAppointment(), TestCancelAppointment_Success(), TestGetAppointment_Success(), TestListAppointments_Pagination(), TestUpdateAppointment_NoConflict() (+2 more)

### Community 7 - "backend-appointments 7"
Cohesion: 0.40
Nodes (4): AppointmentsAuthMiddleware(), Next, Request, Response

### Community 8 - "backend-appointments 8"
Cohesion: 0.40
Nodes (5): Context, TestCancelAppointment_GracePeriodBlocksPatient(), testContextWithRole(), TestGetAppointment_PatientCannotAccessOtherPatient(), TestListAppointments_PatientRoleRequiresPatientID()

## Knowledge Gaps
- **40 isolated node(s):** `UUID`, `UpdateStatusRequest`, `AppointmentListCriteria`, `AvailabilityRequest`, `MultiProviderAvailabilityRequest` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Service` connect `backend-appointments 0` to `backend-appointments 2`?**
  _High betweenness centrality (0.231) - this node is a cross-community bridge._
- **Why does `initService()` connect `backend-appointments 2` to `backend-appointments 0`, `backend-appointments 8`, `backend-appointments 6`?**
  _High betweenness centrality (0.230) - this node is a cross-community bridge._
- **Why does `IsValidStatus()` connect `backend-appointments 1` to `backend-appointments 0`, `backend-appointments 5`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 31 inferred relationships involving `initService()` (e.g. with `TestCancelAppointment_GracePeriodBlocksPatient()` and `TestCancelAppointment_NotFound()`) actually correct?**
  _`initService()` has 31 INFERRED edges - model-reasoned connections that need verification._
- **What connects `UUID`, `UpdateStatusRequest`, `AppointmentListCriteria` to the rest of the system?**
  _40 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-appointments 0` be split into smaller, more focused modules?**
  _Cohesion score 0.14795008912655971 - nodes in this community are weakly interconnected._
- **Should `backend-appointments 1` be split into smaller, more focused modules?**
  _Cohesion score 0.10114942528735632 - nodes in this community are weakly interconnected._