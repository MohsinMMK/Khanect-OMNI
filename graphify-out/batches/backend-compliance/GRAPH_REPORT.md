# Graph Report - services/backend/compliance/**/*  (2026-06-02)

## Corpus Check
- 6 files · ~2,663 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 59 nodes · 119 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-compliance 0|backend-compliance 0]]
- [[_COMMUNITY_backend-compliance 1|backend-compliance 1]]
- [[_COMMUNITY_backend-compliance 2|backend-compliance 2]]
- [[_COMMUNITY_backend-compliance 3|backend-compliance 3]]
- [[_COMMUNITY_backend-compliance 4|backend-compliance 4]]
- [[_COMMUNITY_backend-compliance 5|backend-compliance 5]]
- [[_COMMUNITY_backend-compliance 6|backend-compliance 6]]
- [[_COMMUNITY_backend-compliance 7|backend-compliance 7]]
- [[_COMMUNITY_backend-compliance 8|backend-compliance 8]]
- [[_COMMUNITY_backend-compliance 9|backend-compliance 9]]
- [[_COMMUNITY_backend-compliance 10|backend-compliance 10]]
- [[_COMMUNITY_backend-compliance 11|backend-compliance 11]]
- [[_COMMUNITY_backend-compliance 12|backend-compliance 12]]

## God Nodes (most connected - your core abstractions)
1. `Service` - 14 edges
2. `Context` - 12 edges
3. `requireTenant()` - 12 edges
4. `Context` - 9 edges
5. `UUID` - 7 edges
6. `AnonymizationJob` - 7 edges
7. `PatientConsent` - 7 edges
8. `ComplianceReport` - 5 edges
9. `GetAuditLogs()` - 4 edges
10. `CreateComplianceReport()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `GetPatientConsents()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 3 → community 4_
- `CreateAnonymizationJob()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 4 → community 5_
- `CreateComplianceReport()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 4 → community 7_
- `GetAuditLogs()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 4 → community 8_
- `UpdateConsent()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 4 → community 9_

## Import Cycles
- None detected.

## Communities (13 total, 3 thin omitted)

### Community 0 - "backend-compliance 0"
Cohesion: 0.36
Nodes (5): CreateAnonymizationJobRequest, CreateComplianceReportRequest, GetComplianceReportsResponse, Context, requireTenant()

### Community 1 - "backend-compliance 1"
Cohesion: 0.38
Nodes (5): AuditLogEntry, GetAuditLogsRequest, GetAuditLogsResponse, GetPatientConsentsRequest, UpdateConsentRequest

### Community 2 - "backend-compliance 2"
Cohesion: 0.43
Nodes (5): AnonymizationJob, ComplianceReport, UpdateAnonymizationJobRequest, Time, UUID

### Community 3 - "backend-compliance 3"
Cohesion: 0.33
Nodes (5): Interface, GetAnonymizationJobs(), GetPatientConsents(), GetAnonymizationJobsResponse, GetPatientConsentsResponse

### Community 4 - "backend-compliance 4"
Cohesion: 0.40
Nodes (5): GetComplianceReports(), Context, ListAllConsents(), GetComplianceReportsResponse, ListAllConsentsResponse

### Community 5 - "backend-compliance 5"
Cohesion: 0.40
Nodes (5): AnonymizationJob, CreateAnonymizationJobRequest, CreateAnonymizationJob(), UpdateAnonymizationJob(), UpdateAnonymizationJobRequest

### Community 6 - "backend-compliance 6"
Cohesion: 0.40
Nodes (4): GetAnonymizationJobsResponse, Service, Database, initService()

### Community 7 - "backend-compliance 7"
Cohesion: 0.67
Nodes (3): ComplianceReport, CreateComplianceReportRequest, CreateComplianceReport()

### Community 8 - "backend-compliance 8"
Cohesion: 0.67
Nodes (3): GetAuditLogs(), GetAuditLogsRequest, GetAuditLogsResponse

### Community 9 - "backend-compliance 9"
Cohesion: 0.67
Nodes (3): UpdateConsent(), PatientConsent, UpdateConsentRequest

## Knowledge Gaps
- **15 isolated node(s):** `GetPatientConsentsResponse`, `ListAllConsentsResponse`, `GetAuditLogsRequest`, `GetAuditLogsResponse`, `GetComplianceReportsResponse` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Service` connect `backend-compliance 6` to `backend-compliance 0`, `backend-compliance 1`, `backend-compliance 2`, `backend-compliance 10`, `backend-compliance 11`, `backend-compliance 12`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `Context` connect `backend-compliance 4` to `backend-compliance 3`, `backend-compliance 5`, `backend-compliance 7`, `backend-compliance 8`, `backend-compliance 9`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `requireTenant()` connect `backend-compliance 0` to `backend-compliance 1`, `backend-compliance 2`, `backend-compliance 6`, `backend-compliance 10`, `backend-compliance 11`, `backend-compliance 12`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `GetPatientConsentsResponse`, `ListAllConsentsResponse`, `GetAuditLogsRequest` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._