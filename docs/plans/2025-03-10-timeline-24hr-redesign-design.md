# Timeline 24-Hour Redesign - Design Document

> **Date:** 2025-03-10  
> **Approach:** A - Date-Based Mock Generator  
> **Status:** Design Complete - Pending Implementation

---

## Overview

Redesign the admin dashboard timeline to support:
- **24-hour time range** (00:00 - 24:00)
- **30-minute slot granularity** (48 slots total)
- **Date-based mock event generation** (different events per date)
- **Current time indicator** (visual marker for "now")
- **Scroll to current time** on load
- **Easy API integration path** for real appointment data

---

## Goals

1. Show realistic hospital activity across full 24-hour cycle
2. Generate different events for different dates (deterministic)
3. Provide visual indication of current time
4. Auto-scroll to relevant time period on load
5. Maintain clean, scannable UI at 24-hour scale

---

## Architecture

### Data Flow

```
RightSidebar (selectedDate)
    ↓
Timeline (selectedDate)
    ↓
useTimelineEvents(selectedDate)
    ↓
Event Generator (date-based hash → deterministic events)
    ↓
Render 48 time slots with positioned event cards
```

### Component Structure

```
Timeline
├── TimelineHeader (date display + filter)
├── TimelineContainer (scrollable area)
│   ├── CurrentTimeIndicator (red line at current minute)
│   ├── TimeColumn (00:00 - 24:00 labels)
│   └── EventsColumn
│       └── EventCards (absolutely positioned)
└── TimelineControls (scroll to now, zoom, etc.)
```

---

## Event Generator Design

### Deterministic Generation

Use date string as seed for consistent mock events:

```typescript
// Hash function for deterministic random from date
function getDateHash(date: Date): number {
  const dateStr = date.toISOString().split('T')[0] // "2025-03-10"
  let hash = 0
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash)
}

// Pseudo-random number from hash
function seededRandom(seed: number): number {
  const x = Math.sin(seed++) * 10000
  return x - Math.floor(x)
}
```

### Event Templates

```typescript
const EVENT_TEMPLATES = [
  { title: 'Emergency Visit', icon: 'ambulance', duration: [30, 60], type: 'emergency' },
  { title: 'Patient Consultation', icon: 'stethoscope', duration: [15, 45], type: 'consultation' },
  { title: 'Diagnostic Test', icon: 'flask', duration: [30, 90], type: 'diagnostic' },
  { title: 'Team Meeting', icon: 'users', duration: [30, 60], type: 'meeting' },
  { title: 'Surgery', icon: 'activity', duration: [60, 180], type: 'surgery' },
  { title: 'Lab Review', icon: 'flask', duration: [20, 40], type: 'lab' },
  { title: 'Patient Rounds', icon: 'stethoscope', duration: [60, 120], type: 'rounds' },
  { title: 'Staff Handover', icon: 'users', duration: [15, 30], type: 'handover' },
]

const LOCATIONS = [
  'Emergency Room',
  'Operating Room 1',
  'Operating Room 2',
  'West Wing - Room 312',
  'East Wing - Room 200',
  'Laboratory',
  'ICU',
  'Radiology',
  'Consultation Room A',
  'Consultation Room B',
]

const STAFF = [
  'Dr. Smith', 'Dr. Johnson', 'Dr. Williams', 'Dr. Brown',
  'Nurse Davis', 'Nurse Miller', 'Nurse Wilson', 'Nurse Moore',
  'Dr. Taylor', 'Dr. Anderson', 'Nurse Thomas', 'Nurse Jackson'
]
```

### Generation Rules

1. **Event Count:** 3-12 events per day (random based on date hash)
2. **Time Distribution:**
   - 00:00-06:00: 10% chance (night shift emergencies)
   - 06:00-09:00: 25% chance (morning rounds)
   - 09:00-12:00: 35% chance (peak hours)
   - 12:00-14:00: 15% chance (lunch reduced)
   - 14:00-18:00: 35% chance (afternoon peak)
   - 18:00-24:00: 20% chance (evening/emergency)
3. **Duration:** Rounded to nearest 30 minutes
4. **Overlap Prevention:** No overlapping events (simplified for mock)
5. **Highlight:** 1-2 events marked as "highlighted" per day

### Generated Event Type

```typescript
interface TimelineEvent {
  id: string
  time: string        // "HH:mm" format
  endTime: string     // "HH:mm" format
  title: string
  location: string
  icon: IconType
  participants?: { name: string; avatar?: string }[]
  isHighlighted?: boolean
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  type: string
}
```

---

