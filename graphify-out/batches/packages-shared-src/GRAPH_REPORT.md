# Graph Report - packages/shared/src  (2026-06-02)

## Corpus Check
- 41 files · ~7,827 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 267 nodes · 392 edges · 17 communities (13 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_packages-shared-src 0|packages-shared-src 0]]
- [[_COMMUNITY_packages-shared-src 1|packages-shared-src 1]]
- [[_COMMUNITY_packages-shared-src 2|packages-shared-src 2]]
- [[_COMMUNITY_packages-shared-src 3|packages-shared-src 3]]
- [[_COMMUNITY_packages-shared-src 4|packages-shared-src 4]]
- [[_COMMUNITY_packages-shared-src 5|packages-shared-src 5]]
- [[_COMMUNITY_packages-shared-src 6|packages-shared-src 6]]
- [[_COMMUNITY_packages-shared-src 7|packages-shared-src 7]]
- [[_COMMUNITY_packages-shared-src 8|packages-shared-src 8]]
- [[_COMMUNITY_packages-shared-src 9|packages-shared-src 9]]
- [[_COMMUNITY_packages-shared-src 10|packages-shared-src 10]]
- [[_COMMUNITY_packages-shared-src 11|packages-shared-src 11]]
- [[_COMMUNITY_packages-shared-src 12|packages-shared-src 12]]
- [[_COMMUNITY_packages-shared-src 15|packages-shared-src 15]]
- [[_COMMUNITY_packages-shared-src 16|packages-shared-src 16]]

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 13 edges
2. `resolveHeadingStyle()` - 10 edges
3. `exports` - 9 edges
4. `resolveBodyStyle()` - 9 edges
5. `Database` - 9 edges
6. `scripts` - 7 edges
7. `MobilePersona` - 7 edges
8. `targets` - 6 edges
9. `SurfaceCard()` - 6 edges
10. `mobileColorTokens` - 6 edges

## Surprising Connections (you probably didn't know these)
- `EmptyState()` --calls--> `resolveBodyStyle()`  [EXTRACTED]
  src/mobile-ui/components/empty-state.tsx → src/mobile-ui/components/shared.ts
- `EmptyState()` --calls--> `resolveHeadingStyle()`  [EXTRACTED]
  src/mobile-ui/components/empty-state.tsx → src/mobile-ui/components/shared.ts
- `ErrorState()` --calls--> `resolveBodyStyle()`  [EXTRACTED]
  src/mobile-ui/components/error-state.tsx → src/mobile-ui/components/shared.ts
- `ErrorState()` --calls--> `resolveHeadingStyle()`  [EXTRACTED]
  src/mobile-ui/components/error-state.tsx → src/mobile-ui/components/shared.ts
- `LoadingState()` --calls--> `resolveBodyStyle()`  [EXTRACTED]
  src/mobile-ui/components/loading-state.tsx → src/mobile-ui/components/shared.ts

## Import Cycles
- None detected.

## Communities (17 total, 4 thin omitted)

### Community 0 - "packages-shared-src 0"
Cohesion: 0.04
Nodes (45): default, dependencies, expo-notifications, @supabase/supabase-js, valibot, zod, devDependencies, react (+37 more)

### Community 1 - "packages-shared-src 1"
Cohesion: 0.11
Nodes (28): EmptyState(), EmptyStateProps, ErrorState(), ErrorStateProps, LoadingState(), LoadingStateProps, ScreenHeader(), ScreenHeaderProps (+20 more)

### Community 2 - "packages-shared-src 2"
Cohesion: 0.10
Nodes (33): createNavigationAnalytics(), GestureEvent, NavigationAnalytics, NavigationErrorEvent, NavigationEvent, NavigationEventType, NavigationTimingEvent, ScreenViewEvent (+25 more)

### Community 3 - "packages-shared-src 3"
Cohesion: 0.12
Nodes (22): Database, TypedSupabaseClient, ApiResponse, Appointment, AppointmentStatus, Bed, Department, PaginatedResponse (+14 more)

### Community 4 - "packages-shared-src 4"
Cohesion: 0.09
Nodes (25): appointmentStatusSchema, CreateAppointmentInput, createAppointmentSchema, CreatePatientInput, createPatientSchema, CreateScheduleAppointmentInput, createScheduleAppointmentSchema, CreateTaskInput (+17 more)

### Community 5 - "packages-shared-src 5"
Cohesion: 0.10
Nodes (22): executor, options, executor, options, executor, options, name, command (+14 more)

### Community 6 - "packages-shared-src 6"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, esModuleInterop, forceConsistentCasingInFileNames, jsx, module, moduleResolution, outDir (+7 more)

### Community 7 - "packages-shared-src 7"
Cohesion: 0.18
Nodes (10): API_ENDPOINTS, APPOINTMENT_STATUSES, BED_STATUSES, DATE_FORMATS, ERROR_CODES, PAGINATION, STORAGE_KEYS, TASK_PRIORITIES (+2 more)

### Community 8 - "packages-shared-src 8"
Cohesion: 0.29
Nodes (7): scripts, build, check, dev, lint, test, typecheck

### Community 9 - "packages-shared-src 9"
Cohesion: 0.40
Nodes (5): peerDependenciesMeta, react-dom, react-native, optional, optional

### Community 10 - "packages-shared-src 10"
Cohesion: 0.50
Nodes (3): StyleProp, TextStyle, ViewStyle

## Knowledge Gaps
- **125 isolated node(s):** `name`, `version`, `private`, `node`, `pnpm` (+120 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `scripts` connect `packages-shared-src 8` to `packages-shared-src 0`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _125 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `packages-shared-src 0` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `packages-shared-src 1` be split into smaller, more focused modules?**
  _Cohesion score 0.1109936575052854 - nodes in this community are weakly interconnected._
- **Should `packages-shared-src 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1048780487804878 - nodes in this community are weakly interconnected._
- **Should `packages-shared-src 3` be split into smaller, more focused modules?**
  _Cohesion score 0.1164021164021164 - nodes in this community are weakly interconnected._
- **Should `packages-shared-src 4` be split into smaller, more focused modules?**
  _Cohesion score 0.09116809116809117 - nodes in this community are weakly interconnected._