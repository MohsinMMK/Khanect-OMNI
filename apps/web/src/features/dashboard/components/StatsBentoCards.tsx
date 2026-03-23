import { BentoMediaCard } from './bento/BentoMediaCard'
import { MonthlyOverviewChart } from './bento/MonthlyOverviewChart'
import { PatientCensusCard } from './bento/DevicesDonutCard'
import type { CensusSlice } from './bento/types'

/* ── Patient Census (donut hero) ── */
const censusSlices: CensusSlice[] = [
  { key: 'inpatient', label: 'Inpatient', value: 142, percent: 52.4, color: 'var(--chart-1)' },
  { key: 'outpatient', label: 'Outpatient', value: 87, percent: 32.1, color: 'var(--chart-2)' },
  { key: 'emergency', label: 'Emergency', value: 28, percent: 10.3, color: 'var(--chart-4)' },
  { key: 'icu', label: 'ICU', value: 14, percent: 5.2, color: 'var(--destructive)' },
]

/* ── Revenue snapshot ── */
const revenueStreams = [
  { label: 'Consultations (OPD/IPD)', amount: 184000, color: 'bg-chart-1/85' },
  { label: 'Surgeries & Procedures', amount: 312000, color: 'bg-chart-2/75' },
  { label: 'Pharmacy & Dispensary', amount: 96000, color: 'bg-chart-4/70' },
  { label: 'Lab & Diagnostics', amount: 128000, color: 'bg-chart-3/65' },
  { label: 'Radiology & Imaging', amount: 74000, color: 'bg-chart-1/70' },
  { label: 'Room & Bed Charges', amount: 156000, color: 'bg-chart-2/60' },
  { label: 'Emergency Services', amount: 62000, color: 'bg-destructive/70' },
  { label: 'Physiotherapy & Rehab', amount: 38000, color: 'bg-chart-4/55' },
]

/* ── Staff on duty ── */
const staffShift = [
  { role: 'Doctors', onDuty: 18, total: 24 },
  { role: 'Nurses', onDuty: 42, total: 56 },
  { role: 'Technicians', onDuty: 12, total: 16 },
]

function formatINR(amount: number) {
  if (amount >= 100000) return `${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `${(amount / 1000).toFixed(0)}K`
  return amount.toLocaleString('en-IN')
}

export function StatsBentoCards() {
  const totalRevenue = revenueStreams.reduce((s, r) => s + r.amount, 0)
  const totalStaff = staffShift.reduce((s, r) => s + r.onDuty, 0)
  const totalStaffCap = staffShift.reduce((s, r) => s + r.total, 0)

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* ── Revenue (tall left) ── */}
      <BentoMediaCard
        className="md:col-span-1 lg:row-span-2"
        title="Revenue Today"
        description="Billing by department."
        badge={formatINR(totalRevenue)}
        stats={[
          { label: 'Surgeries', value: formatINR(revenueStreams[1].amount) },
          { label: 'Consult', value: formatINR(revenueStreams[0].amount) },
          { label: 'Rooms', value: formatINR(revenueStreams[5].amount) },
        ]}
        media={(
          <div className="flex h-full w-full flex-col gap-2.5">
            {revenueStreams.map((stream) => {
              const pct = Math.round((stream.amount / totalRevenue) * 100)
              return (
                <div key={stream.label}>
                  <div className="mb-1 flex items-center justify-between text-xs text-foreground/75">
                    <span>{stream.label}</span>
                    <span className="tabular-nums font-medium">{formatINR(stream.amount)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-background/12">
                    <div
                      className={`h-full rounded-full ${stream.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      />

      {/* ── Patient Census ── */}
      <PatientCensusCard
        className="md:col-span-1"
        slices={censusSlices}
        totalPatients={271}
      />

      {/* ── Staff On Duty ── */}
      <BentoMediaCard
        className="md:col-span-1"
        title="Staff On Duty"
        description="Current shift coverage."
        badge="This Shift"
        stats={[
          { label: 'On Duty', value: String(totalStaff) },
          { label: 'Capacity', value: String(totalStaffCap) },
          { label: 'Coverage', value: `${Math.round((totalStaff / totalStaffCap) * 100)}%` },
        ]}
        media={(
          <div className="flex h-full w-full flex-col gap-2.5">
            {staffShift.map((s) => {
              const pct = Math.round((s.onDuty / s.total) * 100)
              return (
                <div key={s.role}>
                  <div className="mb-1 flex items-center justify-between text-xs text-foreground/75">
                    <span>{s.role}</span>
                    <span className="tabular-nums font-medium">{s.onDuty}/{s.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-background/12">
                    <div
                      className="h-full rounded-full bg-chart-2/75"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      />

      {/* ── Monthly Overview (bottom row, spans 2 cols) ── */}
      <MonthlyOverviewChart className="md:col-span-2" />
    </section>
  )
}