## UI Specifications

### Time Column

- **Width:** 56px (slightly wider for 24h format)
- **Slot Height:** 64px (reduced from 88px for 48 slots)
- **Total Height:** 48 × 64 = 3072px
- **Labels:** Show every hour (00:00, 01:00, 02:00...)
- **24h Format:** Always show leading zero (00:00, not 0:00)

### Event Cards

- **Min Height:** 60px (fits in one slot)
- **Max Height:** No limit (spans multiple slots)
- **Gap:** 4px between cards
- **Scroll:** Vertical scroll within timeline container

### Current Time Indicator

```tsx
// Red horizontal line at current time position
<div 
  className="absolute left-0 right-0 h-0.5 bg-red-500 z-50"
  style={{ 
    top: `${(currentHour * 2 + currentMinute / 30) * 64}px`,
    transform: 'translateY(-50%)'
  }}
>
  <span className="absolute -left-14 -top-1.5 text-xs font-medium text-red-500 bg-red-50 px-1.5 py-0.5 rounded">
    {currentTimeString}
  </span>
</div>
```

### Auto-Scroll Behavior

```typescript
// On mount, scroll to show current time (or 08:00 if outside shift)
useEffect(() => {
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  
  // Calculate scroll position to center current time
  const slotIndex = currentHour * 2 + Math.floor(currentMinute / 30)
  const scrollPosition = slotIndex * 64 - containerHeight / 2
  
  containerRef.current?.scrollTo({
    top: Math.max(0, scrollPosition),
    behavior: 'smooth'
  })
}, [])
```

---

## Mock Data API Interface

```typescript
// hooks/useTimelineEvents.ts
export function useTimelineEvents(selectedDate: Date) {
  const [events, setEvents] = useState<TimelineEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    setIsLoading(true)
    
    const timer = setTimeout(() => {
      const mockEvents = generateMockEvents(selectedDate)
      setEvents(mockEvents)
      setIsLoading(false)
    }, 300) // Simulate network delay

    return () => clearTimeout(timer)
  }, [selectedDate])

  return { events, isLoading }
}
```

---

## Real API Integration Path

When ready to switch to real data:

```typescript
export function useTimelineEvents(selectedDate: Date) {
  const [events, setEvents] = useState<TimelineEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { useRealData } = useFeatureFlags() // Feature flag

  useEffect(() => {
    setIsLoading(true)

    if (useRealData) {
      // Real API call
      fetchAppointments(selectedDate)
        .then(setEvents)
        .catch(() => setEvents(generateMockEvents(selectedDate))) // Fallback
        .finally(() => setIsLoading(false))
    } else {
      // Mock data
      const timer = setTimeout(() => {
        setEvents(generateMockEvents(selectedDate))
        setIsLoading(false)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [selectedDate, useRealData])

  return { events, isLoading }
}
```

---

## Performance Considerations

1. **Virtualization:** Not needed for 48 slots × ~10 events
2. **Memoization:** Memoize event generation per date
3. **Lazy Loading:** Generate events only when date changes
4. **Scroll Performance:** Use `transform` for current time indicator animation

---

## Accessibility

1. **Keyboard Navigation:** Tab through time slots and events
2. **Screen Readers:** Announce event times in 24h format
3. **Reduced Motion:** Disable smooth scroll for `prefers-reduced-motion`
4. **High Contrast:** Ensure current time indicator is visible

---

## Testing Strategy

1. **Unit Tests:**
   - Event generator produces consistent results for same date
   - No overlapping events
   - Current time indicator positioned correctly

2. **Integration Tests:**
   - Date change triggers new event generation
   - Loading state displayed during generation
   - Scroll to current time works

3. **Visual Tests:**
   - 24h time format displays correctly
   - Event cards positioned at correct times
   - Current time indicator visible at various scroll positions

---

## Success Criteria

- [ ] Timeline displays 48 time slots (24 hours × 30 min)
- [ ] Different dates show different mock events
- [ ] Same date shows same events (deterministic)
- [ ] Current time indicator visible and accurate
- [ ] Auto-scrolls to current time on load
- [ ] No console errors or hydration issues
- [ ] Smooth 60fps scroll performance
- [ ] Feature flag ready for real API integration

---

## Implementation Order

1. Create `useTimelineEvents` hook with generator
2. Update `Timeline` component for 24h/48 slots
3. Add current time indicator
4. Add auto-scroll to current time
5. Update tests
6. Add feature flag integration

---

**Design Approved:** Pending user confirmation  
**Next Step:** Invoke `writing-plans` skill for implementation plan
