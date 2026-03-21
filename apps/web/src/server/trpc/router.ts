import { dashboardRouter } from './routers/dashboard'
import { abdmRouter } from './routers/abdm'
import { mobileRouter } from './routers/mobile'
import { scheduleRouter } from './routers/schedule'
import { complianceRouter } from './routers/compliance'
import { platformRouter } from './routers/platform'
import { router } from './trpc'

export const appRouter = router({
  dashboard: dashboardRouter,
  schedule: scheduleRouter,
  mobile: mobileRouter,
  abdm: abdmRouter,
  compliance: complianceRouter,
  platform: platformRouter,
})

export type AppRouter = typeof appRouter
