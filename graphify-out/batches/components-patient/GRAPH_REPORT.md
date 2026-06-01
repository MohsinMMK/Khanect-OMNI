# Graph Report - apps/web-vite/app/components/patient/**/*  (2026-06-02)

## Corpus Check
- 62 files · ~29,475 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 293 nodes · 425 edges · 31 communities (26 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-patient 0|components-patient 0]]
- [[_COMMUNITY_components-patient 1|components-patient 1]]
- [[_COMMUNITY_components-patient 2|components-patient 2]]
- [[_COMMUNITY_components-patient 3|components-patient 3]]
- [[_COMMUNITY_components-patient 4|components-patient 4]]
- [[_COMMUNITY_components-patient 5|components-patient 5]]
- [[_COMMUNITY_components-patient 6|components-patient 6]]
- [[_COMMUNITY_components-patient 7|components-patient 7]]
- [[_COMMUNITY_components-patient 8|components-patient 8]]
- [[_COMMUNITY_components-patient 9|components-patient 9]]
- [[_COMMUNITY_components-patient 10|components-patient 10]]
- [[_COMMUNITY_components-patient 11|components-patient 11]]
- [[_COMMUNITY_components-patient 12|components-patient 12]]
- [[_COMMUNITY_components-patient 13|components-patient 13]]
- [[_COMMUNITY_components-patient 14|components-patient 14]]
- [[_COMMUNITY_components-patient 15|components-patient 15]]
- [[_COMMUNITY_components-patient 16|components-patient 16]]
- [[_COMMUNITY_components-patient 17|components-patient 17]]
- [[_COMMUNITY_components-patient 18|components-patient 18]]
- [[_COMMUNITY_components-patient 19|components-patient 19]]
- [[_COMMUNITY_components-patient 20|components-patient 20]]
- [[_COMMUNITY_components-patient 21|components-patient 21]]
- [[_COMMUNITY_components-patient 22|components-patient 22]]
- [[_COMMUNITY_components-patient 23|components-patient 23]]
- [[_COMMUNITY_components-patient 24|components-patient 24]]
- [[_COMMUNITY_components-patient 25|components-patient 25]]
- [[_COMMUNITY_components-patient 26|components-patient 26]]
- [[_COMMUNITY_components-patient 27|components-patient 27]]
- [[_COMMUNITY_components-patient 28|components-patient 28]]
- [[_COMMUNITY_components-patient 29|components-patient 29]]
- [[_COMMUNITY_components-patient 30|components-patient 30]]

