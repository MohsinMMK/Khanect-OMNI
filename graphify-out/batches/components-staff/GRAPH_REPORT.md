# Graph Report - apps/web-vite/app/components/staff/**/*  (2026-06-02)

## Corpus Check
- 20 files · ~7,757 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 78 nodes · 107 edges · 10 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-staff 0|components-staff 0]]
- [[_COMMUNITY_components-staff 1|components-staff 1]]
- [[_COMMUNITY_components-staff 2|components-staff 2]]
- [[_COMMUNITY_components-staff 3|components-staff 3]]
- [[_COMMUNITY_components-staff 4|components-staff 4]]
- [[_COMMUNITY_components-staff 5|components-staff 5]]
- [[_COMMUNITY_components-staff 6|components-staff 6]]
- [[_COMMUNITY_components-staff 7|components-staff 7]]
- [[_COMMUNITY_components-staff 8|components-staff 8]]
- [[_COMMUNITY_components-staff 9|components-staff 9]]

## God Nodes (most connected - your core abstractions)
1. `StaffStatsCard()` - 6 edges
2. `StaffCard()` - 4 edges
3. `ViewMode` - 4 edges
4. `ViewToggle()` - 4 edges
5. `StaffSearchBar()` - 3 edges
6. `StaffActions()` - 2 edges
7. `StaffDataTable()` - 2 edges
8. `StaffEditSheet()` - 2 edges
9. `StaffFilters` - 2 edges
10. `StaffFilterSheet()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `StaffToolbarProps` --references--> `ViewMode`  [EXTRACTED]
  StaffToolbar.tsx → ViewToggle.tsx

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "components-staff 0"
Cohesion: 0.17
Nodes (11): StaffActions(), StaffActionsProps, StaffPersona, StaffPersonaTabs(), StaffPersonaTabsProps, TABS, StaffSearchBar(), StaffSearchBarProps (+3 more)

### Community 1 - "components-staff 1"
Cohesion: 0.28
Nodes (5): ROLE_CONFIG, StaffCard(), StaffCardProps, StaffGrid, StaffGridProps

### Community 2 - "components-staff 2"
Cohesion: 0.39
Nodes (5): calculateStats(), getFilteredStaff(), getStatsTitle(), StaffStatsCard(), StaffStatsCardProps

### Community 3 - "components-staff 3"
Cohesion: 0.39
Nodes (5): StaffToolbar(), StaffToolbarProps, ViewMode, ViewToggle(), ViewToggleProps

### Community 4 - "components-staff 4"
Cohesion: 0.29
Nodes (5): COUNTRY_FLAGS, ROLE_CONFIG, StaffDetailSheetProps, StaffMemberWithUI, STATUS_CONFIG

### Community 5 - "components-staff 5"
Cohesion: 0.29
Nodes (6): COUNTRY_FLAGS, ROLE_CONFIG, StaffMemberWithUI, StaffViewSheet(), StaffViewSheetProps, STATUS_CONFIG

### Community 6 - "components-staff 6"
Cohesion: 0.33
Nodes (5): COUNTRY_FLAGS, StaffDataTable(), StaffDataTableProps, StaffMemberWithUI, STATUS_CONFIG

### Community 7 - "components-staff 7"
Cohesion: 0.33
Nodes (5): EMPTY_STAFF, ROLE_CONFIG, StaffEditSheet(), StaffEditSheetProps, StaffMemberWithUI

### Community 8 - "components-staff 8"
Cohesion: 0.33
Nodes (3): StaffFilters, StaffFilterSheet(), StaffFilterSheetProps

### Community 9 - "components-staff 9"
Cohesion: 0.50
Nodes (3): ROLE_TABS, StaffTabs(), StaffTabsProps

## Knowledge Gaps
- **31 isolated node(s):** `StaffActionsProps`, `StaffCardProps`, `ROLE_CONFIG`, `StaffMemberWithUI`, `StaffDataTableProps` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `StaffStatsCard()` connect `components-staff 2` to `components-staff 0`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Why does `StaffCard()` connect `components-staff 1` to `components-staff 0`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `StaffActionsProps`, `StaffCardProps`, `ROLE_CONFIG` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._