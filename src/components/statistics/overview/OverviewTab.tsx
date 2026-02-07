'use client'

import { KpiSummaryCards } from './KpiSummaryCards'
import { KeyTrendChart } from './KeyTrendChart'
import { DepartmentOverviewChart } from './DepartmentOverviewChart'

interface OverviewTabProps {
  dateRange: string
  department: string
}

export function OverviewTab({ dateRange: _dateRange, department: _department }: OverviewTabProps) {
  return (
    <div className="grid gap-5">
      <KpiSummaryCards />
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <KeyTrendChart />
        </div>
        <div className="lg:col-span-3">
          <DepartmentOverviewChart />
        </div>
      </div>
    </div>
  )
}
