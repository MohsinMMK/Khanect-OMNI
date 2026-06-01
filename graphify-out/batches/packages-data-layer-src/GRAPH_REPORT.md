# Graph Report - packages/data-layer/src  (2026-06-02)

## Corpus Check
- 84 files · ~23,272 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 824 nodes · 1649 edges · 33 communities (31 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_packages-data-layer-src 0|packages-data-layer-src 0]]
- [[_COMMUNITY_packages-data-layer-src 1|packages-data-layer-src 1]]
- [[_COMMUNITY_packages-data-layer-src 2|packages-data-layer-src 2]]
- [[_COMMUNITY_packages-data-layer-src 3|packages-data-layer-src 3]]
- [[_COMMUNITY_packages-data-layer-src 4|packages-data-layer-src 4]]
- [[_COMMUNITY_packages-data-layer-src 5|packages-data-layer-src 5]]
- [[_COMMUNITY_packages-data-layer-src 6|packages-data-layer-src 6]]
- [[_COMMUNITY_packages-data-layer-src 7|packages-data-layer-src 7]]
- [[_COMMUNITY_packages-data-layer-src 8|packages-data-layer-src 8]]
- [[_COMMUNITY_packages-data-layer-src 9|packages-data-layer-src 9]]
- [[_COMMUNITY_packages-data-layer-src 10|packages-data-layer-src 10]]
- [[_COMMUNITY_packages-data-layer-src 11|packages-data-layer-src 11]]
- [[_COMMUNITY_packages-data-layer-src 12|packages-data-layer-src 12]]
- [[_COMMUNITY_packages-data-layer-src 13|packages-data-layer-src 13]]
- [[_COMMUNITY_packages-data-layer-src 14|packages-data-layer-src 14]]
- [[_COMMUNITY_packages-data-layer-src 15|packages-data-layer-src 15]]
- [[_COMMUNITY_packages-data-layer-src 16|packages-data-layer-src 16]]
- [[_COMMUNITY_packages-data-layer-src 17|packages-data-layer-src 17]]
- [[_COMMUNITY_packages-data-layer-src 18|packages-data-layer-src 18]]
- [[_COMMUNITY_packages-data-layer-src 19|packages-data-layer-src 19]]
- [[_COMMUNITY_packages-data-layer-src 20|packages-data-layer-src 20]]
- [[_COMMUNITY_packages-data-layer-src 21|packages-data-layer-src 21]]
- [[_COMMUNITY_packages-data-layer-src 22|packages-data-layer-src 22]]
- [[_COMMUNITY_packages-data-layer-src 23|packages-data-layer-src 23]]
- [[_COMMUNITY_packages-data-layer-src 24|packages-data-layer-src 24]]
- [[_COMMUNITY_packages-data-layer-src 25|packages-data-layer-src 25]]
- [[_COMMUNITY_packages-data-layer-src 26|packages-data-layer-src 26]]
- [[_COMMUNITY_packages-data-layer-src 27|packages-data-layer-src 27]]
- [[_COMMUNITY_packages-data-layer-src 28|packages-data-layer-src 28]]
- [[_COMMUNITY_packages-data-layer-src 29|packages-data-layer-src 29]]
- [[_COMMUNITY_packages-data-layer-src 30|packages-data-layer-src 30]]
- [[_COMMUNITY_packages-data-layer-src 32|packages-data-layer-src 32]]

## God Nodes (most connected - your core abstractions)
1. `DataLayerRuntime` - 137 edges
2. `compilerOptions` - 12 edges
3. `TablePageInfo` - 8 edges
4. `WardsListResponse` - 8 edges
5. `WardsListInput` - 8 edges
6. `AlertsListResponse` - 7 edges
7. `AlertsListInput` - 7 edges
8. `BillingSummary` - 7 edges
9. `ComplianceSummary` - 7 edges
10. `ScheduleWindowInput` - 7 edges

## Surprising Connections (you probably didn't know these)
- `MobileWardsListResult` --references--> `WardsListResponse`  [EXTRACTED]
  src/runtime/create-mobile-runtime.ts → src/contracts/wards.ts
