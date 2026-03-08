import { WaitTimesCard } from './WaitTimesCard'
import {
  OperationsBedOccupancyPanel,
  OperationsDepartmentLoadPanel,
  OperationsPatientFlowPanel,
} from './OperationsChartPanels'

interface OperationsTabProps {
  dateRange: string
  department: string
}

export function OperationsTab({ dateRange: _dateRange, department: _department }: OperationsTabProps) {
  void _dateRange
  void _department

  return (
    <div className="grid gap-5">
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <OperationsBedOccupancyPanel />
        </div>
        <div className="lg:col-span-3">
          <OperationsPatientFlowPanel />
        </div>
      </div>
      <div className="grid lg:grid-cols-7 gap-5">
        <div className="lg:col-span-4">
          <OperationsDepartmentLoadPanel />
        </div>
        <div className="lg:col-span-3">
          <WaitTimesCard />
        </div>
      </div>
    </div>
  )
}
