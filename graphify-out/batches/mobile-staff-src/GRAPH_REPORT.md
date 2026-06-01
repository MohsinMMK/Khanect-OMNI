# Graph Report - apps/mobile-staff/src  (2026-06-02)

## Corpus Check
- 104 files · ~40,539 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 604 nodes · 1316 edges · 41 communities (38 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_mobile-staff-src 0|mobile-staff-src 0]]
- [[_COMMUNITY_mobile-staff-src 1|mobile-staff-src 1]]
- [[_COMMUNITY_mobile-staff-src 2|mobile-staff-src 2]]
- [[_COMMUNITY_mobile-staff-src 3|mobile-staff-src 3]]
- [[_COMMUNITY_mobile-staff-src 4|mobile-staff-src 4]]
- [[_COMMUNITY_mobile-staff-src 5|mobile-staff-src 5]]
- [[_COMMUNITY_mobile-staff-src 6|mobile-staff-src 6]]
- [[_COMMUNITY_mobile-staff-src 7|mobile-staff-src 7]]
- [[_COMMUNITY_mobile-staff-src 8|mobile-staff-src 8]]
- [[_COMMUNITY_mobile-staff-src 9|mobile-staff-src 9]]
- [[_COMMUNITY_mobile-staff-src 10|mobile-staff-src 10]]
- [[_COMMUNITY_mobile-staff-src 11|mobile-staff-src 11]]
- [[_COMMUNITY_mobile-staff-src 12|mobile-staff-src 12]]
- [[_COMMUNITY_mobile-staff-src 13|mobile-staff-src 13]]
- [[_COMMUNITY_mobile-staff-src 14|mobile-staff-src 14]]
- [[_COMMUNITY_mobile-staff-src 15|mobile-staff-src 15]]
- [[_COMMUNITY_mobile-staff-src 16|mobile-staff-src 16]]
- [[_COMMUNITY_mobile-staff-src 17|mobile-staff-src 17]]
- [[_COMMUNITY_mobile-staff-src 18|mobile-staff-src 18]]
- [[_COMMUNITY_mobile-staff-src 19|mobile-staff-src 19]]
- [[_COMMUNITY_mobile-staff-src 20|mobile-staff-src 20]]
- [[_COMMUNITY_mobile-staff-src 21|mobile-staff-src 21]]
- [[_COMMUNITY_mobile-staff-src 22|mobile-staff-src 22]]
- [[_COMMUNITY_mobile-staff-src 23|mobile-staff-src 23]]
- [[_COMMUNITY_mobile-staff-src 24|mobile-staff-src 24]]
- [[_COMMUNITY_mobile-staff-src 25|mobile-staff-src 25]]
- [[_COMMUNITY_mobile-staff-src 26|mobile-staff-src 26]]
- [[_COMMUNITY_mobile-staff-src 27|mobile-staff-src 27]]
- [[_COMMUNITY_mobile-staff-src 28|mobile-staff-src 28]]
- [[_COMMUNITY_mobile-staff-src 29|mobile-staff-src 29]]
- [[_COMMUNITY_mobile-staff-src 30|mobile-staff-src 30]]
- [[_COMMUNITY_mobile-staff-src 31|mobile-staff-src 31]]
- [[_COMMUNITY_mobile-staff-src 32|mobile-staff-src 32]]
- [[_COMMUNITY_mobile-staff-src 33|mobile-staff-src 33]]
- [[_COMMUNITY_mobile-staff-src 35|mobile-staff-src 35]]
- [[_COMMUNITY_mobile-staff-src 36|mobile-staff-src 36]]

