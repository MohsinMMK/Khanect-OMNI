import { DashboardPageClient } from '@/features/dashboard/components'
import { StatsBentoCards } from '@/features/dashboard/components/StatsBentoCards'

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Admin Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">Real-time hospital operations at a glance.</p>
      </div>
      <StatsBentoCards />
      <DashboardPageClient />
    </div>
  )
}
