'use client'

import { useState } from 'react'
import { ChevronDown, Sparkles } from '@/components/icons/phosphor'
import { useRightSidebarDrawer } from '@/components/shared/layout/RightSidebarDrawer'
import { PatientList, patients, type PriorityLevel } from './PatientList'
import { VisitDetails, type Patient } from './VisitDetails'

interface ClinicalWorklistPanelProps {
  patientProfileBasePath?: string
}

export function ClinicalWorklistPanel({
  patientProfileBasePath = '/patients',
}: ClinicalWorklistPanelProps) {
  const [selectedPatient, setSelectedPatient] = useState<(Patient & { priority: PriorityLevel }) | null>(
    patients[0],
  )
  const { openClinicalCopilot } = useRightSidebarDrawer()
  const patientProfileHref = selectedPatient
    ? `${patientProfileBasePath}/${selectedPatient.id}`
    : undefined

  const handleOpenClinicalCopilot = () => {
    if (!selectedPatient) {
      return
    }

    openClinicalCopilot({
      source: 'worklist',
      patientId: selectedPatient.patientId,
      patientName: selectedPatient.name,
      visitLabel: `${selectedPatient.visitType} - ${selectedPatient.time}`,
      priority: selectedPatient.priority,
      conditions: selectedPatient.conditions,
      profileHref: patientProfileHref,
      summary: `Review ${selectedPatient.name}'s active worklist context, current conditions, and visit timing before responding in the provider workspace.`,
    })
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-soft lg:p-8">
      <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
        <div className="flex flex-1 items-center gap-4">
          <h2 className="text-lg font-semibold text-foreground">Patient&apos;s list</h2>
          <button
            type="button"
            className="flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-foreground/20"
          >
            Today
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-foreground">Visit details</h2>
          <button
            type="button"
            onClick={handleOpenClinicalCopilot}
            disabled={!selectedPatient}
            aria-label={selectedPatient ? `Open clinical copilot for ${selectedPatient.name}` : 'Open clinical copilot'}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            Open clinical copilot
          </button>
        </div>
      </div>

      <div className="flex h-[488px] flex-col lg:flex-row">
        <div className="relative z-10 flex-1 overflow-x-visible overflow-y-auto scrollbar-hide">
          <PatientList
            onSelectPatient={setSelectedPatient}
            selectedPatientId={selectedPatient?.id}
          />
        </div>

        <div className="h-full flex-1">
          <VisitDetails
            patient={selectedPatient}
            selectedIndex={selectedPatient ? patients.findIndex((patient) => patient.id === selectedPatient.id) : -1}
            totalPatients={patients.length}
            profileHref={patientProfileHref}
          />
        </div>
      </div>
    </div>
  )
}
