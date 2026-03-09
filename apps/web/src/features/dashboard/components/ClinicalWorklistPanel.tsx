'use client'

import { useState } from 'react'
import { ChevronDown } from '@/components/icons/phosphor'
import { PatientList, patients, visitTypeConfig, type PriorityLevel } from './PatientList'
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
  const patientProfileHref = selectedPatient
    ? `${patientProfileBasePath}/${selectedPatient.id}`
    : undefined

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

        <div className="flex-1">
          <h2 className="text-lg font-semibold text-foreground">Visit details</h2>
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
            visitTypeColor={selectedPatient ? visitTypeConfig[selectedPatient.visitType]?.selectedBg : undefined}
            selectedIndex={selectedPatient ? patients.findIndex((patient) => patient.id === selectedPatient.id) : -1}
            totalPatients={patients.length}
            profileHref={patientProfileHref}
          />
        </div>
      </div>
    </div>
  )
}
