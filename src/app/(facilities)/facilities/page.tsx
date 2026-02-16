
"use client"

import { JobStream } from "@/features/dashboard/components/facilities/JobStream"
import { PriorityAlert } from "@/features/dashboard/components/facilities/PriorityAlert"

export default function FacilitiesPage() {
  return (
    <div className="space-y-6">
        <header className="flex items-center justify-between pb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              My Job Queue
            </h1>
            <p className="text-muted-foreground mt-1">
              You have <span className="font-semibold text-accent">3 priority jobs</span> pending.
            </p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-2xl font-mono font-bold text-foreground">11:32 AM</p>
            <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium">Shift A</p>
          </div>
        </header>

        {/* Priority Alert Widget */}
        <div className="w-full">
            <PriorityAlert 
              title="Urgent: Spill Hazard" 
              message="Chemical spill reported in Lab 3. Hazmat kit required immediately." 
              onDismiss={() => {}}
            />
        </div>

        {/* Main Job Stream */}
        <div className="flex flex-col gap-4">
             <JobStream />
        </div>
    </div>
  )
}
