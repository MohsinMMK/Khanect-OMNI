import { createLazyFileRoute } from '@tanstack/react-router'
import { MapPin, Navigation, Building, WarningCircle } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/map')({
  component: FacilitiesMapPage,
})

function FacilitiesMapPage() {
  // Placeholder map component - interactive map would be implemented here
  return (
    <div className="p-6 space-y-6 h-full">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Facility Map</h1>
        <p className="text-muted-foreground mt-1">
          Interactive floor plan and location tracking
        </p>
      </div>

      <div className="rounded-xl border bg-card p-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-full max-w-2xl">
          {/* Placeholder Grid representing floor plan */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className={`aspect-square rounded-lg border-2 flex items-center justify-center ${
                  i === 5
                    ? 'border-red-400 bg-red-50'
                    : i === 10
                      ? 'border-orange-400 bg-orange-50'
                      : i === 3
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-dashed border-muted-foreground/25'
                }`}
              >
                {i === 5 && <WarningCircle className="h-6 w-6 text-red-500" weight="fill" />}
                {i === 10 && <Navigation className="h-6 w-6 text-orange-500" weight="fill" />}
                {i === 3 && <MapPin className="h-6 w-6 text-blue-500" weight="fill" />}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 justify-center">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-100 border border-red-400" />
              <span className="text-sm text-muted-foreground">Critical Alert</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-100 border border-orange-400" />
              <span className="text-sm text-muted-foreground">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-100 border border-blue-400" />
              <span className="text-sm text-muted-foreground">Staff Location</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded border-2 border-dashed border-muted-foreground/25" />
              <span className="text-sm text-muted-foreground">Available</span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">Interactive Map</h3>
          <p className="text-muted-foreground mt-2 max-w-md">
            Full interactive facility map with real-time staff locations,
            job markers, and navigation will be implemented here.
          </p>
        </div>
      </div>
    </div>
  )
}
