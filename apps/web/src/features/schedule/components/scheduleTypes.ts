// ========================================
// SECTION 2A: TYPE DEFINITIONS
// ========================================

/**
 * Visual color variants for event cards.
 * Uses chart tones plus neutral and inverse surfaces.
 */
export type EventVariant = 'chart1' | 'chart2' | 'chart3' | 'chart4' | 'neutral' | 'inverse'

/**
 * Semantic event types for hospital schedule.
 * Determines icon displayed in event card.
 */
export type EventType =
  | 'emergency'      // Ambulance icon
  | 'diagnostic'     // FlaskConical icon
  | 'planning'       // Users icon
  | 'online'         // Video icon
  | 'followup'       // Stethoscope icon
  | 'education'      // BookOpen icon
  | 'results'        // ClipboardList icon
  | 'interns'        // Users icon
  | 'article'        // BookOpen icon

/**
 * Person associated with a schedule event (doctor, nurse, patient, etc.)
 */
export interface EventParticipant {
  name: string           // Full name (e.g., "Dr. Smith")
  avatar?: string        // Optional image URL
  initials: string       // 1-3 chars for avatar fallback (e.g., "DS")
  color: string          // Tailwind class for avatar bg (e.g., "bg-accent")
}

/**
 * Single schedule event spanning time on a specific day.
 * Core fields required; optional fields enhance card display.
 */
export interface ScheduleEvent {
  // Required core fields
  id: string                  // Unique identifier (e.g., "mon-1")
  title: string               // Event name
  startTime: string           // 24h format "HH:MM" (e.g., "07:00")
  endTime: string             // 24h format "HH:MM" (e.g., "09:30")
  dayIndex: number            // 0=Monday, 1=Tuesday, ..., 6=Sunday
  color: EventVariant         // Visual style variant
  type: EventType             // Icon type

  // Optional enhancement fields
  location?: string           // Physical or virtual location
  participants?: EventParticipant[]  // People involved
  joinable?: boolean          // Show "Join" button (for online visits)
  attachment?: string         // Filename (e.g., "agenda.pdf")
  tags?: string[]             // Category tags (e.g., ["Clinical Immunology"])
  image?: string              // Cover image URL (for article cards)
  badge?: string              // Status badge text (e.g., "In progress")
  description?: string        // Long-form text (for future detail view)

  // Source metadata used for actions/editing
  sourceType?: 'appointment' | 'task'
  sourceId?: string
  startsAt?: string
  endsAt?: string
  status?: string
  editable?: boolean
  durationMinutes?: number
  reason?: string
  notes?: string
  joinUrl?: string
}

// ========================================
// SECTION 2B: COLOR CONFIGURATION MAP
// ========================================

/**
 * Visual styling for each event variant.
 * Follows design system: accent colors at 30% opacity for cards,
 * full opacity for icon circles and badges.
 */
export const eventColorConfig: Record<EventVariant, {
  cardBg: string        // Tailwind class for card background
  iconBg: string        // Tailwind class for icon circle background
  textClass: string     // Text color override (empty = use default foreground)
  tagBg: string         // Tag badge background
  tagText: string       // Tag badge text color
}> = {
  chart1: {
    cardBg: 'bg-chart-1/30',
    iconBg: 'bg-chart-1',
    textClass: '',
    tagBg: 'bg-chart-1/40',
    tagText: 'text-foreground',
  },
  chart2: {
    cardBg: 'bg-chart-2/30',
    iconBg: 'bg-chart-2',
    textClass: '',
    tagBg: 'bg-chart-2/40',
    tagText: 'text-foreground',
  },
  chart3: {
    cardBg: 'bg-chart-3/30',
    iconBg: 'bg-chart-3',
    textClass: '',
    tagBg: 'bg-chart-3/40',
    tagText: 'text-foreground',
  },
  chart4: {
    cardBg: 'bg-chart-4/30',
    iconBg: 'bg-chart-4',
    textClass: '',
    tagBg: 'bg-chart-4/40',
    tagText: 'text-foreground',
  },
  neutral: {
    cardBg: 'bg-muted',
    iconBg: 'bg-card',
    textClass: '',
    tagBg: 'bg-card',
    tagText: 'text-foreground',
  },
  inverse: {
    cardBg: 'bg-sidebar',
    iconBg: 'bg-sidebar-foreground/20',
    textClass: 'text-sidebar-foreground',
    tagBg: 'bg-sidebar-foreground/20',
    tagText: 'text-sidebar-foreground',
  },
}

// ========================================
// SECTION 2C: ICON CONFIGURATION MAP
// ========================================

/**
 * Maps EventType to Lucide icon name (string).
 * Actual icon components imported in ScheduleEventCard.tsx.
 */
export const eventTypeIconName: Record<EventType, string> = {
  emergency: 'Ambulance',
  diagnostic: 'FlaskConical',
  planning: 'Users',
  online: 'Video',
  followup: 'Stethoscope',
  education: 'BookOpen',
  results: 'ClipboardList',
  interns: 'Users',
  article: 'BookOpen',
}

