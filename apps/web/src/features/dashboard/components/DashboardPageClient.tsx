'use client'

import { useCallback, useState } from 'react'
import { ChevronDown } from '@/components/icons/phosphor'
import { useTenant } from '@/features/auth/context/TenantContext'
import { GreetingHeader } from './GreetingHeader'
import { PatientList, patients, visitTypeConfig, type PriorityLevel } from './PatientList'
import { VisitDetails, type Patient } from './VisitDetails'

export function DashboardPageClient() {
  const { profile, isLoading } = useTenant()
  const [selectedPatient, setSelectedPatient] = useState<(Patient & { priority: PriorityLevel }) | null>(
    patients[0],
  )
  const handleSelectPatient = useCallback((patient: Patient & { priority: PriorityLevel }) => {
    setSelectedPatient(patient)
  }, [])

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      <GreetingHeader />

      <div className="mt-6">
        <div className="rounded-3xl border border-border bg-card p-12 shadow-soft">
          <div className="mb-4 flex items-center gap-8">
            <div className="flex flex-1 items-center gap-4">
              <h3 className="text-lg font-semibold text-foreground">Patient&apos;s list</h3>
              <button className="flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-foreground/20">
                Today
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground">Visit details</h3>
            </div>
          </div>

          <div className="flex h-[488px] flex-col lg:flex-row">
            <div className="relative z-10 flex-1 overflow-x-visible overflow-y-auto scrollbar-hide">
              <PatientList
                onSelectPatient={handleSelectPatient}
                selectedPatientId={selectedPatient?.id}
              />
            </div>

            <div className="h-full flex-1">
              <VisitDetails
                patient={selectedPatient}
                visitTypeColor={selectedPatient ? visitTypeConfig[selectedPatient.visitType]?.selectedBg : undefined}
                selectedIndex={selectedPatient ? patients.findIndex((patient) => patient.id === selectedPatient.id) : -1}
                totalPatients={patients.length}
              />
            </div>
          </div>
        </div>
      </div>

      {profile?.is_super_admin && (
        <div className="mt-6 rounded-lg bg-accent-pink/20 p-4">
          <span className="text-sm font-medium">Super Admin Access</span>
        </div>
      )}
    </div>
  )
}
