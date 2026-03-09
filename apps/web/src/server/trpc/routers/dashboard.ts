import { getDashboardControlTowerData } from '@/features/dashboard/lib/dashboard-control-tower'
import { router, tenantProcedure } from '@/server/trpc/trpc'

export const dashboardRouter = router({
  controlTower: tenantProcedure.query(async () => {
    return await getDashboardControlTowerData()
  }),
})
