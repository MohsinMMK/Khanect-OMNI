'use client'

import { useTenant } from '@/features/auth/context/TenantContext'

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function GreetingHeader() {
  const { profile } = useTenant()
  const greeting = getGreeting()

  const displayName = profile?.full_name || 'Doctor'

  return (
    <div className="mb-6">
      <h1 className="text-3xl font-semibold text-foreground">
        {greeting}, {displayName}
      </h1>
      <p className="text-sm text-muted-foreground mt-2">
        Intelly wishes you a good and productive day. 45 patients waiting for your treatment today. You also have one live event in your calendar today.
      </p>
      <div className="flex justify-end mt-2">
        <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Show all ...
        </button>
      </div>
    </div>
  )
}
