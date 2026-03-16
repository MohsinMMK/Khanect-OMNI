# Facilities My Jobs Screen Specification

> **Route:** `/facilities`  
> **Layout:** `UniversalLayout persona="facilities"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-16

---

## Overview

Main dashboard for facilities staff showing prioritized job queue with real-time status updates, photo proof capture, and urgent hazard alerts.

---

## Architecture

```
FacilitiesPage
├── Header
│   ├── Title ("My Job Queue")
│   ├── Subtitle ("You have X priority jobs pending")
│   └── Current time + Shift indicator
├── PriorityAlert (conditional)
│   └── Urgent hazard notification
└── JobStream
    └── JobCard × N
        ├── Priority badge
        ├── Location
        ├── Task description
        ├── Time since reported
        ├── Status indicator
        └── Action buttons
```

---

## Layout Specifications

### Page Header

```tsx
<header className="flex items-center justify-between pb-4">
  <div>
    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
      My Job Queue
    </h1>
    <p className="text-muted-foreground mt-1">
      You have <span className="font-semibold text-accent">3 priority jobs</span> pending.
    </p>
  </div>
  <div className="text-right hidden sm:block">
    <p className="text-2xl font-mono font-bold text-foreground">11:32 AM</p>
    <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium">
      Shift A
    </p>
  </div>
</header>
```

| Property | Value |
|----------|-------|
| Title size | `text-2xl md:text-3xl font-bold` |
| Time font | `font-mono` |
| Shift label | Uppercase, tracking-widest |

### Priority Alert

```tsx
<PriorityAlert 
  title="Urgent: Spill Hazard" 
  message="Chemical spill reported in Lab 3. Hazmat kit required immediately." 
  onDismiss={() => {}}
/>
```

**Styling:**
```tsx
<motion.div
  className="relative mb-6 overflow-hidden rounded-xl bg-destructive p-1 shadow-lg shadow-destructive/20"
>
  <div className="relative flex items-start gap-4 rounded-lg bg-destructive/85 p-4 backdrop-blur-sm text-destructive-foreground">
    <div className="rounded-full bg-destructive-foreground/20 p-2 shrink-0">
      <AlertTriangle className="h-6 w-6 text-destructive-foreground" />
    </div>
    {/* Content */}
  </div>
