'use client'

import { useState } from 'react'
import { useTenant } from '@/features/auth/context/TenantContext'
import {
  GreetingHeader,
  PatientList,
  VisitDetails,
  patients,
  visitTypeConfig,
} from '@/features/dashboard/components'
import type { Patient } from '@/features/dashboard/components'
import type { PriorityLevel } from '@/features/dashboard/components/PatientList'
import { StatsBentoCards } from '@/features/dashboard/components/StatsBentoCards'
import { ChevronDown } from '@/components/icons/phosphor'

export default function DashboardPage() {
  const { profile, isLoading } = useTenant()
  const [selectedPatient, setSelectedPatient] = useState<(Patient & { priority: PriorityLevel }) | null>(patients[0])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Greeting Header */}
      <GreetingHeader />

      {/* Stats BentoGrid */}
      <StatsBentoCards />

      {/* Patient List + Visit Details - Unified Card */}
      <div className="mt-6">
        <div className="bg-card rounded-3xl border border-border shadow-soft p-12">
          {/* Shared Header Row */}
          <div className="flex items-center gap-8 mb-4">
            {/* Left: Patient's list title + Today dropdown */}
            <div className="flex items-center gap-4 flex-1">
              <h3 className="text-lg font-semibold text-foreground">Patient&apos;s list</h3>
              <button className="flex items-center gap-1 px-3 py-2 bg-card border border-border rounded-lg text-sm text-muted-foreground hover:border-foreground/20 transition-colors">
                Today
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            {/* Right: Visit details title */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground">Visit details</h3>
            </div>
          </div>

          {/* Content Grid - Connected Layout (fixed to 6 patient cards height) */}
          <div className="flex flex-col lg:flex-row h-[488px]">
            {/* Patient List */}
            <div className="relative z-10 flex-1 overflow-y-auto overflow-x-visible scrollbar-hide">
              <PatientList
                onSelectPatient={setSelectedPatient}
                selectedPatientId={selectedPatient?.id}
              />
            </div>

            {/* Visit Details - fixed height matching 6 cards */}
            <div className="flex-1 h-full">
              <VisitDetails
                patient={selectedPatient}
                visitTypeColor={selectedPatient ? visitTypeConfig[selectedPatient.visitType]?.selectedBg : undefined}
                selectedIndex={selectedPatient ? patients.findIndex(p => p.id === selectedPatient.id) : -1}
                totalPatients={patients.length}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Super Admin Badge */}
      {profile?.is_super_admin && (
        <div className="mt-6 p-4 bg-accent-pink/20 rounded-lg">
          <span className="text-sm font-medium">Super Admin Access</span>
        </div>
      )}
    </div>
  )
}
