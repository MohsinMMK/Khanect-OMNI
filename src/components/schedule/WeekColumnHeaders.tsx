'use client'

import { cn } from '@/lib/utils'

const DAY_LABELS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THU', 'FR', 'SA', 'SU']

function getWeekNumber(date: Date): number {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1)
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
}

function isToday(date: Date): boolean {
  const now = new Date()
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

function isSunday(date: Date): boolean {
  return date.getDay() === 0
}

function formatDateShort(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}`
}

interface WeekColumnHeadersProps {
  weekDays: Date[]
}

export default function WeekColumnHeaders({ weekDays }: WeekColumnHeadersProps) {
  const weekNum = weekDays.length > 0 ? getWeekNumber(weekDays[0]) : 1

  return (
    <div className="flex items-center pb-2 border-b border-muted-foreground/10">
      {/* Week number gutter */}
      <div className="w-16 shrink-0 flex flex-col items-center justify-center">
        <span className="text-[11px] text-muted-foreground/50 font-medium">W</span>
        <span className="text-sm text-muted-foreground/60 font-semibold">{weekNum}</span>
      </div>

      {/* Day columns */}
      <div className="flex-1 grid grid-cols-7">
        {weekDays.map((day, i) => {
          const today = isToday(day)
          const sunday = isSunday(day)

          return (
            <div key={i} className="flex justify-center">
              <div
                className={cn(
                  'flex flex-col items-center justify-center py-2 w-full max-w-[120px] rounded-2xl transition-colors',
                  today ? 'bg-sidebar' : 'bg-card',
                )}
              >
                <span
                  className={cn(
                    'text-[11px] uppercase tracking-wider font-medium',
                    today
                      ? 'text-sidebar-foreground/70'
                      : sunday
                        ? 'text-accent'
                        : 'text-muted-foreground'
                  )}
                >
                  {DAY_LABELS[i]}
                </span>
                <span
                  className={cn(
                    'text-base font-semibold mt-1',
                    today
                      ? 'text-sidebar-foreground'
                      : sunday
                        ? 'text-accent'
                        : 'text-foreground'
                  )}
                >
                  {formatDateShort(day)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
