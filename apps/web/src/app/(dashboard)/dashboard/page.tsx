import { DashboardPageClient } from '@/features/dashboard/components'
import { StatsBentoCards } from '@/features/dashboard/components/StatsBentoCards'

export default function DashboardPage() {
  return (
    <div>
      <StatsBentoCards />
      <DashboardPageClient />
    </div>
  )
}