- `MobileAlertsListResult` --references--> `AlertsListResponse`  [EXTRACTED]
  src/runtime/create-mobile-runtime.ts → src/contracts/alerts.ts
- `DataLayerRuntime` --references--> `AlertsListResponse`  [EXTRACTED]
  src/runtime/types.ts → src/contracts/alerts.ts
- `DataLayerRuntime` --references--> `AlertsListInput`  [EXTRACTED]
  src/runtime/types.ts → src/contracts/alerts.ts
- `DataLayerRuntime` --references--> `CreateAppointmentInput`  [EXTRACTED]
  src/runtime/types.ts → src/contracts/appointments.ts

## Import Cycles
- None detected.

## Communities (33 total, 2 thin omitted)

### Community 0 - "packages-data-layer-src 0"
Cohesion: 0.05
Nodes (53): AcknowledgeAlertInput, AcknowledgeAlertInputSchema, AdjustStockInput, AdjustStockInputSchema, CreateQueueItemInput, CreateQueueItemInputSchema, FulfillmentAlert, FulfillmentAlertListInput (+45 more)

### Community 1 - "packages-data-layer-src 1"
Cohesion: 0.07
Nodes (52): useAnonymizationJobs(), useAuditLog(), useComplianceReports(), useCreateAnonymizationJob(), useCreateConsent(), useGenerateReport(), usePatientConsents(), useUpdateConsent() (+44 more)

### Community 2 - "packages-data-layer-src 2"
Cohesion: 0.05
Nodes (44): PatientDiagnosis, IsoTimestampSchema, OptionalSearchSchema, OptionalTextSchema, OptionalUuidSchema, parseScheduleEvent, parseScheduleWindowInput, ScheduleEvent (+36 more)

### Community 3 - "packages-data-layer-src 3"
Cohesion: 0.06
Nodes (41): useAlertsListQuery(), alertsListQueryOptions(), AlertSeverity, AlertSeveritySchema, AlertsListInput, AlertsListInputSchema, AlertsListResponse, AlertsListResponseSchema (+33 more)

### Community 4 - "packages-data-layer-src 4"
Cohesion: 0.06
Nodes (39): ApproveLabResultsInput, ApproveLabResultsInputSchema, CreateLabOrderInput, CreateLabOrderInputSchema, EnterLabResultInput, EnterLabResultInputSchema, LabOrderResultsInput, LabOrderResultsInputSchema (+31 more)

### Community 5 - "packages-data-layer-src 5"
Cohesion: 0.07
Nodes (42): AppointmentReminder, AppointmentReminderSchema, CreateReminderInput, CreateReminderInputSchema, EducationCategory, EducationCategorySchema, EducationLanguage, EducationLanguageSchema (+34 more)

### Community 6 - "packages-data-layer-src 6"
Cohesion: 0.06
Nodes (30): bedOccupancyForecastQueryOptions(), revenueLeakageQueryOptions(), voiceEscalationMetricsQueryOptions(), BedOccupancyForecast, BedOccupancyForecastSchema, DailyBedOccupancy, DailyBedOccupancySchema, DashboardStatsSchema (+22 more)

### Community 7 - "packages-data-layer-src 7"
Cohesion: 0.08
Nodes (37): useClaimDetail(), useClaimsList(), useCreateClaimMutation(), useUpdateClaimMutation(), useUpdateClaimStatusMutation(), useUploadClaimDocumentMutation(), claimDetailQueryOptions(), claimKeys (+29 more)

### Community 8 - "packages-data-layer-src 8"
Cohesion: 0.07
Nodes (31): useComplianceListQuery(), useComplianceSummaryQuery(), complianceListQueryOptions(), complianceSummaryQueryOptions(), AbdmConsentManagerStatusSchema, AbdmStatus, AbdmStatusSchema, ComplianceItem (+23 more)

### Community 9 - "packages-data-layer-src 9"
Cohesion: 0.07
Nodes (29): CreatePatientInputSchema, UpdatePatientInputSchema, OptionalLabelSchema, parseTenantSession, TenantProfile, TenantProfileSchema, TenantRecord, TenantRecordSchema (+21 more)

