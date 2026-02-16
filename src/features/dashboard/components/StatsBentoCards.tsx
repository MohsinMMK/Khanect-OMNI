'use client'

import { BentoMediaCard } from './bento/BentoMediaCard'
import { DevicesDonutCard } from './bento/DevicesDonutCard'
import type { DeviceSlice } from './bento/types'

const deviceSlices: DeviceSlice[] = [
  { key: 'monitor', label: 'Monitor', value: 1341, percent: 76.1, color: 'var(--chart-1)' },
  { key: 'laptop', label: 'Laptop', value: 217, percent: 13.4, color: 'var(--chart-2)' },
  { key: 'mobile', label: 'Mobile', value: 124, percent: 6.2, color: 'var(--chart-4)' },
  { key: 'tablet', label: 'Tablet', value: 53, percent: 3.4, color: 'var(--destructive)' },
]

const conditionRows = [
  { label: 'Stable', count: 14, width: 72, tone: 'normal' as const },
  { label: 'Fair', count: 5, width: 32, tone: 'normal' as const },
  { label: 'Critical', count: 1, width: 14, tone: 'critical' as const },
]

const sessionRows = [
  { label: 'In Clinic', value: '3h 45m', percent: 62 },
  { label: 'Video', value: '2h 00m', percent: 33 },
  { label: 'Chat', value: '0h 24m', percent: 12 },
]

const sessionBars = [30, 44, 54, 74, 62, 86, 70]

export function StatsBentoCards() {
  return (
    <section className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:auto-rows-[242px] lg:grid-cols-12">
      <DevicesDonutCard
        className="lg:col-span-4"
        slices={deviceSlices}
        totalClicks={1735}
      />

      <BentoMediaCard
        className="lg:col-span-4"
        title="Visits Summary"
        description="Consultation duration and flow trend."
        badge="Today"
        stats={[
          { label: 'Avg', value: '24m' },
          { label: 'Min', value: '15m' },
          { label: 'Max', value: '1h 30m' },
        ]}
        media={(
          <div className="flex h-full w-full flex-col justify-between gap-3">
            <svg viewBox="0 0 240 92" className="h-24 w-full text-background/85" aria-hidden="true">
              <path
                d="M10 88 L10 67 C30 57, 44 46, 64 51 C84 55, 98 37, 116 31 C132 27, 149 39, 164 29 C178 19, 195 23, 230 13 L230 88 Z"
                fill="currentColor"
                opacity="0.13"
              />
              <path
                d="M10 68 C30 58, 44 47, 64 52 C84 56, 98 38, 116 32 C132 28, 149 40, 164 30 C178 20, 195 24, 230 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="164" cy="30" r="5" fill="var(--background)" />
              <circle cx="164" cy="30" r="2" fill="var(--foreground)" />
              <circle cx="64" cy="52" r="2.5" fill="currentColor" opacity="0.5" />
              <circle cx="116" cy="32" r="2.5" fill="currentColor" opacity="0.5" />
            </svg>
            <div className="flex items-center justify-between text-[11px] text-background/60">
              <span>10:30</span>
              <span>11:15</span>
              <span>12:00</span>
              <span>13:30</span>
            </div>
          </div>
        )}
      />

      <BentoMediaCard
        className="md:col-span-2 lg:col-span-4 lg:row-span-2"
        title="Condition Mix"
        description="Current census grouped by patient acuity."
        badge="Live"
        stats={[
          { label: 'Stable', value: '14' },
          { label: 'Fair', value: '5' },
          { label: 'Critical', value: '1' },
        ]}
        media={(
          <div className="flex h-full w-full flex-col gap-4">
            {conditionRows.map((row) => (
              <div key={row.label}>
                <div className="mb-2 flex items-center justify-between text-xs text-background/75">
                  <span>{row.label}</span>
                  <span className="tabular-nums">{row.count}</span>
                </div>
                <div className="h-2 rounded-full bg-background/12">
                  <div
                    className={row.tone === 'critical' ? 'h-full rounded-full bg-destructive' : 'h-full rounded-full bg-background/80'}
                    style={{ width: `${row.width}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="mt-auto rounded-xl border border-background/15 bg-background/8 p-3">
              <p className="text-[11px] text-background/60">Updated 2 minutes ago</p>
              <p className="mt-1 text-sm font-medium text-background">No acute alerts in the last hour.</p>
            </div>
          </div>
        )}
      />

      <BentoMediaCard
        className="md:col-span-2 lg:col-span-8"
        title="Sessions"
        description="Interaction channel mix and activity intensity."
        badge="This Week"
        stats={[
          { label: 'In Clinic', value: '3h 45m' },
          { label: 'Video', value: '2h 00m' },
          { label: 'Chat', value: '0h 24m' },
        ]}
        media={(
          <div className="grid h-full w-full gap-4 md:grid-cols-[1.25fr_1fr]">
            <div className="space-y-3">
              {sessionRows.map((row) => (
                <div key={row.label}>
                  <div className="mb-2 flex items-center justify-between text-xs text-background/75">
                    <span>{row.label}</span>
                    <span className="tabular-nums">{row.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-background/10">
                    <div className="h-full rounded-full bg-background/80" style={{ width: `${row.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-between">
              <div className="grid grid-cols-7 gap-2">
                {sessionBars.map((height, index) => (
                  <div key={`${height}-${index}`} className="flex items-end">
                    <div
                      className="w-full rounded-md bg-background/75"
                      style={{ height: `${height}px` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-background/60">
                <span>M</span>
                <span>W</span>
                <span>F</span>
                <span>Su</span>
              </div>
            </div>
          </div>
        )}
      />
    </section>
  )
}
