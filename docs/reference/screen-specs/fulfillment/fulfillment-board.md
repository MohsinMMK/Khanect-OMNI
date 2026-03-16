# Fulfillment Board Screen Specification

> **Route:** `/fulfillment`  
> **Layout:** `UniversalLayout persona="fulfillment"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-16

---

## Overview

Audit-first Kanban board for pharmacy, lab, and supply operations with drag-and-drop task management, WIP limits, SLA tracking, and bulk operations.

---

## Architecture

```
FulfillmentPage
├── Header
│   ├── Title ("Fulfillment Center")
│   └── Subtitle description
└── KanbanBoard
    ├── Metrics Bar (5 stats)
    │   ├── Total Queue
    │   ├── In Progress
    │   ├── Overdue
    │   ├── SLA Breached
    │   └── Visible Cards
    ├── Filter Bar
    │   ├── Search input
    │   ├── Priority filters (All/Urgent/High/Medium/Low)
    │   ├── Overdue toggle
    │   └── My Queue toggle
    ├── Bulk Action Bar (conditional)
    │   └── Select count + action buttons
    └── Kanban Grid
        ├── Pending Column
        ├── In Progress Column (WIP limit: 4)
        ├── Completed Column
        └── Cancelled Column
```

---

## Layout Specifications

### Page Header

```tsx
<header className="flex items-start justify-between">
  <div>
    <h1 className="text-2xl font-bold tracking-tight">Fulfillment Center</h1>
    <p className="text-muted-foreground">
      Audit-first Kanban for pharmacy, lab, and supply operations.
    </p>
  </div>
</header>
```

---

## KanbanBoard Component

**File:** `src/features/fulfillment/components/KanbanBoard.tsx`

### Grid Constants

```typescript
const LANE_ORDER: FulfillmentLaneId[] = ["pending", "in_progress", "completed", "cancelled"];
const WIP_LIMITS: Partial<Record<FulfillmentLaneId, number>> = {
  in_progress: 4,
};
```

### Metrics Display

```tsx
<section className="grid grid-cols-2 gap-2 md:grid-cols-5">
  <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Total Queue</p>
    <p className="mt-1 text-xl font-semibold tabular-nums">{metrics.total}</p>
  </div>
  <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">In Progress</p>
    <p className="mt-1 text-xl font-semibold tabular-nums">{metrics.inProgress}</p>
  </div>
  <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Overdue</p>
    <p className="mt-1 text-xl font-semibold text-warning tabular-nums">{metrics.overdue}</p>
  </div>
  <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">SLA Breached</p>
    <p className="mt-1 text-xl font-semibold text-destructive tabular-nums">{metrics.breached}</p>
  </div>
  <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Visible Cards</p>
    <p className="mt-1 text-xl font-semibold tabular-nums">{filteredMetrics.total}</p>
  </div>
</section>
```

| Metric | Color | Description |
|--------|-------|-------------|
| Total Queue | Default | All tasks |
| In Progress | Default | Tasks being worked |
| Overdue | `text-warning` | Past due date |
| SLA Breached | `text-destructive` | Service level missed |
| Visible Cards | Default | After filters applied |

---

## Filter Bar

```tsx
<section className="rounded-2xl border border-border/60 bg-card p-3">
  <div className="flex flex-wrap items-center gap-2">
    <Input
      className="w-full md:w-72"
      placeholder="Search task, patient, or location..."
      type="search"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
    {PRIORITY_FILTERS.map((priority) => (
      <Button
        key={priority.value}
        variant={priorityFilter === priority.value ? "default" : "outline"}
        size="sm"
        onClick={() => setPriorityFilter(priority.value)}
      >
        {priority.label}
      </Button>
    ))}
    <Button
      variant={onlyOverdue ? "default" : "outline"}
      size="sm"
      onClick={() => setOnlyOverdue(!onlyOverdue)}
    >
      Overdue
    </Button>
    <Button
      variant={myQueueOnly ? "default" : "outline"}
      size="sm"
      onClick={() => setMyQueueOnly(!myQueueOnly)}
    >
      My Queue
    </Button>
  </div>
</section>
```

### Priority Filters

| Filter | Value |
|--------|-------|
| All | `"all"` |
| Urgent | `"urgent"` |
| High | `"high"` |
| Medium | `"medium"` |
| Low | `"low"` |

---

## Bulk Actions

```tsx
{selectedCount > 0 && (
  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/30 p-2">
    <Badge className="border-0 bg-primary/15 text-primary">
      {selectedCount} selected
    </Badge>
    <Button variant="outline" size="sm" onClick={() => handleBulkMove("in_progress")}>
      Move to In Progress
    </Button>
    <Button variant="outline" size="sm" onClick={() => handleBulkMove("completed")}>
      Move to Completed
    </Button>
    <Button variant="outline" size="sm" onClick={() => handleBulkMove("cancelled")}>
      Cancel
    </Button>
    <Button variant="outline" size="sm" onClick={handleAssignToMe}>
      Assign to Me
    </Button>
    <Button variant="outline" size="sm" onClick={handleSetUrgent}>
      Mark Urgent
    </Button>
    <Button variant="ghost" size="sm" onClick={clearSelection}>
      Clear
    </Button>
  </div>
)}
```

---

## Kanban Columns

### Column Layout

```tsx
<div className="hidden min-h-0 flex-1 overflow-x-auto md:block">
  <div className="grid h-full min-w-[1120px] grid-cols-4 gap-3">
    {LANE_ORDER.map((lane) => (
      <KanbanColumn
        key={lane}
        id={lane}
        title={LANE_CONFIG[lane].label}
        tasks={laneTasks[lane]}
        wipLimit={WIP_LIMITS[lane]}
        isWipBlocked={/* check WIP limit */}
        onQuickMove={handleQuickMove}
        onSelectToggle={handleSelectToggle}
        selectedIds={selectedTaskIds}
      />
    ))}
  </div>
