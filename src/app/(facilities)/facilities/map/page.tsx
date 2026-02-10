'use client'

import { MapPin } from 'lucide-react'

export default function FacilitiesMapPage() {
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-100">Location Map</h1>
        <p className="text-sm text-neutral-400 mt-1">View facility floor plans and job locations</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-700 bg-neutral-800/30 p-16 text-center">
        <div className="rounded-full bg-emerald-500/10 p-4 mb-4">
          <MapPin className="h-10 w-10 text-emerald-400" />
        </div>
        <h2 className="text-lg font-semibold text-neutral-200 mb-2">Interactive Map Coming Soon</h2>
        <p className="text-sm text-neutral-400 max-w-md">
          Floor plans, real-time job locations, and navigation will be available here.
        </p>
      </div>
    </div>
  )
}
