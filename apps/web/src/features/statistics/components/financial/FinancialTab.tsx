import { BillingSummaryCard } from './BillingSummaryCard'
import {
  FinancialCostAnalysisPanel,
  FinancialInsuranceClaimsPanel,
  FinancialRevenueTrendPanel,
} from './FinancialChartPanels'

interface FinancialTabProps {
  dateRange: string
  department: string
}

export function FinancialTab({ dateRange: _dateRange, department: _department }: FinancialTabProps) {
  void _dateRange
  void _department

  return (
    <div className="grid gap-5">
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <FinancialRevenueTrendPanel />
        </div>
        <div className="lg:col-span-3">
          <BillingSummaryCard />
        </div>
      </div>
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <FinancialCostAnalysisPanel />
        </div>
        <div className="lg:col-span-3">
          <FinancialInsuranceClaimsPanel />
        </div>
      </div>
    </div>
  )
}
