# Graph Report - apps/web-vite/app/components/tasks/**/*  (2026-06-02)

## Corpus Check
- 2 files · ~1,104 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 16 nodes · 21 edges · 3 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-tasks 0|components-tasks 0]]
- [[_COMMUNITY_components-tasks 1|components-tasks 1]]
- [[_COMMUNITY_components-tasks 2|components-tasks 2]]

## God Nodes (most connected - your core abstractions)
1. `TaskItem` - 4 edges
2. `TaskCard()` - 3 edges
3. `BoardTask` - 2 edges
4. `Priority` - 2 edges
5. `TaskCardProps` - 2 edges
6. `formatDueDate()` - 2 edges
7. `ColumnId` - 1 edges
8. `ColumnConfig` - 1 edges
9. `COLUMNS` - 1 edges
10. `INITIAL_TASKS` - 1 edges

## Surprising Connections (you probably didn't know these)
- `BoardTask` --inherits--> `TaskItem`  [EXTRACTED]
  TaskBoard.tsx → TaskCard.tsx

## Import Cycles
- None detected.

## Communities (3 total, 0 thin omitted)

### Community 0 - "components-tasks 0"
Cohesion: 0.25
Nodes (6): ADD_TASK_ASSIGNEES, ADD_TASK_TITLES, ColumnConfig, ColumnId, COLUMNS, INITIAL_TASKS

### Community 1 - "components-tasks 1"
Cohesion: 0.50
Nodes (4): formatDueDate(), Priority, PRIORITY_CONFIG, TaskCard()

### Community 2 - "components-tasks 2"
Cohesion: 0.67
Nodes (3): BoardTask, TaskCardProps, TaskItem

## Knowledge Gaps
- **7 isolated node(s):** `ColumnId`, `ColumnConfig`, `COLUMNS`, `INITIAL_TASKS`, `ADD_TASK_TITLES` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TaskItem` connect `components-tasks 2` to `components-tasks 0`, `components-tasks 1`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Why does `TaskCard()` connect `components-tasks 1` to `components-tasks 0`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `ColumnId`, `ColumnConfig`, `COLUMNS` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._