'use client'

import { ReadmissionChart } from './ReadmissionChart'
import { PatientOutcomesCard } from './PatientOutcomesCard'
import { DiagnosisTrendsChart } from './DiagnosisTrendsChart'
import { TreatmentSuccessCard } from './TreatmentSuccessCard'

interface ClinicalTabProps {
  dateRange: string
  department: string
}

export function ClinicalTab({ dateRange: _dateRange, department: _department }: ClinicalTabProps) {
  return (
    <div className="grid gap-5">
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <ReadmissionChart />
        </div>
        <div className="lg:col-span-3">
          <PatientOutcomesCard />
        </div>
      </div>
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <DiagnosisTrendsChart />
        </div>
        <div className="lg:col-span-3">
          <TreatmentSuccessCard />
        </div>
      </div>
    </div>
  )
}
