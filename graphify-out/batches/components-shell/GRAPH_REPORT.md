# Graph Report - apps/web-vite/app/components/shell/**/*  (2026-06-02)

## Corpus Check
- 26 files · ~7,474 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 107 nodes · 169 edges · 10 communities (5 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-shell 0|components-shell 0]]
- [[_COMMUNITY_components-shell 1|components-shell 1]]
- [[_COMMUNITY_components-shell 2|components-shell 2]]
- [[_COMMUNITY_components-shell 3|components-shell 3]]
- [[_COMMUNITY_components-shell 4|components-shell 4]]
- [[_COMMUNITY_components-shell 5|components-shell 5]]
- [[_COMMUNITY_components-shell 6|components-shell 6]]
- [[_COMMUNITY_components-shell 7|components-shell 7]]
- [[_COMMUNITY_components-shell 8|components-shell 8]]
- [[_COMMUNITY_components-shell 9|components-shell 9]]

## God Nodes (most connected - your core abstractions)
1. `SharedSidebarConfig` - 8 edges
2. `AppSidebar()` - 7 edges
3. `PersonaType` - 7 edges
4. `TopNav()` - 5 edges
5. `getPageLabel()` - 5 edges
6. `useRightSidebarDrawer()` - 4 edges
7. `AdminSidebar()` - 3 edges
8. `AppSidebarProps` - 3 edges
9. `PlatformSidebar()` - 3 edges
10. `RightSidebarDrawer()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `AppBreadcrumbProps` --references--> `PersonaType`  [EXTRACTED]
  AppBreadcrumb.tsx → sidebar-config.ts
- `AppBreadcrumb()` --calls--> `getPageLabel()`  [EXTRACTED]
  AppBreadcrumb.tsx → route-labels.ts
- `AppShellProps` --references--> `PersonaType`  [EXTRACTED]
  AppShell.tsx → sidebar-config.ts
- `AppSidebarProps` --references--> `PersonaType`  [EXTRACTED]
  AppSidebar.tsx → sidebar-config.ts
- `AppSidebarProps` --references--> `SharedSidebarConfig`  [EXTRACTED]
  AppSidebar.tsx → sidebar-config.ts

## Import Cycles
- None detected.

## Communities (10 total, 5 thin omitted)

### Community 0 - "components-shell 0"
Cohesion: 0.12
Nodes (19): AppSidebar(), AppSidebarProps, mergeUnlabeledGroups(), personas, facilitiesSidebarConfig, FacilitiesSidebar(), providerSidebarConfig, ProviderSidebar() (+11 more)

### Community 1 - "components-shell 1"
Cohesion: 0.12
Nodes (12): CalendarDayButtonWrapperProps, CalendarPanel(), DailyTimelineProps, EventCardProps, RightSidebarDrawerContext, RightSidebarDrawerContextValue, RightSidebarDrawerState, RightSidebarPanel (+4 more)

### Community 2 - "components-shell 2"
Cohesion: 0.24
Nodes (11): AppBreadcrumb(), RightSidebarDrawer(), useRightSidebarDrawer(), getPageLabel(), PERSONA_CONFIG, PERSONA_ROOTS, ROLE_ALLOWED, ROUTE_LABELS (+3 more)

### Community 3 - "components-shell 3"
Cohesion: 0.18
Nodes (9): AuthErrorComponent(), AuthErrorComponentProps, generateCorrelationId(), primaryButtonClass, RootErrorComponent(), RootErrorComponentProps, RouteErrorCardProps, mockInvalidate (+1 more)

### Community 4 - "components-shell 4"
Cohesion: 0.25
Nodes (7): AppBreadcrumbProps, AppShell(), AppShellProps, fulfillmentSidebarConfig, FulfillmentSidebar(), RightSidebarDrawerProvider(), PersonaType

## Knowledge Gaps
- **30 isolated node(s):** `personas`, `ContentSkeletonProps`, `mockNavigate`, `sidebarRuntime`, `RightSidebarPanel` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PersonaType` connect `components-shell 4` to `components-shell 0`, `components-shell 2`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `TopNav()` connect `components-shell 2` to `components-shell 4`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Why does `PlatformSidebar()` connect `components-shell 6` to `components-shell 4`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **What connects `personas`, `ContentSkeletonProps`, `mockNavigate` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `components-shell 0` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Should `components-shell 1` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._