### Community 10 - "packages-data-layer-src 10"
Cohesion: 0.06
Nodes (30): CreatePatientInput, OptionalNullableTextSchema, OptionalNumberSchema, OptionalSearchSchema, OptionalTextSchema, parsePatient, PatientAbdmStatus, PatientAbdmStatusSchema (+22 more)

### Community 11 - "packages-data-layer-src 11"
Cohesion: 0.08
Nodes (26): useBillingListQuery(), useBillingSummaryQuery(), billingListQueryOptions(), billingSummaryQueryOptions(), BillingInvoice, BillingInvoiceSchema, BillingInvoiceStatus, BillingInvoiceStatusSchema (+18 more)

### Community 12 - "packages-data-layer-src 12"
Cohesion: 0.08
Nodes (22): Appointment, AppointmentSchema, CreateAppointmentInput, CreateAppointmentInputSchema, OptionalNullableTextSchema, UuidSchema, CreatePatientDocumentInput, CreatePatientDocumentInputSchema (+14 more)

### Community 13 - "packages-data-layer-src 13"
Cohesion: 0.10
Nodes (27): CreateReferralInput, CreateReferralInputSchema, NetworkHospital, NetworkHospitalListResponse, NetworkHospitalListResponseSchema, NetworkHospitalSchema, Referral, ReferralDetail (+19 more)

### Community 14 - "packages-data-layer-src 14"
Cohesion: 0.10
Nodes (19): CreatePatientClinicalNoteInput, CreatePatientDiagnosisInput, CreatePatientMedicationInput, CreatePatientVitalInput, PatientDetail, PatientListInput, PatientMedicationsListResult, PatientRecordDetail (+11 more)

### Community 15 - "packages-data-layer-src 15"
Cohesion: 0.09
Nodes (22): default, dependencies, @tanstack/react-query, valibot, devDependencies, typescript, engines, node (+14 more)

### Community 16 - "packages-data-layer-src 16"
Cohesion: 0.10
Nodes (18): FacilitiesAlertListFieldsSchema, FacilitiesAlertListInputSchema, FacilitiesAlertSchema, FacilitiesAlertSeverity, FacilitiesAlertSeveritySchema, FacilitiesHistoryListFieldsSchema, FacilitiesHistoryListInputSchema, FacilitiesJobListFieldsSchema (+10 more)

### Community 17 - "packages-data-layer-src 17"
Cohesion: 0.11
Nodes (17): CreateStaffInput, CreateStaffInputSchema, OptionalSearchSchema, OptionalTextSchema, parseStaffListInput, parseStaffMember, StaffListInputSchema, StaffMemberSchema (+9 more)

### Community 18 - "packages-data-layer-src 18"
Cohesion: 0.11
Nodes (19): createMobileRuntime(), MobileRuntimeDeps, makeAuth(), makeBaseDeps(), makeGetTenantId(), mockAddClinicalNote, mockGetBillingSummary, mockGetComplianceSummary (+11 more)

### Community 19 - "packages-data-layer-src 19"
Cohesion: 0.18
Nodes (12): OptionalNullableTextSchema, parseWardsListResponse, parseWardSummary, WardBedSchema, WardsListInput, WardsListInputSchema, WardsListResponse, WardsListResponseSchema (+4 more)

### Community 20 - "packages-data-layer-src 20"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, outDir, rootDir (+7 more)

### Community 21 - "packages-data-layer-src 21"
Cohesion: 0.26
Nodes (12): FacilitiesAlertListInput, FacilitiesHistoryListInput, FacilitiesJobListInput, useFacilitiesAlertsSuspenseQuery(), useFacilitiesHistorySuspenseQuery(), useFacilitiesJobsSuspenseQuery(), facilitiesAlertsQueryOptions(), facilitiesHistoryQueryOptions() (+4 more)

