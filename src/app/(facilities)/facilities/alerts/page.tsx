'use client'

import { useState } from 'react'
import { PriorityAlert } from '@/features/dashboard/components/facilities/PriorityAlert'
import { Info } from 'lucide-react'

const INITIAL_ALERTS = [
  { id: '1', title: 'URGENT: Water Leak Detected', message: 'Maintenance team needed immediately at Ward 5, Room 512. Water leak from ceiling affecting patient area. Shut-off valve location: Utility Room 5B.' },
  { id: '2', title: 'Security Alert: Unauthorized Access', message: 'Badge reader at Pharmacy Storage B flagged an unrecognized entry attempt at 2:34 PM. Security team dispatched.' },
  { id: '3', title: 'Elevator 3 Out of Service', message: 'Elevator 3 (East Wing) has been taken offline for emergency repair. Expected back online by 6:00 PM. Route patients via Elevator 1 or 2.' },
]

export default function FacilitiesAlertsPage() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)

  const handleDismiss = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Alerts</h1>
        <p className="text-sm text-muted-foreground mt-1">Priority notifications and broadcasts</p>
      </div>

      <div className="space-y-2">
        {alerts.map((alert) => (
          <PriorityAlert
            key={alert.id}
            title={alert.title}
            message={alert.message}
            onDismiss={() => handleDismiss(alert.id)}
          />
        ))}

        {alerts.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
            <Info className="h-10 w-10 text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold text-foreground mb-2">All Clear</h2>
            <p className="text-sm text-muted-foreground">No active alerts at this time.</p>
          </div>
        )}
      </div>
    </div>
  )
}
