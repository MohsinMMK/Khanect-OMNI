'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const Toggle = ({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) => (
  <button
    type="button"
    onClick={onToggle}
    className={cn(
      'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
      enabled ? 'bg-primary' : 'bg-muted'
    )}
  >
    <span
      className={cn(
        'inline-block h-4 w-4 transform rounded-full border border-border bg-card transition-transform',
        enabled ? 'translate-x-6' : 'translate-x-1'
      )}
    />
  </button>
)

interface ToggleRowProps {
  title: string
  description: string
  enabled: boolean
  onToggle: () => void
  last?: boolean
}

const ToggleRow = ({ title, description, enabled, onToggle, last }: ToggleRowProps) => (
  <div className={cn('flex items-center justify-between py-4', !last && 'border-b border-border/50')}>
    <div>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
    <Toggle enabled={enabled} onToggle={onToggle} />
  </div>
)

export default function NotificationsTab() {
  const [toggles, setToggles] = useState({
    email: true,
    sms: false,
    push: true,
    patientUpdates: true,
    appointmentReminders: true,
    systemAnnouncements: false,
    billingAlerts: true,
  })

  const toggle = (key: keyof typeof toggles) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle>Communication Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <ToggleRow
            title="Email Notifications"
            description="Receive updates and alerts via email"
            enabled={toggles.email}
            onToggle={() => toggle('email')}
          />
          <ToggleRow
            title="SMS Alerts"
            description="Get text messages for urgent notifications"
            enabled={toggles.sms}
            onToggle={() => toggle('sms')}
          />
          <ToggleRow
            title="Push Notifications"
            description="Browser push notifications for real-time updates"
            enabled={toggles.push}
            onToggle={() => toggle('push')}
            last
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle>Activity Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <ToggleRow
            title="Patient Updates"
            description="Notifications when patient records are modified"
            enabled={toggles.patientUpdates}
            onToggle={() => toggle('patientUpdates')}
          />
          <ToggleRow
            title="Appointment Reminders"
            description="Reminders before scheduled appointments"
            enabled={toggles.appointmentReminders}
            onToggle={() => toggle('appointmentReminders')}
          />
          <ToggleRow
            title="System Announcements"
            description="Platform updates and maintenance notices"
            enabled={toggles.systemAnnouncements}
            onToggle={() => toggle('systemAnnouncements')}
          />
          <ToggleRow
            title="Billing Alerts"
            description="Payment and invoice notifications"
            enabled={toggles.billingAlerts}
            onToggle={() => toggle('billingAlerts')}
            last
          />
        </CardContent>
      </Card>
    </div>
  )
}
