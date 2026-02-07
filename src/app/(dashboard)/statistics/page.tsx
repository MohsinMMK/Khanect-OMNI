'use client'

import { useState } from 'react'
import { StatisticsHeader } from '@/components/statistics/StatisticsHeader'
import { StatisticsTabs } from '@/components/statistics/StatisticsTabs'
import { OverviewTab } from '@/components/statistics/overview/OverviewTab'
import { OperationsTab } from '@/components/statistics/operations/OperationsTab'
import { FinancialTab } from '@/components/statistics/financial/FinancialTab'
import { ClinicalTab } from '@/components/statistics/clinical/ClinicalTab'

export default function StatisticsPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'operations' | 'financial' | 'clinical'>('overview')
  const [dateRange, setDateRange] = useState('30d')
  const [department, setDepartment] = useState('all')

  return (
    <div className="space-y-6">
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
