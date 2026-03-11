import { BentoMediaCard } from './bento/BentoMediaCard'
import { PatientCensusCard } from './bento/DevicesDonutCard'
import type { CensusSlice } from './bento/types'

/* ── Patient Census (donut hero) ── */
const censusSlices: CensusSlice[] = [
  { key: 'inpatient', label: 'Inpatient', value: 142, percent: 52.4, color: 'var(--chart-1)' },
  { key: 'outpatient', label: 'Outpatient', value: 87, percent: 32.1, color: 'var(--chart-2)' },
  { key: 'emergency', label: 'Emergency', value: 28, percent: 10.3, color: 'var(--chart-4)' },
  { key: 'icu', label: 'ICU', value: 14, percent: 5.2, color: 'var(--destructive)' },
]

/* ── Today's Appointments by hour ── */
const appointmentSlots = [
  { time: '8AM', count: 6 },
  { time: '9AM', count: 14 },
  { time: '10AM', count: 22 },
  { time: '11AM', count: 28 },
  { time: '12PM', count: 18 },
  { time: '1PM', count: 10 },
  { time: '2PM', count: 20 },
  { time: '3PM', count: 16 },
  { time: '4PM', count: 8 },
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

/* ── Bed occupancy ── */
const bedOccupancy = [
  { ward: 'General', filled: 42, total: 50 },
  { ward: 'ICU', filled: 12, total: 14 },
  { ward: 'Emergency', filled: 18, total: 24 },
  { ward: 'Maternity', filled: 8, total: 12 },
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
  const peakHour = appointmentSlots.reduce((max, s) => (s.count > max.count ? s : max), appointmentSlots[0])
  const totalAppts = appointmentSlots.reduce((s, a) => s + a.count, 0)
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

      {/* ── Appointments ── */}
      <BentoMediaCard
        className="md:col-span-1"
        title="Today's Appointments"
        description="Hourly booking distribution."
        badge="Today"
        stats={[
          { label: 'Total', value: String(totalAppts) },
          { label: 'Completed', value: '68' },
          { label: 'Peak', value: peakHour.time },
        ]}
        media={(
          <div className="flex h-full w-full flex-col justify-between gap-2">
            <div className="flex items-end gap-1.5 flex-1">
              {appointmentSlots.map((slot) => {
                const h = (slot.count / 30) * 100
                return (
                  <div key={slot.time} className="flex flex-1 flex-col items-center">
                    <div className="w-full flex flex-col justify-end" style={{ height: '72px' }}>
                      <div
                        className="w-full rounded-sm bg-chart-1/85"
                        style={{ height: `${Math.min(h, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            <div
              className="grid text-center text-[10px] text-foreground/50"
              style={{ gridTemplateColumns: `repeat(${appointmentSlots.length}, 1fr)`, gap: '6px' }}
            >
              {appointmentSlots.map((s) => (
                <span key={s.time}>{s.time}</span>
              ))}
            </div>
          </div>
        )}
      />

      {/* ── Patient Census ── */}
      <PatientCensusCard
        className="md:col-span-1"
        slices={censusSlices}
        totalPatients={271}
      />

      {/* ── Bed Occupancy ── */}
      <BentoMediaCard
        className="md:col-span-1"
        title="Bed Occupancy"
        description="Ward-level availability."
        badge="Live"
        stats={[
          { label: 'Filled', value: '80' },
          { label: 'Available', value: '20' },
        ]}
        media={(
          <div className="flex h-full w-full flex-col gap-2.5">
            {bedOccupancy.map((ward) => {
              const pct = Math.round((ward.filled / ward.total) * 100)
              const isHigh = pct >= 85
              return (
                <div key={ward.ward}>
                  <div className="mb-1 flex items-center justify-between text-xs text-foreground/75">
                    <span>{ward.ward}</span>
                    <span className={`tabular-nums font-medium ${isHigh ? 'text-destructive' : ''}`}>
                      {ward.filled}/{ward.total}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-background/12">
                    <div
                      className={`h-full rounded-full ${isHigh ? 'bg-destructive' : 'bg-chart-3/65'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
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
    </section>
  )
}
