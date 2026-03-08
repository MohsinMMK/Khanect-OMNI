import { PatientOutcomesCard } from './PatientOutcomesCard'
import {
  ClinicalDiagnosisTrendsPanel,
  ClinicalReadmissionPanel,
  ClinicalTreatmentSuccessPanel,
} from './ClinicalChartPanels'

interface ClinicalTabProps {
  dateRange: string
  department: string
}

export function ClinicalTab({ dateRange: _dateRange, department: _department }: ClinicalTabProps) {
  void _dateRange
  void _department

  return (
    <div className="grid gap-5">
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <ClinicalReadmissionPanel />
        </div>
        <div className="lg:col-span-3">
          <PatientOutcomesCard />
        </div>
      </div>
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <ClinicalDiagnosisTrendsPanel />
        </div>
        <div className="lg:col-span-3">
          <ClinicalTreatmentSuccessPanel />
        </div>
      </div>
    </div>
  )
}
