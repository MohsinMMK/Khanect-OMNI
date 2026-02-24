'use client'

import { BentoMediaCard } from './bento/BentoMediaCard'
import { PatientCensusCard } from './bento/DevicesDonutCard'
import type { CensusSlice } from './bento/types'

const censusSlices: CensusSlice[] = [
  { key: 'inpatient', label: 'Inpatient', value: 142, percent: 52.4, color: 'var(--chart-1)' },
  { key: 'outpatient', label: 'Outpatient', value: 87, percent: 32.1, color: 'var(--chart-2)' },
  { key: 'emergency', label: 'Emergency', value: 28, percent: 10.3, color: 'var(--chart-4)' },
  { key: 'icu', label: 'ICU', value: 14, percent: 5.2, color: 'var(--destructive)' },
]

const hourlyFlow = [
  { time: '8AM', opd: 8, ipd: 2 },
  { time: '9AM', opd: 22, ipd: 5 },
  { time: '10AM', opd: 30, ipd: 6 },
  { time: '11AM', opd: 36, ipd: 8 },
  { time: '12PM', opd: 28, ipd: 7 },
  { time: '1PM', opd: 18, ipd: 4 },
  { time: '2PM', opd: 24, ipd: 5 },
  { time: '3PM', opd: 20, ipd: 3 },
  { time: '4PM', opd: 12, ipd: 2 },
]

const acuityRows = [
  { label: 'Stable', count: 148, capacity: 200, color: 'bg-chart-1' },
  { label: 'Fair', count: 64, capacity: 200, color: 'bg-chart-2' },
  { label: 'Serious', count: 38, capacity: 200, color: 'bg-chart-4' },
  { label: 'Critical', count: 14, capacity: 200, color: 'bg-destructive' },
]

const bedOccupancy = [
  { ward: 'General', filled: 42, total: 50 },
  { ward: 'ICU', filled: 12, total: 14 },
  { ward: 'Emergency', filled: 18, total: 24 },
  { ward: 'Maternity', filled: 8, total: 12 },
]

const staffRoles = [
  { label: 'Doctors', onDuty: 18, total: 24, color: 'bg-chart-1' },
  { label: 'Nurses', onDuty: 42, total: 56, color: 'bg-chart-2' },
  { label: 'Technicians', onDuty: 12, total: 16, color: 'bg-chart-4' },
  { label: 'Admin', onDuty: 8, total: 10, color: 'bg-foreground/60' },
]

const weeklyActivity = [
  { day: 'M', doctors: 22, nurses: 48, techs: 14 },
  { day: 'T', doctors: 20, nurses: 52, techs: 15 },
  { day: 'W', doctors: 24, nurses: 50, techs: 16 },
  { day: 'T', doctors: 18, nurses: 46, techs: 12 },
  { day: 'F', doctors: 21, nurses: 54, techs: 14 },
  { day: 'S', doctors: 12, nurses: 38, techs: 8 },
  { day: 'S', doctors: 8, nurses: 30, techs: 6 },
]