// ========================================
// SECTION 2D: GRID CONSTANTS
// ========================================

/**
 * Layout constants for the week grid.
 * SLOT_HEIGHT=88 matches Timeline.tsx (h-22 = 5.5rem = 88px).
 */
export const SLOT_HEIGHT = 138          // Default pixels per 30-minute slot (used as fallback)
export const SLOT_MINUTES = 30          // Minutes per slot
export const FIRST_HOUR = 7             // Grid starts at 07:00
export const LAST_HOUR = 19             // Grid ends at 19:00 (last slot is 18:30)
export const FIRST_SLOT_MINUTES = FIRST_HOUR * 60  // 420 minutes
export const CARD_GAP = 6               // Pixels gap between stacked cards
export const COLUMN_GAP = 4             // Pixels horizontal gap between overlapping cards

/**
 * Timeline time column width - matches Tailwind w-24 (6rem = 96px)
 * Used for left offset calculations in timeline views
 */
export const TIMELINE_TIME_COLUMN_WIDTH = '6rem' as const

/**
 * Returns a responsive slot height based on viewport height.
 * Smaller screens get smaller slots so the grid fits better.
 */
export function getResponsiveSlotHeight(): number {
  if (typeof window === 'undefined') return SLOT_HEIGHT
  const vh = window.innerHeight
  if (vh <= 700) return 94
  if (vh <= 800) return 110
  if (vh <= 900) return 124
  if (vh <= 1000) return 133
  return SLOT_HEIGHT // 138
}

// ========================================
// SECTION 2E: TIME SLOT GENERATOR
// ========================================

/**
 * Generate array of time labels for grid.
 * Returns ["07:00", "07:30", "08:00", ..., "18:30"]
 * Total: 24 slots (12 hours Ã— 2 slots per hour)
 */
export function generateTimeSlots(): string[] {
  const slots: string[] = []
  for (let h = FIRST_HOUR; h < LAST_HOUR; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
    slots.push(`${String(h).padStart(2, '0')}:30`)
  }
  return slots
}

// ========================================
// SECTION 2F: POSITION CALCULATOR
// ========================================

/**
 * Calculate absolute pixel position for an event card.
 *
 * @param startTime - Event start in "HH:MM" format (e.g., "07:00")
 * @param endTime - Event end in "HH:MM" format (e.g., "09:30")
 * @returns { top: number, height: number } - Pixel offsets from grid origin
 *
 * Edge cases:
 * - Events before FIRST_HOUR get top=0 (clamped)
 * - Zero-duration events get minimum height of (SLOT_HEIGHT - CARD_GAP)
 * - Negative durations return minimum height (invalid input protection)
 */
export function getEventPosition(startTime: string, endTime: string, slotHeight = SLOT_HEIGHT): { top: number; height: number } {
  // Parse time strings to minutes since midnight
  const [startH, startM] = startTime.split(':').map(Number)
  const [endH, endM] = endTime.split(':').map(Number)
  const startMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM
  const durationMinutes = endMinutes - startMinutes

  // Calculate top position relative to grid origin (07:00)
  const top = ((startMinutes - FIRST_SLOT_MINUTES) / SLOT_MINUTES) * slotHeight

  // Calculate height in pixels (subtract gap for visual separation)
  const durationSlots = durationMinutes / SLOT_MINUTES
  const height = durationSlots * slotHeight - CARD_GAP

  // Clamp to valid ranges
  return {
    top: Math.max(0, top),
    height: Math.max(slotHeight - CARD_GAP, height)
  }
}

// ========================================
// SECTION 2G: OVERLAP DETECTION
// ========================================

/**
 * Detect overlapping events and assign column positions.
 *
 * @param events - Array of ScheduleEvent for a single day
 * @returns Map<eventId, { columnIndex, totalColumns }>
 *
 * Example:
 * Events: A(08:00-09:00), B(08:30-09:30), C(10:00-11:00)
 * Result: A={col:0, total:2}, B={col:1, total:2}, C={col:0, total:1}
 */
export function computeOverlaps(events: ScheduleEvent[]): Map<string, { columnIndex: number; totalColumns: number }> {
  // Sort by startTime for consistent column assignment
  const sorted = [...events].sort((a, b) => a.startTime.localeCompare(b.startTime))

  const result = new Map<string, { columnIndex: number; totalColumns: number }>()
  const groups: ScheduleEvent[][] = []

  // Group overlapping events
  for (const event of sorted) {
    let placed = false

    for (const group of groups) {
      const overlaps = group.some(e =>
        e.startTime < event.endTime && event.startTime < e.endTime
      )

      if (overlaps) {
        group.push(event)
        placed = true
        break
      }
    }

    if (!placed) {
      groups.push([event])
    }
  }

  // Assign column indices within each group
  for (const group of groups) {
    const totalColumns = group.length
    group.forEach((event, idx) => {
      result.set(event.id, { columnIndex: idx, totalColumns })
    })
  }

  return result
}