## God Nodes (most connected - your core abstractions)
1. `getStaffDatabase()` - 30 edges
2. `getStoredTokens()` - 24 edges
3. `asString()` - 19 edges
4. `processQueueItem()` - 18 edges
5. `useAuthStore` - 15 edges
6. `colors` - 13 edges
7. `AuthClient` - 13 edges
8. `enqueueSyncItem()` - 12 edges
9. `toTimestamp()` - 12 edges
10. `emitTelemetry()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `ProfileScreen()` --calls--> `useAuthStore`  [EXTRACTED]
  app/(tabs)/profile.tsx → stores/authStore.ts
- `TabLayout()` --calls--> `useAuthStore`  [EXTRACTED]
  app/(tabs)/_layout.tsx → stores/authStore.ts
- `TasksContent()` --calls--> `updateTaskStatus()`  [EXTRACTED]
  app/(tabs)/tasks.tsx → lib/api.ts
- `RootLayout()` --calls--> `useAuthStore`  [EXTRACTED]
  app/_layout.tsx → stores/authStore.ts
- `StaffLoginScreen()` --calls--> `useAuthStore`  [EXTRACTED]
  app/login.tsx → stores/authStore.ts

## Import Cycles
- 4-file cycle: `db/index.ts -> db/repositories/index.ts -> db/repositories/scheduleRepository.ts -> lib/api.ts -> db/index.ts`

## Communities (41 total, 3 thin omitted)

### Community 0 - "mobile-staff-src 0"
Cohesion: 0.08
Nodes (46): AssignmentDriftResult, isSyncableTaskPriority(), isSyncableTaskStatus(), resolveAssignmentDrift(), resolveTaskPriorityConflict(), resolveTaskStatusConflict(), SyncableTaskPriority, SyncableTaskStatus (+38 more)

### Community 1 - "mobile-staff-src 1"
Cohesion: 0.07
Nodes (39): TaskModel, flushQueuedErrors(), getQueuedErrors(), QueuedError, queueOfflineError(), Alert, fetchScheduleEvents(), normalizeScanResult() (+31 more)

### Community 2 - "mobile-staff-src 2"
Cohesion: 0.08
Nodes (35): getProjectId(), registerDevicePushToken(), resolvePlatform(), addDays(), addMonths(), endOfWeek(), formatShiftDate(), formatShiftTime() (+27 more)

### Community 3 - "mobile-staff-src 3"
Cohesion: 0.12
Nodes (27): base64UrlDecode(), decodeJwtRole(), decodeJwtStaffId(), decodeJwtTenantId(), AuthHeaders, buildAuthHeaders(), clearTokens(), GatewayTokens (+19 more)

### Community 4 - "mobile-staff-src 4"
Cohesion: 0.10
Nodes (14): RootLayout(), PUBLIC_PATHS, resolveStaffAuthRedirect(), ErrorBoundary, Props, State, setupGlobalErrorHandler(), SafeAreaErrorFallback() (+6 more)

### Community 5 - "mobile-staff-src 5"
Cohesion: 0.16
Nodes (23): asString(), asUnixSeconds(), extractSessionMetadata(), getAccessToken(), getAllLegacyKeys(), getRefreshToken(), getSessionData(), getStaffId() (+15 more)

### Community 6 - "mobile-staff-src 6"
Cohesion: 0.15
Nodes (16): runtime, useAlertBadgeCount(), useTaskBadgeCount(), useHaptics(), NotificationItem, useNotifications(), cn(), NotificationCenter() (+8 more)

### Community 7 - "mobile-staff-src 7"
Cohesion: 0.16
Nodes (19): AsyncStorageLike, clearStaffReconciliationTelemetryEvents(), getLastStaffReconciliationTelemetryEvents(), getStorage(), isRecord(), normalizeStoredEvent(), readEvents(), recordStaffReconciliationTelemetryEvent() (+11 more)

### Community 8 - "mobile-staff-src 8"
Cohesion: 0.19
Nodes (15): staffDbModels, staffDbSchema, getShiftById(), hydrateShiftsCache(), listShifts(), normalizeStatus(), normalizeType(), parseShift() (+7 more)

### Community 9 - "mobile-staff-src 9"
Cohesion: 0.22
Nodes (17): enqueueSyncItem(), EnqueueSyncItemInput, hydrateCache(), listPendingSyncItems(), markSyncItemCompleted(), markSyncItemFailed(), MarkSyncItemFailedOptions, markSyncItemProcessing() (+9 more)

### Community 10 - "mobile-staff-src 10"
Cohesion: 0.13
Nodes (12): ColumnConfig, COLUMNS, KanbanBoard(), KanbanBoardProps, formatDueTime(), getInitials(), priorityBorderColors, TaskCard() (+4 more)

### Community 11 - "mobile-staff-src 11"
Cohesion: 0.22
Nodes (14): StaffLoginScreen(), authenticateWithBiometric(), BiometricError, enrollBiometricCredential(), getDeviceId(), isBiometricEnrolled(), revokeBiometricCredential(), clearSecureStore() (+6 more)

### Community 12 - "mobile-staff-src 12"
Cohesion: 0.23
Nodes (14): recordPatientVital(), parseMedication(), asNumber(), asString(), RawRecord, getVitalById(), hydrateCache(), insertVitalOptimistic() (+6 more)

### Community 13 - "mobile-staff-src 13"
Cohesion: 0.25
Nodes (3): AuthClient, storeTokens(), storeTenantId()

### Community 14 - "mobile-staff-src 14"
Cohesion: 0.16
Nodes (9): getTenantId(), AppointmentStatus, createMobileStaffRuntime(), TaskPriority, TaskStatus, NOTE_TYPES, NoteForm(), NoteFormProps (+1 more)

### Community 15 - "mobile-staff-src 15"
Cohesion: 0.27
Nodes (12): addClinicalNote(), updateClinicalNote(), getNoteById(), hydrateCache(), insertNoteOptimistic(), listNotes(), noteCache, parseNote() (+4 more)

### Community 16 - "mobile-staff-src 16"
Cohesion: 0.27
Nodes (11): MedicationModel, fetchMedications(), markMedicationAdministered(), getMedicationById(), hydrateCache(), listMedications(), markMedicationAdministeredOptimistic(), medicationCache (+3 more)

### Community 17 - "mobile-staff-src 17"
Cohesion: 0.19
Nodes (9): DiagnosisList(), DiagnosisListProps, fetchDiagnoses(), MedicationList(), MedicationListProps, calculateAge(), PatientChartContent(), PatientChartContentProps (+1 more)

### Community 18 - "mobile-staff-src 18"
Cohesion: 0.23
Nodes (8): API_BASE, authDelete(), AuthError, authGet(), authPatch(), authPost(), authRequest(), QueuedRequest

### Community 19 - "mobile-staff-src 19"
Cohesion: 0.24
Nodes (10): ScheduleEventModel, ScheduleEvent, EVENT_KINDS, hydrateCache(), parseScheduleEvent(), persistReplace(), persistUpsert(), replaceScheduleEvents() (+2 more)

### Community 20 - "mobile-staff-src 20"
Cohesion: 0.25
Nodes (6): ClaimsUploadScreen(), colors, PickedDocument, useDocumentPicker(), UseDocumentPickerResult, OTAssignment

### Community 21 - "mobile-staff-src 21"
Cohesion: 0.22
Nodes (6): AlarmLevel, getAlarmStatus(), runtime, VitalCard(), IcuVitalForm(), IcuVitalFormProps

### Community 22 - "mobile-staff-src 22"
Cohesion: 0.22
Nodes (8): FilterValue, runtime, TasksContentProps, formatDateTime(), priorityBadgeColors, TaskDetailSheet(), TaskDetailSheetProps, TaskStatus

### Community 23 - "mobile-staff-src 23"
Cohesion: 0.33
Nodes (8): diagnosisCache, getDiagnosisById(), hydrateCache(), listDiagnoses(), parseDiagnosis(), persistDiagnoses(), upsertDiagnoses(), upsertDiagnosis()

### Community 24 - "mobile-staff-src 24"
Cohesion: 0.20
Nodes (8): clearGatewayTokensMock, getSessionMock, loadStore(), onAuthStateChangeMock, refreshSessionMock, signInWithPasswordMock, signOutMock, storeGatewayTokensMock

### Community 25 - "mobile-staff-src 25"
Cohesion: 0.39
Nodes (7): getStaffDatabase(), alertCache, hydrateCache(), listAlerts(), parseAlert(), persistReplace(), replaceAlerts()

### Community 26 - "mobile-staff-src 26"
Cohesion: 0.29
Nodes (4): AnimatedPressable, ScanFAB(), styles, runtime

### Community 27 - "mobile-staff-src 27"
Cohesion: 0.29
Nodes (4): ScanHeaderIcon(), styles, runtime, severityColors

### Community 28 - "mobile-staff-src 28"
Cohesion: 0.25
Nodes (7): AlertModel, ClinicalNoteModel, DiagnosisModel, PatientModel, ShiftModel, SyncQueueModel, VitalsModel

### Community 29 - "mobile-staff-src 29"
Cohesion: 0.38
Nodes (4): confirmEndShift(), StaffScreenShell(), StaffScreenShellProps, ProfileScreen()

### Community 30 - "mobile-staff-src 30"
Cohesion: 0.33
Nodes (3): runtime, VitalsForm(), VitalsFormProps

### Community 31 - "mobile-staff-src 31"
Cohesion: 0.33
Nodes (5): mockClearTokens, mockDeleteItemAsync, mockReplace, mockSetItemAsync, mockSignOut

### Community 32 - "mobile-staff-src 32"
Cohesion: 0.80
Nodes (4): cancelTaskReminders(), getScheduledNotificationIds(), getStorageKey(), scheduleTaskReminder()

## Knowledge Gaps
- **126 isolated node(s):** `StaffRole`, `TabConfig`, `TAB_CONFIGS`, `ALL_TABS`, `runtime` (+121 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAuthStore` connect `mobile-staff-src 11` to `mobile-staff-src 1`, `mobile-staff-src 3`, `mobile-staff-src 4`, `mobile-staff-src 6`, `mobile-staff-src 29`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Why does `getDefaultDeps()` connect `mobile-staff-src 0` to `mobile-staff-src 8`, `mobile-staff-src 1`, `mobile-staff-src 2`, `mobile-staff-src 4`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `colors` connect `mobile-staff-src 20` to `mobile-staff-src 3`, `mobile-staff-src 4`, `mobile-staff-src 6`, `mobile-staff-src 11`, `mobile-staff-src 14`, `mobile-staff-src 17`, `mobile-staff-src 21`, `mobile-staff-src 26`, `mobile-staff-src 27`, `mobile-staff-src 30`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **What connects `StaffRole`, `TabConfig`, `TAB_CONFIGS` to the rest of the system?**
  _126 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mobile-staff-src 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07609427609427609 - nodes in this community are weakly interconnected._
- **Should `mobile-staff-src 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07397959183673469 - nodes in this community are weakly interconnected._
- **Should `mobile-staff-src 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07801418439716312 - nodes in this community are weakly interconnected._