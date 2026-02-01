'use client'

import { useState } from 'react'
import { useTenant } from '@/context/TenantContext'
import {
  GreetingHeader,
  TopHeader,
  PatientList,
  VisitDetails,
  patients,
} from '@/components/dashboard'
import type { Patient } from '@/components/dashboard'
import {
  PatientsCard,
  VisitsSummaryCard,
  ConditionCard,
  SessionsCard,
} from '@/components/dashboard/StatsCards'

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
      {/* Top Header with Search */}
      <TopHeader />

      {/* Greeting Header */}
      <GreetingHeader />

      {/* Stats Grid - 2x2 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <PatientsCard />
        <VisitsSummaryCard />
        <ConditionCard />
        <SessionsCard />
      </div>

      {/* Patient List + Visit Details */}
      <div className="grid gap-6 lg:grid-cols-2">
        <PatientList
          onSelectPatient={setSelectedPatient}
          selectedPatientId={selectedPatient?.id}
        />
        <VisitDetails patient={selectedPatient} />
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
