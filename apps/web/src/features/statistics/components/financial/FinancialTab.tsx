'use client'

import { RevenueTrendChart } from './RevenueTrendChart'
import { BillingSummaryCard } from './BillingSummaryCard'
import { CostAnalysisChart } from './CostAnalysisChart'
import { InsuranceClaimsCard } from './InsuranceClaimsCard'

interface FinancialTabProps {
  dateRange: string
  department: string
}

export function FinancialTab({ dateRange: _dateRange, department: _department }: FinancialTabProps) {
  return (
    <div className="grid gap-5">
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <RevenueTrendChart />
        </div>
        <div className="lg:col-span-3">
          <BillingSummaryCard />
        </div>
      </div>
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <CostAnalysisChart />
        </div>
        <div className="lg:col-span-3">
          <InsuranceClaimsCard />
        </div>
      </div>
    </div>
  )
}
