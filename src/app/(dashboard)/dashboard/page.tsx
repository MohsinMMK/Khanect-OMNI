'use client'

import { useState } from 'react'
import { useTenant } from '@/context/TenantContext'
import {
  GreetingHeader,
  PatientList,
  VisitDetails,
  patients,
  visitTypeConfig,
} from '@/components/dashboard'
import type { Patient } from '@/components/dashboard'
import { StatsBentoCards } from '@/components/dashboard/StatsBentoCards'
import { ChevronDown } from 'lucide-react'

export default function DashboardPage() {
  const { profile, isLoading } = useTenant()
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(patients[0])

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

      {/* Patient List + Visit Details - Combined Section */}
      <div className="mt-12">
        {/* Shared Header Row */}
        <div className="flex items-center gap-8 mb-4">
          {/* Left: Patient's list title + Today dropdown */}
          <div className="flex items-center gap-4 flex-1">
            <h3 className="text-lg font-semibold text-foreground">Patient&apos;s list</h3>
            <button className="flex items-center gap-1 px-3 py-1.5 bg-cream-dark rounded-full text-sm text-foreground hover:bg-cream transition-colors">
              Today
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
          
          {/* Right: Visit details title */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">Visit details</h3>
          </div>
        </div>

        {/* Content Grid - Connected Layout */}
        <div className="flex flex-col lg:flex-row items-stretch">
          {/* Patient List */}
          <div className="relative z-10 flex-1 overflow-visible">
            <PatientList
              onSelectPatient={setSelectedPatient}
              selectedPatientId={selectedPatient?.id}
            />
          </div>

          {/* Visit Details */}
          <div className="flex-1">
            <VisitDetails
              patient={selectedPatient}
              visitTypeColor={selectedPatient ? visitTypeConfig[selectedPatient.visitType]?.selectedBg : undefined}
            />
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