## God Nodes (most connected - your core abstractions)
1. `PatientWithUI` - 20 edges
2. `PatientRecordPageContent()` - 9 edges
3. `WorkspaceTab` - 7 edges
4. `PatientFilterSheet()` - 6 edges
5. `PatientEditSheet()` - 5 edges
6. `PatientStatus` - 5 edges
7. `PatientIdentityRail()` - 5 edges
8. `BulkPatientStatus` - 4 edges
9. `PatientViewSheet()` - 4 edges
10. `HealthTimeline()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `PatientCardProps` --references--> `PatientWithUI`  [EXTRACTED]
  PatientCard.tsx → types.ts
- `PatientDetailHeaderProps` --references--> `PatientWithUI`  [EXTRACTED]
  PatientDetailHeader.tsx → types.ts
- `PatientGridProps` --references--> `PatientWithUI`  [EXTRACTED]
  PatientGrid.tsx → types.ts
- `AppointmentHistoryTabProps` --references--> `PatientWithUI`  [EXTRACTED]
  tabs/AppointmentHistoryTab.tsx → types.ts
- `MedicalRecordTabProps` --references--> `PatientWithUI`  [EXTRACTED]
  tabs/MedicalRecordTab.tsx → types.ts

## Import Cycles
- None detected.

## Communities (31 total, 5 thin omitted)

### Community 0 - "components-patient 0"
Cohesion: 0.08
Nodes (34): BulkActionBar(), BulkActionBarProps, BulkPatientStatus, DentalChart(), BLOOD_GROUP_COLORS, PatientCard(), PatientCardProps, STATUS_CONFIG (+26 more)

### Community 1 - "components-patient 1"
Cohesion: 0.12
Nodes (17): BLOOD_GROUPS, EMPTY_PATIENT, formatDisplayDate(), GENDER_OPTIONS, isEmailValid(), isFullNameValid(), isPhoneValid(), parseDateValue() (+9 more)

### Community 2 - "components-patient 2"
Cohesion: 0.17
Nodes (11): chartConfig, formatDate(), formatDateTime(), initials(), latestVital(), patientName(), PatientRecordPageContent(), PatientRecordPageContentProps (+3 more)

### Community 3 - "components-patient 3"
Cohesion: 0.17
Nodes (10): formatDate(), SummaryTab(), SummaryTabProps, PatientCommandPalette(), PatientCommandPaletteProps, medications, record, WorkspaceTab (+2 more)

### Community 4 - "components-patient 4"
Cohesion: 0.21
Nodes (10): BLOOD_GROUPS, BUILT_IN_PRESETS, countActiveFilters(), daysAgo(), DEPARTMENTS, formatDateISO(), formatDisplayDate(), parseDate() (+2 more)

### Community 5 - "components-patient 5"
Cohesion: 0.18
Nodes (11): EventType, formatDateTime(), HealthTimeline(), HealthTimelineProps, MOCK_EVENTS, relativeDateLabel(), TimelineEvent, TYPE_META (+3 more)

### Community 6 - "components-patient 6"
Cohesion: 0.21
Nodes (9): AdmissionTab(), AdmissionTabProps, PatientWorkspace(), PatientWorkspaceProps, medications, mockRuntime, record, VideoCallDialog (+1 more)

### Community 7 - "components-patient 7"
Cohesion: 0.24
Nodes (5): formatDate(), LabResultsTab(), LabResultsTabProps, OrderCard(), mockOrders

### Community 8 - "components-patient 8"
Cohesion: 0.25
Nodes (5): ALLOWED_TYPES, Props, MockFileReader, mockMutate, UploadDocumentDialog()

### Community 9 - "components-patient 9"
Cohesion: 0.25
Nodes (6): CONDITION_COLORS, DentalChartProps, LOWER_TEETH, TEETH_POSITIONS, Tooth, UPPER_TEETH

### Community 10 - "components-patient 10"
Cohesion: 0.32
Nodes (7): BLOOD_GROUP_COLORS, calculateAge(), formatDate(), GENDER_LABELS, PatientViewSheet(), PatientViewSheetProps, PatientWithDetail

### Community 11 - "components-patient 11"
Cohesion: 0.29
Nodes (3): BillingTab(), BillingTabProps, formatCurrency()

### Community 12 - "components-patient 12"
Cohesion: 0.33
Nodes (5): EditPatientDialog(), Props, { mockMutate, mockIsPending }, mockRuntime, PATIENT

### Community 13 - "components-patient 13"
Cohesion: 0.33
Nodes (5): mockEndCall, mockLiveKitState, mockStartVideoCall, VideoCallDialog(), VideoCallDialogProps

### Community 14 - "components-patient 14"
Cohesion: 0.40
Nodes (4): AddDiagnosisDialog(), Props, { mockMutate, mockIsPending }, mockRuntime

### Community 15 - "components-patient 15"
Cohesion: 0.40
Nodes (4): NewAppointmentDialog(), Props, { mockMutate, mockIsPending }, mockRuntime

### Community 16 - "components-patient 16"
Cohesion: 0.40
Nodes (4): NewClinicalNoteDialog(), Props, { mockMutate, mockIsPending }, mockRuntime

### Community 17 - "components-patient 17"
Cohesion: 0.40
Nodes (3): NewLabOrderDialog(), NewLabOrderDialogProps, mockPanels

### Community 18 - "components-patient 18"
Cohesion: 0.40
Nodes (4): RecordVitalsDialog(), RecordVitalsDialogProps, mockMutate, mockRuntime

### Community 19 - "components-patient 19"
Cohesion: 0.33
Nodes (4): FILTERS, NoteFilter, NotesTab(), NotesTabProps

### Community 20 - "components-patient 20"
Cohesion: 0.53
Nodes (5): calcAge(), formatDob(), initials(), PatientIdentityRail(), PatientIdentityRailProps

### Community 21 - "components-patient 21"
Cohesion: 0.40
Nodes (3): PatientTimelineFeed(), Props, TimelineEvent

### Community 22 - "components-patient 22"
Cohesion: 0.40
Nodes (4): PrescribeMedicationDialog(), Props, { mockMutate, mockIsPending }, mockRuntime

### Community 24 - "components-patient 24"
Cohesion: 0.40
Nodes (3): ClinicalNote, ClinicalNotesTab(), INITIAL_NOTES

### Community 27 - "components-patient 27"
Cohesion: 0.40
Nodes (4): ActionItem, actions, PatientQuickActions(), PatientQuickActionsProps

### Community 28 - "components-patient 28"
Cohesion: 0.50
Nodes (3): KeyboardShortcutHelpDialog(), Props, SHORTCUTS

## Knowledge Gaps
- **104 isolated node(s):** `BulkActionBarProps`, `STATUS_CONFIG`, `BLOOD_GROUP_COLORS`, `mockPatients`, `PatientWithDetail` (+99 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PatientRecordPageContent()` connect `components-patient 2` to `components-patient 0`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Why does `EditPatientDialog()` connect `components-patient 12` to `components-patient 6`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **What connects `BulkActionBarProps`, `STATUS_CONFIG`, `BLOOD_GROUP_COLORS` to the rest of the system?**
  _104 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `components-patient 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07918552036199095 - nodes in this community are weakly interconnected._
- **Should `components-patient 1` be split into smaller, more focused modules?**
  _Cohesion score 0.11688311688311688 - nodes in this community are weakly interconnected._