### Community 22 - "packages-data-layer-src 22"
Cohesion: 0.24
Nodes (9): WardBed, useAdmitPatientMutation(), useDischargePatientMutation(), useUpdateBedStatusMutation(), admitPatientMutationOptions(), dischargePatientMutationOptions(), updateBedStatusMutationOptions(), inpatientKeys (+1 more)

### Community 23 - "packages-data-layer-src 23"
Cohesion: 0.17
Nodes (9): DashboardLayoutItem, DashboardLayoutItemSchema, DashboardLayouts, DashboardLayoutsSchema, DashboardLayoutValue, DashboardLayoutValueSchema, UpdateDashboardLayoutInput, AlarmThresholdContract (+1 more)

### Community 24 - "packages-data-layer-src 24"
Cohesion: 0.24
Nodes (10): AdmitPatientInput, AdmitPatientInputSchema, AdmitPatientResult, AdmitPatientResultSchema, DischargePatientInput, DischargePatientInputSchema, DischargePatientResult, DischargePatientResultSchema (+2 more)

### Community 25 - "packages-data-layer-src 25"
Cohesion: 0.22
Nodes (9): AiQueryRequest, AiQueryRequestSchema, AiQueryResponse, AiQueryResponseSchema, AiStreamChunk, AiStreamChunkSchema, AiToolCall, AiToolCallSchema (+1 more)

### Community 26 - "packages-data-layer-src 26"
Cohesion: 0.33
Nodes (4): DashboardStats, statisticsKeys, useStatisticsOverviewQuery(), statisticsOverviewQueryOptions()

### Community 27 - "packages-data-layer-src 27"
Cohesion: 0.39
Nodes (6): StaffListInput, StaffMember, staffKeys, StaffListResult, useStaffListQuery(), staffListQueryOptions()

### Community 28 - "packages-data-layer-src 28"
Cohesion: 0.29
Nodes (6): CreatePatientClinicalNoteInputSchema, CreatePatientDiagnosisInputSchema, CreatePatientMedicationInputSchema, CreatePatientVitalInputSchema, PatientMedicationsListResultSchema, UpdatePatientDiagnosisInputSchema

### Community 29 - "packages-data-layer-src 29"
Cohesion: 0.40
Nodes (6): FacilitiesAlert, FacilitiesJob, TablePageInfo, FacilitiesAlertListResult, FacilitiesHistoryListResult, FacilitiesJobListResult

## Knowledge Gaps
- **375 isolated node(s):** `name`, `version`, `private`, `node`, `pnpm` (+370 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `DataLayerRuntime` connect `packages-data-layer-src 1` to `packages-data-layer-src 0`, `packages-data-layer-src 2`, `packages-data-layer-src 3`, `packages-data-layer-src 4`, `packages-data-layer-src 5`, `packages-data-layer-src 6`, `packages-data-layer-src 7`, `packages-data-layer-src 8`, `packages-data-layer-src 9`, `packages-data-layer-src 10`, `packages-data-layer-src 11`, `packages-data-layer-src 12`, `packages-data-layer-src 13`, `packages-data-layer-src 14`, `packages-data-layer-src 19`, `packages-data-layer-src 21`, `packages-data-layer-src 22`, `packages-data-layer-src 23`, `packages-data-layer-src 24`, `packages-data-layer-src 26`, `packages-data-layer-src 27`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Why does `TableSortDirectionSchema` connect `packages-data-layer-src 17` to `packages-data-layer-src 0`, `packages-data-layer-src 2`, `packages-data-layer-src 3`, `packages-data-layer-src 10`, `packages-data-layer-src 16`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Why does `TablePaginationInputSchema` connect `packages-data-layer-src 17` to `packages-data-layer-src 16`, `packages-data-layer-src 0`, `packages-data-layer-src 10`, `packages-data-layer-src 2`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _375 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `packages-data-layer-src 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05454545454545454 - nodes in this community are weakly interconnected._
- **Should `packages-data-layer-src 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `packages-data-layer-src 2` be split into smaller, more focused modules?**
  _Cohesion score 0.05454545454545454 - nodes in this community are weakly interconnected._