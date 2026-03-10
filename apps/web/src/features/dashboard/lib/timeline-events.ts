export type IconType = 'stethoscope' | 'flask' | 'users' | 'ambulance' | 'activity'

export interface TimelineEvent {
  id: string
  time: string
  endTime: string
  title: string
  location: string
  icon: IconType
  participants?: { name: string; avatar?: string }[]
  isHighlighted?: boolean
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  type: string
}

const EVENT_TEMPLATES = [
  { title: 'Emergency Visit', icon: 'ambulance' as IconType, duration: [30, 60], type: 'emergency' },
  { title: 'Patient Consultation', icon: 'stethoscope' as IconType, duration: [15, 45], type: 'consultation' },
  { title: 'Diagnostic Test', icon: 'flask' as IconType, duration: [30, 90], type: 'diagnostic' },
  { title: 'Team Meeting', icon: 'users' as IconType, duration: [30, 60], type: 'meeting' },
  { title: 'Surgery', icon: 'activity' as IconType, duration: [60, 180], type: 'surgery' },
  { title: 'Lab Review', icon: 'flask' as IconType, duration: [20, 40], type: 'lab' },
  { title: 'Patient Rounds', icon: 'stethoscope' as IconType, duration: [60, 120], type: 'rounds' },
  { title: 'Staff Handover', icon: 'users' as IconType, duration: [15, 30], type: 'handover' },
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
  'Dr. Taylor', 'Dr. Anderson', 'Nurse Thomas', 'Nurse Jackson',
]

// Hourly distribution weights (00:00 - 23:00)
const HOURLY_WEIGHTS = [
  0.1, 0.1, 0.1, 0.1, 0.1, 0.1,  // 00:00-05:00 (night)
  0.3, 0.5, 0.7, 0.8, 0.9, 0.8,  // 06:00-11:00 (morning)
  0.5, 0.4, 0.7, 0.9, 0.8, 0.7,  // 12:00-17:00 (afternoon)
  0.6, 0.5, 0.4, 0.3, 0.2, 0.1,  // 18:00-23:00 (evening)
]

export function getDateHash(date: Date): number {
  const dateStr = date.toISOString().split('T')[0]
  let hash = 0
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
}

export function generateMockEvents(date: Date): TimelineEvent[] {
  const hash = getDateHash(date)
  let seed = hash
  
  // Number of events (3-12)
  const numEvents = 3 + Math.floor(seededRandom(seed++) * 10)
  
  const events: TimelineEvent[] = []
  const usedMinutes = new Set<number>()
  
  for (let i = 0; i < numEvents; i++) {
    // Find available time slot
    let attempts = 0
    let startMinute = 0
    let validSlot = false
    
    while (!validSlot && attempts < 50) {
      const hour = Math.floor(seededRandom(seed++) * 24)
      const weight = HOURLY_WEIGHTS[hour]
      
      // Weighted random - skip low-weight hours more often
      if (seededRandom(seed++) > weight) {
        attempts++
        continue
      }
      
      const minute = Math.floor(seededRandom(seed++) * 2) * 30 // 0 or 30
      startMinute = hour * 60 + minute
      
      // Check for overlap (30-min buffer)
      validSlot = true
      for (let m = startMinute; m < startMinute + 60; m += 30) {
        if (usedMinutes.has(m)) {
          validSlot = false
          break
        }
      }
      attempts++
    }
    
    if (!validSlot) continue
    
    // Mark minutes as used
    const template = EVENT_TEMPLATES[Math.floor(seededRandom(seed++) * EVENT_TEMPLATES.length)]
    const duration = template.duration[0] + 
      Math.floor(seededRandom(seed++) * (template.duration[1] - template.duration[0]))
    const durationSlots = Math.ceil(duration / 30) * 30
    
    for (let m = startMinute; m < startMinute + durationSlots; m += 30) {
      usedMinutes.add(m)
    }
    
    // Generate participants (0-3)
    const numParticipants = Math.floor(seededRandom(seed++) * 4)
    const participants = numParticipants > 0 
      ? Array.from({ length: numParticipants }, () => ({
          name: STAFF[Math.floor(seededRandom(seed++) * STAFF.length)],
        }))
      : undefined
    
    // 10% chance of being highlighted
    const isHighlighted = seededRandom(seed++) < 0.1
    
    events.push({
      id: `${date.toISOString().split('T')[0]}-${i}`,
      time: minutesToTime(startMinute),
      endTime: minutesToTime(startMinute + duration),
      title: template.title,
      location: LOCATIONS[Math.floor(seededRandom(seed++) * LOCATIONS.length)],
      icon: template.icon,
      participants,
      isHighlighted,
      status: 'scheduled',
      type: template.type,
    })
  }
  
  // Sort by time
  return events.sort((a, b) => a.time.localeCompare(b.time))
}