</motion.div>
```

---

## JobStream Component

**File:** `src/features/facilities/components/JobStream.tsx`

### Job Data Structure

```typescript
type Job = {
  id: string;
  location: string;
  task: string;
  priority: "critical" | "high" | "normal" | "low";
  status: "pending" | "in_progress" | "completed";
  timeAgo: string;
};
```

### Mock Jobs

| ID | Location | Task | Priority | Status |
|----|----------|------|----------|--------|
| 1 | ER - Bed 4 | Sanitize after discharge | critical | pending |
| 2 | Waiting Room B | Fix flickering light | normal | pending |
| 3 | Ward 3 - Rm 302 | Spill cleanup | high | pending |

---

## JobCard Component

**File:** `src/features/facilities/components/JobCard.tsx`

### Card Structure

```tsx
<motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
  <Card 
    data-job-id={id}
    className={cn(
      "overflow-hidden border-2 transition-colors relative cursor-pointer group",
      status === 'in_progress' ? "border-primary/50 shadow-elevated" : "border-border shadow-soft",
      "bg-card"
    )}
  >
    {/* Progress bar for in-progress */}
    {status === 'in_progress' && (
      <div className="absolute top-0 left-0 w-full h-1 bg-muted">
        <motion.div 
          className="h-full bg-primary"
          initial={{ width: "0%" }}
          animate={{ width: "60%" }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    )}
    
    <div className="p-5 flex flex-col gap-4">
      {/* Header: Priority + Time */}
      <div className="flex items-center gap-2">
        <Badge className={cn("font-bold uppercase tracking-wider text-[10px]", priorityColor)}>
          {priority}
        </Badge>
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <Clock className="h-3 w-3" /> {timeAgo}
        </span>
      </div>
      
      {/* Location & Task */}
      <div>
        <h3 className="text-2xl font-bold text-foreground leading-tight">{location}</h3>
        <p className="text-lg text-muted-foreground font-medium">{task}</p>
      </div>
      
      {/* Action Buttons */}
      <div className="flex gap-3 mt-2">
        {status === 'pending' && (
          <Button size="lg" className="w-full h-14 text-lg font-bold" onClick={onStart}>
            START JOB <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        )}
        {status === 'in_progress' && (
          <div className="flex gap-2 w-full">
            <Button size="lg" variant="outline" className="h-14 flex-1">
              <AlertCircle className="mr-2 h-5 w-5" /> Issue
            </Button>
            <Button size="lg" className="h-14 flex-[2] bg-accent text-accent-foreground font-bold text-lg" onClick={onComplete}>
              <CheckCircle2 className="mr-2 h-6 w-6" /> COMPLETE
            </Button>
          </div>
        )}
      </div>
    </div>
    
    {/* Expanded Details (click to expand) */}
    <AnimatePresence>
      {isExpanded && (
        <motion.div className="px-5 pb-5 bg-muted/40 pt-2">
          <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground pt-4 border-t border-border/60">
            <div>
              <span className="block text-xs uppercase font-bold">Reported By</span>
              Dr. Smith (ER)
            </div>
            <div>
              <span className="block text-xs uppercase font-bold">Category</span>
              Sanitation / Spill
            </div>
            <div className="col-span-2">
              <span className="block text-xs uppercase font-bold">Notes</span>
              "Large coffee spill near nurses station. Slippery."
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </Card>
</motion.div>
```

### Priority Colors

```typescript
const priorityColor = {
  critical: "bg-destructive text-destructive-foreground border-destructive/70",
  high: "bg-accent text-accent-foreground border-accent/70",
  normal: "bg-primary text-primary-foreground border-primary/70",
  low: "bg-secondary text-secondary-foreground border-border",
};
```

---

## PhotoProofUpload Component

**File:** `src/features/facilities/components/PhotoProofUpload.tsx`

Shown when completing a job to capture before/after photos.

### Flow

1. User clicks "COMPLETE" on job card
2. PhotoProofUpload component replaces card content
3. User captures/uploads photo
4. Job marked complete with photo attached

---

## Styling Rules

### Card Elevation

| State | Shadow | Border |
|-------|--------|--------|
| Default | `shadow-soft` | `border-border` |
| In Progress | `shadow-elevated` | `border-primary/50` |
| Hover | `hover:shadow-elevated` | `hover:border-border/80` |

### Progress Bar Animation

```tsx
<motion.div 
  className="h-full bg-primary"
  initial={{ width: "0%" }}
  animate={{ width: "60%" }}
  transition={{ 
    duration: 2, 
    repeat: Infinity, 
    ease: "easeInOut",
    repeatType: "reverse" 
  }}
/>
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card background |
| `bg-destructive` | Critical priority, alerts |
| `bg-accent` | High priority, complete button |
| `bg-primary` | Normal priority, start button |
| `bg-secondary` | Low priority |
| `text-destructive-foreground` | Alert text |
| `border-primary/50` | In-progress border |

---

## Responsive Behavior

| Breakpoint | Changes |
|------------|---------|
| Desktop | Full layout, progress bar visible |
| Tablet | Slightly smaller cards |
| Mobile | Full-width cards, stacked buttons |

---

## Related Files

| File | Purpose |
|------|---------|
| `facilities/page.tsx` | Main jobs page |
| `JobStream.tsx` | Job queue component |
| `JobCard.tsx` | Individual job card |
| `PriorityAlert.tsx` | Alert banner |
| `PhotoProofUpload.tsx` | Photo capture |

---

## Modification Checklist

- [ ] Maintain progress bar animation for in-progress jobs
- [ ] Verify priority color coding
- [ ] Test expand/collapse for job details
- [ ] Ensure photo upload flow works
- [ ] Check real-time status updates
- [ ] Run `pnpm nx run web:build` to verify
