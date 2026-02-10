'use client'

import { useState, useEffect } from 'react'
import { FIRST_SLOT_MINUTES, SLOT_MINUTES, FIRST_HOUR, LAST_HOUR, getResponsiveSlotHeight } from './scheduleTypes'

export function CurrentTimeIndicator() {
  const [now, setNow] = useState(new Date())
  const [slotHeight, setSlotHeight] = useState(88)

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const update = () => setSlotHeight(getResponsiveSlotHeight())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  // Clamp to grid edges if outside range
  const clampedMinutes =
    nowMinutes < FIRST_HOUR * 60 ? FIRST_HOUR * 60
    : nowMinutes >= LAST_HOUR * 60 ? LAST_HOUR * 60 - 1
    : nowMinutes

  const top = ((clampedMinutes - FIRST_SLOT_MINUTES) / SLOT_MINUTES) * slotHeight

  return (
    <div
      className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
      style={{ top: `${top}px` }}
    >
      <div className="w-16 shrink-0 flex items-center justify-center">
        <span className="bg-accent-pink text-foreground text-[10px] font-semibold rounded-full px-2 py-0.5">
          {timeLabel}
        </span>
      </div>
      <div className="flex-1 border-t-2 border-dashed border-accent-pink/60" />
    </div>
  )
}
