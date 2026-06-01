# Graph Report - apps/web-vite/app/routes/_authenticated._admin*  (2026-06-02)

## Corpus Check
- 42 files · ~11,439 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 162 nodes · 124 edges · 42 communities (9 shown, 33 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_routes-authenticated-admin 0|routes-authenticated-admin 0]]
- [[_COMMUNITY_routes-authenticated-admin 1|routes-authenticated-admin 1]]
- [[_COMMUNITY_routes-authenticated-admin 2|routes-authenticated-admin 2]]
- [[_COMMUNITY_routes-authenticated-admin 3|routes-authenticated-admin 3]]
- [[_COMMUNITY_routes-authenticated-admin 4|routes-authenticated-admin 4]]
- [[_COMMUNITY_routes-authenticated-admin 5|routes-authenticated-admin 5]]
- [[_COMMUNITY_routes-authenticated-admin 6|routes-authenticated-admin 6]]
- [[_COMMUNITY_routes-authenticated-admin 7|routes-authenticated-admin 7]]
- [[_COMMUNITY_routes-authenticated-admin 8|routes-authenticated-admin 8]]
- [[_COMMUNITY_routes-authenticated-admin 9|routes-authenticated-admin 9]]
- [[_COMMUNITY_routes-authenticated-admin 10|routes-authenticated-admin 10]]
- [[_COMMUNITY_routes-authenticated-admin 11|routes-authenticated-admin 11]]
- [[_COMMUNITY_routes-authenticated-admin 12|routes-authenticated-admin 12]]
- [[_COMMUNITY_routes-authenticated-admin 13|routes-authenticated-admin 13]]
- [[_COMMUNITY_routes-authenticated-admin 14|routes-authenticated-admin 14]]
- [[_COMMUNITY_routes-authenticated-admin 15|routes-authenticated-admin 15]]
- [[_COMMUNITY_routes-authenticated-admin 16|routes-authenticated-admin 16]]
- [[_COMMUNITY_routes-authenticated-admin 17|routes-authenticated-admin 17]]
- [[_COMMUNITY_routes-authenticated-admin 18|routes-authenticated-admin 18]]
- [[_COMMUNITY_routes-authenticated-admin 19|routes-authenticated-admin 19]]
- [[_COMMUNITY_routes-authenticated-admin 20|routes-authenticated-admin 20]]
- [[_COMMUNITY_routes-authenticated-admin 21|routes-authenticated-admin 21]]
- [[_COMMUNITY_routes-authenticated-admin 22|routes-authenticated-admin 22]]
- [[_COMMUNITY_routes-authenticated-admin 23|routes-authenticated-admin 23]]
- [[_COMMUNITY_routes-authenticated-admin 24|routes-authenticated-admin 24]]
- [[_COMMUNITY_routes-authenticated-admin 25|routes-authenticated-admin 25]]
- [[_COMMUNITY_routes-authenticated-admin 26|routes-authenticated-admin 26]]
- [[_COMMUNITY_routes-authenticated-admin 27|routes-authenticated-admin 27]]
- [[_COMMUNITY_routes-authenticated-admin 28|routes-authenticated-admin 28]]
- [[_COMMUNITY_routes-authenticated-admin 29|routes-authenticated-admin 29]]
- [[_COMMUNITY_routes-authenticated-admin 30|routes-authenticated-admin 30]]
- [[_COMMUNITY_routes-authenticated-admin 31|routes-authenticated-admin 31]]
- [[_COMMUNITY_routes-authenticated-admin 32|routes-authenticated-admin 32]]
- [[_COMMUNITY_routes-authenticated-admin 33|routes-authenticated-admin 33]]
- [[_COMMUNITY_routes-authenticated-admin 34|routes-authenticated-admin 34]]
- [[_COMMUNITY_routes-authenticated-admin 35|routes-authenticated-admin 35]]
- [[_COMMUNITY_routes-authenticated-admin 36|routes-authenticated-admin 36]]
- [[_COMMUNITY_routes-authenticated-admin 37|routes-authenticated-admin 37]]
- [[_COMMUNITY_routes-authenticated-admin 38|routes-authenticated-admin 38]]
- [[_COMMUNITY_routes-authenticated-admin 39|routes-authenticated-admin 39]]
- [[_COMMUNITY_routes-authenticated-admin 40|routes-authenticated-admin 40]]
- [[_COMMUNITY_routes-authenticated-admin 41|routes-authenticated-admin 41]]

## God Nodes (most connected - your core abstractions)
1. `useRadioGroup()` - 4 edges
2. `AccentRadioGroup()` - 2 edges
3. `FontRadioGroup()` - 2 edges
4. `ThemeRadioGroup()` - 2 edges
5. `useAdminSetting()` - 2 edges
6. `GeneralSettings()` - 2 edges
7. `Route` - 1 edges
8. `Route` - 1 edges
9. `Route` - 1 edges
10. `Route` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (42 total, 33 thin omitted)

### Community 0 - "routes-authenticated-admin 0"
Cohesion: 0.14
Nodes (10): ACCENT_COLORS, AccentRadioGroup(), FONT_STYLES, FontRadioGroup(), GeneralSettings(), Route, SETTINGS_NAV, ThemeRadioGroup() (+2 more)

### Community 1 - "routes-authenticated-admin 1"
Cohesion: 0.25
Nodes (3): PatientsSearchParams, Route, STATUSES

### Community 2 - "routes-authenticated-admin 2"
Cohesion: 0.29
Nodes (6): PatientsSearchParams, Route, VALID_STATUSES, VALID_VIEWS, ValidStatus, ValidView

### Community 3 - "routes-authenticated-admin 3"
Cohesion: 0.29
Nodes (6): Route, StaffSearchParams, VALID_PERSONAS, VALID_VIEWS, ValidPersona, ValidView

### Community 4 - "routes-authenticated-admin 4"
Cohesion: 0.29
Nodes (3): InsightCardDef, insightCardDefs, Route

### Community 5 - "routes-authenticated-admin 5"
Cohesion: 0.33
Nodes (4): ACTION_COLORS, AuditEntry, MOCK_ENTRIES, Route

### Community 6 - "routes-authenticated-admin 6"
Cohesion: 0.33
Nodes (3): Route, SortDir, SortKey

### Community 7 - "routes-authenticated-admin 7"
Cohesion: 0.33
Nodes (3): Route, StaffMemberWithUI, StaffSearchParams

### Community 10 - "routes-authenticated-admin 10"
Cohesion: 0.40
Nodes (3): dashboardStatsQueryOptions, Route, webRuntime

## Knowledge Gaps
- **74 isolated node(s):** `Route`, `Route`, `Route`, `Route`, `Route` (+69 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `Route`, `Route`, `Route` to the rest of the system?**
  _74 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `routes-authenticated-admin 0` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._