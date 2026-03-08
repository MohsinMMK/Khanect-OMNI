import { KpiSummaryCards } from './KpiSummaryCards'
import {
  OverviewDepartmentOverviewPanel,
  OverviewKeyTrendPanel,
} from './OverviewChartPanels'

interface OverviewTabProps {
  dateRange: string
  department: string
}

export function OverviewTab({ dateRange: _dateRange, department: _department }: OverviewTabProps) {
  void _dateRange
  void _department

  return (
    <div className="grid gap-5">
      <KpiSummaryCards />
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <OverviewKeyTrendPanel />
        </div>
        <div className="lg:col-span-3">
          <OverviewDepartmentOverviewPanel />
        </div>
      </div>
    </div>
  )
}
