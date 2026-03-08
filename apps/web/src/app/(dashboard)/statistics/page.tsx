'use client'

import { useState } from 'react'
import { StatisticsHeader } from '@/features/statistics/components/StatisticsHeader'
import { StatisticsTabs } from '@/features/statistics/components/StatisticsTabs'
import { OverviewTab } from '@/features/statistics/components/overview/OverviewTab'
import { OperationsTab } from '@/features/statistics/components/operations/OperationsTab'
import { FinancialTab } from '@/features/statistics/components/financial/FinancialTab'
import { ClinicalTab } from '@/features/statistics/components/clinical/ClinicalTab'
import type {
  StatisticsDateRangeKey,
  StatisticsTabKey,
} from '@/features/statistics/lib/statistics-route-state'

export default function StatisticsPage() {
  const [activeTab, setActiveTab] = useState<StatisticsTabKey>('overview')
  const [dateRange, setDateRange] = useState<StatisticsDateRangeKey>('30d')
  const [department, setDepartment] = useState('all')

  return (
    <div className="app-layout-gap-x space-y-6">
      <StatisticsHeader
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        department={department}
        onDepartmentChange={setDepartment}
      />
      <StatisticsTabs activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === 'overview' && <OverviewTab dateRange={dateRange} department={department} />}
      {activeTab === 'operations' && <OperationsTab dateRange={dateRange} department={department} />}
      {activeTab === 'financial' && <FinancialTab dateRange={dateRange} department={department} />}
      {activeTab === 'clinical' && <ClinicalTab dateRange={dateRange} department={department} />}
    </div>
  )
}