</div>
```

| Lane | Label | WIP Limit |
|------|-------|-----------|
| `pending` | "Pending" | None |
| `in_progress` | "In Progress" | 4 |
| `completed` | "Completed" | None |
| `cancelled` | "Cancelled" | None |

---

## KanbanCard Component

**File:** `src/features/fulfillment/components/KanbanCard.tsx`

### Task Data Structure

```typescript
interface FulfillmentTaskViewModel {
  id: string;
  title: string;
  patientLabel: string;
  type: TaskType;        // 'rx' | 'lab' | 'supply' | 'service'
  priority: TaskPriority; // 'low' | 'medium' | 'high' | 'urgent'
  status: FulfillmentLaneId;
  dueAt?: string;
  assignedTo?: string;
  lastTransitionAt?: string;
  lastTransitionBy?: string;
}
```

### Card Styling

```tsx
<Card className={cn(
  "overflow-hidden border transition-colors",
  selected ? "border-primary/50 ring-1 ring-primary/30" : "border-border/70",
  "bg-card shadow-xs hover:shadow-sm"
)}>
  {/* SLA gradient strip */}
  <div className={cn("h-1 bg-gradient-to-r", SLA_META[slaState].strip)} />
  
  <CardContent className="p-3">
    {/* Checkbox + Drag handle */}
    <div className="flex items-start gap-2">
      <input type="checkbox" checked={selected} />
      <button {...dragHandleProps}>
        <GripVertical className="h-3.5 w-3.5" />
      </button>
      
      {/* Content */}
      <div className="min-w-0 flex-1">
        <Badge variant="outline">{TYPE_META[task.type].label}</Badge>
        <h4 className="text-sm font-semibold">{task.title}</h4>
        <p className="text-xs text-muted-foreground">{task.patientLabel}</p>
        
        {/* Priority + SLA */}
        <Badge className={PRIORITY_META[task.priority]}>{task.priority}</Badge>
        <Badge className={SLA_META[slaState].className}>
          {SLA_META[slaState].label}
        </Badge>
        
        {/* Due time + Audit */}
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Clock3 className="h-3.5 w-3.5" />
          <span>{getDueLabel(task.dueAt)}</span>
        </div>
      </div>
    </div>
    
    {/* Quick move buttons */}
    <div className="flex flex-wrap gap-1 pt-1">
      {QUICK_MOVE_OPTIONS.filter(opt => opt.lane !== task.status).map(opt => (
        <Button key={opt.lane} variant="ghost" size="sm" onClick={() => onQuickMove(task.id, opt.lane)}>
          {opt.label}
        </Button>
      ))}
    </div>
  </CardContent>
</Card>
```

### SLA States

```typescript
const SLA_META = {
  on_track: {
    label: "On Track",
    className: "bg-success/15 text-success",
    strip: "from-success/80 to-success",
  },
  warning: {
    label: "At Risk",
    className: "bg-warning/15 text-warning",
    strip: "from-warning/80 to-warning",
  },
  breached: {
    label: "Breached",
    className: "bg-destructive/15 text-destructive",
    strip: "from-destructive/80 to-destructive",
  },
};
```

### Priority Styles

```typescript
const PRIORITY_META: Record<TaskPriority, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-info/10 text-info",
  high: "bg-warning/10 text-warning",
  urgent: "bg-destructive/10 text-destructive",
};
```

---

## Drag and Drop

Uses `@dnd-kit/core` and `@dnd-kit/sortable`:

```tsx
<DndContext
  collisionDetection={closestCorners}
  onDragStart={handleDragStart}
  onDragEnd={handleDragEnd}
  sensors={sensors}
>
  {/* Columns */}
  <DragOverlay>
    {activeTask && <KanbanCard isOverlay task={activeTask} />}
  </DragOverlay>
</DndContext>
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds, column backgrounds |
| `bg-success` | On-track SLA |
| `bg-warning` | At-risk SLA, overdue items |
| `bg-destructive` | Breached SLA |
| `bg-primary/15` | Selected state |
| `border-primary/50` | Selected border |

---

## Mobile View

```tsx
<div className="md:hidden">
  <div className="mb-2 flex flex-wrap gap-1.5">
    {LANE_ORDER.map((lane) => (
      <Button
        key={lane}
        variant={mobileLane === lane ? "default" : "outline"}
        size="sm"
        onClick={() => setMobileLane(lane)}
      >
        {LANE_CONFIG[lane].label}
      </Button>
    ))}
  </div>
  <KanbanColumn {...props} />
</div>
```

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| Desktop (>=768px) | 4-column Kanban grid |
| Mobile (<768px) | Single column with lane selector |

---

## Related Files

| File | Purpose |
|------|---------|
| `KanbanBoard.tsx` | Main board component |
| `KanbanCard.tsx` | Draggable task card |
| `KanbanColumn.tsx` | Status column |
| `board-domain.ts` | Domain logic, SLA calculations |
| `board-adapter.ts` | Data adapter, API integration |

---

## Modification Checklist

- [ ] Maintain WIP limit enforcement (in_progress: 4)
- [ ] Verify SLA calculation logic
- [ ] Test drag-and-drop functionality
- [ ] Check bulk action workflows
- [ ] Ensure audit trail logging
- [ ] Test mobile lane switching
- [ ] Run `pnpm nx run web:build` to verify