export function StatsBentoCards() {
  return (
    <section className="mb-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:auto-rows-auto lg:grid-cols-12">
      <PatientCensusCard
        className="lg:col-span-4"
        slices={censusSlices}
        totalPatients={271}
      />

      <BentoMediaCard
        className="lg:col-span-4"
        title="OPD / IPD Flow"
        description="Hourly admission trend — OPD vs Inpatient."
        badge="Today"
        stats={[
          { label: 'OPD', value: '184' },
          { label: 'IPD', value: '42' },
          { label: 'Peak', value: '11 AM' },
        ]}
        media={(
          <div className="flex h-full w-full flex-col justify-between gap-2">
            {/* Legend */}
            <div className="flex items-center justify-center gap-4 text-[11px] text-foreground/60">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-foreground/75" />
                OPD
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-4/80" />
                IPD
              </span>
            </div>
            {/* Stacked bar chart — OPD + IPD per hour */}
            <div className="flex items-end gap-1.5 flex-1">
              {hourlyFlow.map((hour) => {
                const maxVal = 40
                const opdH = (hour.opd / maxVal) * 100
                const ipdH = (hour.ipd / maxVal) * 100
                return (
                  <div key={hour.time} className="flex flex-1 flex-col items-center gap-0.5">
                    <div className="w-full flex flex-col justify-end" style={{ height: '72px' }}>
                      <div
                        className="w-full rounded-t-sm bg-foreground/75"
                        style={{ height: `${opdH}%` }}
                      />
                      <div
                        className="w-full rounded-b-sm bg-chart-4/80"
                        style={{ height: `${ipdH}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            {/* Time labels */}
            <div className="grid text-center text-[10px] text-foreground/50" style={{ gridTemplateColumns: `repeat(${hourlyFlow.length}, 1fr)`, gap: '6px' }}>
              {hourlyFlow.map((h) => (
                <span key={h.time}>{h.time}</span>
              ))}
            </div>
          </div>
        )}
      />

      <BentoMediaCard
        className="md:col-span-2 lg:col-span-4 lg:row-span-2"
        title="Patient Acuity"
        description="Real-time severity & bed occupancy."
        badge="Live"
        stats={[
          { label: 'Stable', value: '148' },
          { label: 'Critical', value: '14' },
          { label: 'Beds', value: '80/100' },
        ]}
        media={(
          <div className="flex h-full w-full flex-col gap-4">
            {/* Acuity breakdown */}
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Triage Severity</p>
              {acuityRows.map((row) => (
                <div key={row.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs text-foreground/75">
                    <span>{row.label}</span>
                    <span className="tabular-nums font-medium">{row.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-background/12">
                    <div
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: `${(row.count / row.capacity) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Bed occupancy */}
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Bed Occupancy</p>
              <div className="grid grid-cols-2 gap-2">
                {bedOccupancy.map((ward) => {
                  const pct = Math.round((ward.filled / ward.total) * 100)
                  const isHigh = pct >= 85
                  return (
                    <div key={ward.ward} className="rounded-lg border border-border bg-muted/30 px-2.5 py-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-foreground/70">{ward.ward}</span>
                        <span className={`text-[11px] font-semibold tabular-nums ${isHigh ? 'text-destructive' : 'text-foreground'}`}>
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-background/12">
                        <div
                          className={`h-full rounded-full ${isHigh ? 'bg-destructive' : 'bg-foreground/60'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[10px] text-muted-foreground tabular-nums">{ward.filled}/{ward.total} beds</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Alert */}
            <div className="mt-auto rounded-xl border border-foreground/15 bg-foreground/8 p-3">
              <p className="text-[11px] text-foreground/60">Updated 2 minutes ago</p>
              <p className="mt-1 text-sm font-medium text-foreground">ICU at 86% — 2 beds remaining.</p>
            </div>
          </div>
        )}
      />

      <BentoMediaCard
        className="md:col-span-2 lg:col-span-8"
        title="Staff Activity"
        description="On-duty coverage and weekly staffing trend."
        badge="This Shift"
        stats={[
          { label: 'Doctors', value: '18/24' },
          { label: 'Nurses', value: '42/56' },
          { label: 'Coverage', value: '82%' },
        ]}
        media={(
          <div className="grid h-full w-full gap-4 md:grid-cols-[1.25fr_1fr]">
            {/* Shift coverage bars */}
            <div className="space-y-3">
              {staffRoles.map((role) => {
                const pct = Math.round((role.onDuty / role.total) * 100)
                return (
                  <div key={role.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-foreground/75">
                      <span>{role.label}</span>
                      <span className="tabular-nums font-medium">{role.onDuty}/{role.total}</span>
                    </div>
                    <div className="h-2 rounded-full bg-foreground/10">
                      <div className={`h-full rounded-full ${role.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
            {/* Weekly activity stacked bars */}
            <div className="flex flex-col justify-between">
              {/* Legend */}
              <div className="mb-2 flex items-center justify-center gap-3 text-[10px] text-foreground/50">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-chart-1/80" />Doctors</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-chart-2/70" />Nurses</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-chart-4/60" />Techs</span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {weeklyActivity.map((day, index) => {
                  const maxVal = 80
                  return (
                    <div key={`${day.day}-${index}`} className="flex flex-col items-end justify-end" style={{ height: '86px' }}>
                      <div
                        className="w-full rounded-t-sm bg-chart-1/80"
                        style={{ height: `${(day.doctors / maxVal) * 100}%` }}
                      />
                      <div
                        className="w-full bg-chart-2/70"
                        style={{ height: `${(day.nurses / maxVal) * 100}%` }}
                      />
                      <div
                        className="w-full rounded-b-sm bg-chart-4/60"
                        style={{ height: `${(day.techs / maxVal) * 100}%` }}
                      />
                    </div>
                  )
                })}
              </div>
              <div className="mt-2 grid grid-cols-7 gap-2 text-center text-[11px] text-foreground/60">
                {weeklyActivity.map((d, i) => (
                  <span key={`label-${d.day}-${i}`}>{d.day}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      />
    </section>
  )
}
