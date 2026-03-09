'use client'

import { MapPin } from '@/components/icons/phosphor'

export default function FacilitiesMapPage() {
  return (
    <div className="p-8 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Location Map</h1>
        <p className="text-sm text-muted-foreground mt-1">View facility floor plans and job locations</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
        <div className="rounded-full bg-accent/10 p-4 mb-4">
          <MapPin className="h-10 w-10 text-accent" />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-2">Interactive Map Coming Soon</h2>
        <p className="text-sm text-muted-foreground max-w-md">
          Floor plans, real-time job locations, and navigation will be available here.
        </p>
      </div>
    </div>
  )
}
