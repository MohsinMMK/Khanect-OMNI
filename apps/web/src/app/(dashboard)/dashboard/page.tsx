import { DashboardPageClient } from '@/features/dashboard/components'
import { StatsBentoCards } from '@/features/dashboard/components/StatsBentoCards'

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4">
      <StatsBentoCards />
      <DashboardPageClient />
    </div>
  )
}
