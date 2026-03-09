'use client'

import { Clock, CheckCircle2, XCircle } from '@/components/icons/phosphor'
import { Badge } from '@/components/ui/badge'

const MOCK_HISTORY = [
  { id: '1', task: 'Sanitize after discharge', location: 'ER - Bed 4', completedAt: 'Today, 2:15 PM', duration: '28 min', status: 'completed' as const },
  { id: '2', task: 'Fix flickering light', location: 'Waiting Room B', completedAt: 'Today, 11:40 AM', duration: '45 min', status: 'completed' as const },
  { id: '3', task: 'Spill cleanup', location: 'Ward 3 - Rm 302', completedAt: 'Today, 10:05 AM', duration: '12 min', status: 'completed' as const },
  { id: '4', task: 'HVAC filter replacement', location: 'Admin Building - Floor 2', completedAt: 'Yesterday, 4:30 PM', duration: '1h 15min', status: 'completed' as const },
  { id: '5', task: 'Window repair', location: 'Cafeteria', completedAt: 'Yesterday, 1:00 PM', duration: '—', status: 'cancelled' as const },
  { id: '6', task: 'Biohazard disposal', location: 'Lab Wing - Room 104', completedAt: 'Yesterday, 10:20 AM', duration: '35 min', status: 'completed' as const },
  { id: '7', task: 'Elevator maintenance check', location: 'Main Lobby', completedAt: '2 days ago', duration: '2h 10min', status: 'completed' as const },
]

export default function FacilitiesHistoryPage() {
  return (
    <div className="p-8 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Job History</h1>
        <p className="text-sm text-muted-foreground mt-1">View completed and past jobs</p>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-6 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <span>Task</span>
          <span>Location</span>
          <span>Completed</span>
          <span>Duration</span>
          <span>Status</span>
        </div>
        {MOCK_HISTORY.map((job) => (
          <div key={job.id} className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-6 py-4 border-b border-border/50 last:border-b-0 items-center hover:bg-muted/40 transition-colors">
            <span className="text-sm font-medium text-foreground">{job.task}</span>
            <span className="text-sm text-muted-foreground">{job.location}</span>
            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {job.completedAt}
            </span>
            <span className="text-sm text-muted-foreground">{job.duration}</span>
            <Badge
              variant="outline"
              className={
                job.status === 'completed'
                  ? 'border-accent/30 text-accent bg-accent/10'
                  : 'border-destructive/30 text-destructive bg-destructive/10'
              }
            >
              {job.status === 'completed' ? (
                <CheckCircle2 className="h-3 w-3 mr-1" />
              ) : (
                <XCircle className="h-3 w-3 mr-1" />
              )}
              {job.status === 'completed' ? 'Completed' : 'Cancelled'}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  )
}
