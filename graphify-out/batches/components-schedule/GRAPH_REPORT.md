# Graph Report - apps/web-vite/app/components/schedule/**/*  (2026-06-02)

## Corpus Check
- 11 files · ~8,351 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 83 nodes · 171 edges · 8 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-schedule 0|components-schedule 0]]
- [[_COMMUNITY_components-schedule 1|components-schedule 1]]
- [[_COMMUNITY_components-schedule 2|components-schedule 2]]
- [[_COMMUNITY_components-schedule 3|components-schedule 3]]
- [[_COMMUNITY_components-schedule 4|components-schedule 4]]
- [[_COMMUNITY_components-schedule 5|components-schedule 5]]
- [[_COMMUNITY_components-schedule 6|components-schedule 6]]
- [[_COMMUNITY_components-schedule 7|components-schedule 7]]

## God Nodes (most connected - your core abstractions)
1. `startOfWeek()` - 8 edges
2. `getWindow()` - 8 edges
3. `getWindowInput()` - 7 edges
4. `endOfWeek()` - 7 edges
5. `startOfMonth()` - 7 edges
6. `STATUS_META` - 6 edges
7. `startOfDay()` - 6 edges
8. `endOfDay()` - 6 edges
9. `endOfMonth()` - 6 edges
10. `formatTime()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `ScheduleHeaderProps` --references--> `ScheduleViewMode`  [EXTRACTED]
  ScheduleHeader.tsx → schedule-utils.ts
- `SchedulePageContentProps` --references--> `ScheduleViewMode`  [EXTRACTED]
  SchedulePageContent.tsx → schedule-utils.ts
- `CurrentTimeIndicator()` --calls--> `getCurrentTimeOffset()`  [EXTRACTED]
  CurrentTimeIndicator.tsx → schedule-utils.ts
- `DayTimelineView()` --calls--> `formatHourLabel()`  [EXTRACTED]
  DayTimelineView.tsx → schedule-utils.ts
- `ScheduleHeader()` --calls--> `formatRangeForView()`  [EXTRACTED]
  ScheduleHeader.tsx → schedule-utils.ts

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "components-schedule 0"
Cohesion: 0.17
Nodes (12): formatRangeForView(), ScheduleViewMode, STATUS_META, ScheduleHeader(), ScheduleHeaderProps, SchedulePageContent(), SchedulePageContentProps, ScheduleSurface (+4 more)

### Community 1 - "components-schedule 1"
Cohesion: 0.21
Nodes (13): CurrentTimeIndicator(), CurrentTimeIndicatorProps, DayTimelineView(), DayTimelineViewProps, HOURS, eventsForDay(), formatHourLabel(), getCurrentTimeOffset() (+5 more)

### Community 2 - "components-schedule 2"
Cohesion: 0.33
Nodes (12): addDays(), endOfDay(), endOfMonth(), endOfWeek(), getMonthGridDays(), getWindow(), PositionedEvent, startOfDay() (+4 more)

### Community 3 - "components-schedule 3"
Cohesion: 0.13
Nodes (7): CalendarView, DEPARTMENTS, ROLE_META, Shift, STAFF, StaffMember, StaffRole

### Community 4 - "components-schedule 4"
Cohesion: 0.33
Nodes (6): AppointmentDetailSheet(), AppointmentDetailSheetProps, initials(), STATUS_ICONS, formatTime(), STATUS_ORDER

### Community 5 - "components-schedule 5"
Cohesion: 0.33
Nodes (5): MonthTimelineView(), MonthTimelineViewProps, WEEK_LABELS, isSameDay(), isSameMonth()

### Community 6 - "components-schedule 6"
Cohesion: 0.50
Nodes (4): formatDuration(), formatTime(), ShiftCalendar(), startOfWeek()

### Community 7 - "components-schedule 7"
Cohesion: 0.67
Nodes (3): addDays(), MonthView(), startOfMonth()

## Knowledge Gaps
- **22 isolated node(s):** `AppointmentDetailSheetProps`, `STATUS_ICONS`, `CurrentTimeIndicatorProps`, `DayTimelineViewProps`, `HOURS` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScheduleViewMode` connect `components-schedule 0` to `components-schedule 2`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Why does `formatTime()` connect `components-schedule 4` to `components-schedule 1`, `components-schedule 2`, `components-schedule 5`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Why does `STATUS_META` connect `components-schedule 0` to `components-schedule 1`, `components-schedule 2`, `components-schedule 4`, `components-schedule 5`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **What connects `AppointmentDetailSheetProps`, `STATUS_ICONS`, `CurrentTimeIndicatorProps` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `components-schedule 3` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._