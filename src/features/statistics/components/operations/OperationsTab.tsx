'use client'

import { BedOccupancyChart } from './BedOccupancyChart'
import { PatientFlowCard } from './PatientFlowCard'
import { DepartmentLoadChart } from './DepartmentLoadChart'
import { WaitTimesCard } from './WaitTimesCard'

interface OperationsTabProps {
  dateRange: string
  department: string
}

export function OperationsTab({ dateRange: _dateRange, department: _department }: OperationsTabProps) {
  return (
    <div className="grid gap-5">
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <BedOccupancyChart />
        </div>
        <div className="lg:col-span-3">
          <PatientFlowCard />
        </div>
      </div>
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <DepartmentLoadChart />
        </div>
        <div className="lg:col-span-3">
          <WaitTimesCard />
        </div>
      </div>
    </div>
  )
}
