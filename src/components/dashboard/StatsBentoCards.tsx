'use client'

import { BentoGrid, BentoCard } from '@/components/ui/bento-grid'
import { BarChart, Bar, ResponsiveContainer, XAxis, LineChart, Line, ReferenceDot } from 'recharts'

// Chart data for Patients card
const patientsChartData = [
  { time: '07:30', v1: 30, v2: 45, v3: 20 },
  { time: '08:00', v1: 40, v2: 55, v3: 25 },
  { time: '08:30', v1: 35, v2: 50, v3: 30 },
  { time: '09:00', v1: 45, v2: 60, v3: 35 },
  { time: '09:30', v1: 50, v2: 65, v3: 40 },
  { time: '10:00', v1: 55, v2: 70, v3: 45 },
  { time: '10:30', v1: 60, v2: 75, v3: 50 },
  { time: '11:00', v1: 65, v2: 80, v3: 55 },
  { time: '11:30', v1: 70, v2: 85, v3: 60 },
  { time: '12:00', v1: 75, v2: 90, v3: 65 },
]

// Chart data for Visits card
const visitData = [
  { time: '10:30', visits: 20 },
  { time: '11:00', visits: 25 },
  { time: '11:30', visits: 22 },
  { time: '12:00', visits: 35 },
  { time: '12:30', visits: 30 },
  { time: '13:00', visits: 28 },
  { time: '13:30', visits: 32 },
]

// Patients Card Content
function PatientsContent() {
  const ageGroups = [
    { count: 14, label: '22-32 Y.O' },
    { count: 5, label: '32-45 Y.O' },
    { count: 2, label: '45+ Y.O' },
  ]

  return (
    <div className="h-full flex flex-col p-5">
      <h3 className="text-lg font-semibold text-foreground mb-4">Patients:</h3>

      {/* Age Group Stats */}
      <div className="flex gap-6 mb-4">
        {ageGroups.map((group, idx) => (
          <div key={idx}>
            <p className="text-lg font-bold text-foreground">
              {group.count} <span className="font-normal text-sm">pers</span>
            </p>
            <p className="text-xs text-foreground/60">{group.label}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="flex-1 min-h-[80px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={patientsChartData} barGap={1}>
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 9, fill: '#1c1c1c80' }}
              interval="preserveStartEnd"
            />
            <Bar dataKey="v1" fill="#1c1c1c" radius={[2, 2, 0, 0]} barSize={4} />
            <Bar dataKey="v2" fill="#1c1c1c" radius={[2, 2, 0, 0]} barSize={4} />
            <Bar dataKey="v3" fill="#1c1c1c" radius={[2, 2, 0, 0]} barSize={4} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Decorative Shapes */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#e6c85a] opacity-60" />
      <div className="absolute -right-2 top-4 w-16 h-16 rounded-full bg-[#e6c85a] opacity-40" />
    </div>
  )
}

// Visits Summary Card Content
function VisitsContent() {
  const stats = [
    { value: '24 min', label: 'AVERAGE' },
    { value: '15 min', label: 'MINIMUM' },
    { value: '01:30 h', label: 'MAXIMUM' },
  ]

  return (
    <div className="h-full flex flex-col p-5">
      <h3 className="text-lg font-semibold text-foreground mb-4">Visits summary:</h3>

      {/* Time Stats */}
      <div className="flex gap-6 mb-4">
        {stats.map((stat, idx) => (
          <div key={idx}>
            <p className="text-lg font-bold text-foreground">{stat.value}</p>
            <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Line Chart */}
      <div className="flex-1 min-h-[80px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={visitData}>
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 9, fill: '#1c1c1c80' }}
            />
            <Line
              type="monotone"
              dataKey="visits"
              stroke="#1c1c1c"
              strokeWidth={2}
              dot={false}
            />
            <ReferenceDot x="12:00" y={35} r={6} fill="#1c1c1c" stroke="none" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Decorative Heart Shape */}
      <div className="absolute right-4 top-4 text-[#e8a0c4] opacity-60">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </div>
    </div>
  )
}

// Condition Card Content
function ConditionContent() {
  const conditions = [
    { count: 14, label: 'STABLE' },
    { count: 5, label: 'FAIR' },
    { count: 1, label: 'CRITICAL' },
  ]

  return (
    <div className="h-full flex flex-col p-5">
      <h3 className="text-lg font-semibold text-foreground mb-4">By condition:</h3>

      {/* Condition Stats */}
      <div className="flex gap-6">
        {conditions.map((condition, idx) => (
          <div key={idx}>
            <p className="text-lg font-bold text-foreground">
              {condition.count} <span className="font-normal text-sm">pers</span>
            </p>
            <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{condition.label}</p>
          </div>
        ))}
      </div>

      {/* Decorative Shapes */}
      <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-[#889a56] opacity-50" />
      <div className="absolute right-8 bottom-2 w-12 h-12 rounded-full bg-[#889a56] opacity-30" />
      <div className="absolute right-2 top-12 w-8 h-8 rounded-full bg-[#889a56] opacity-40" />
    </div>
  )
}

// Sessions Card Content
function SessionsContent() {
  const sessions = [
    { time: '03:45 h', label: 'IN CLINIC' },
    { time: '02:00 min', label: 'VIDEO CALLS' },
    { time: '00:24 min', label: 'IN CHAT' },
  ]

  return (
    <div className="h-full flex flex-col p-5">
      <h3 className="text-lg font-semibold text-foreground mb-4">Sessions:</h3>

      {/* Session Stats */}
      <div className="flex gap-5">
        {sessions.map((session, idx) => (
          <div key={idx}>
            <p className="text-lg font-bold text-foreground">{session.time}</p>
            <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{session.label}</p>
          </div>
        ))}
      </div>

      {/* Decorative Star Shapes */}
      <div className="absolute right-4 bottom-2 text-[#9ab5d4] opacity-60">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2Z"/>
        </svg>
      </div>
      <div className="absolute right-16 top-8 text-[#9ab5d4] opacity-40">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2Z"/>
        </svg>
      </div>
    </div>
  )
}

// Feature definitions for the bento grid
// Layout: small, big, big, small
const features = [
  {
    name: 'patients',
    background: <PatientsContent />,
    colorVariant: 'yellow' as const,
    className: 'lg:col-span-2 lg:row-span-2',
  },
  {
    name: 'visits',
    background: <VisitsContent />,
    colorVariant: 'pink' as const,
    className: 'lg:col-span-4 lg:row-span-2',
  },
  {
    name: 'condition',
    background: <ConditionContent />,
    colorVariant: 'sage' as const,
    className: 'lg:col-span-3 h-32',
  },
  {
    name: 'sessions',
    background: <SessionsContent />,
    colorVariant: 'sky' as const,
    className: 'lg:col-span-3 h-32',
  },
]

export function StatsBentoCards() {
  return (
    <BentoGrid className="mb-6">
      {features.map((feature) => (
        <BentoCard key={feature.name} {...feature} />
      ))}
    </BentoGrid>
  )
}
