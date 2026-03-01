import { abdmRouter } from './routers/abdm'
import { mobileRouter } from './routers/mobile'
import { scheduleRouter } from './routers/schedule'
import { router } from './trpc'

export const appRouter = router({
  schedule: scheduleRouter,
  mobile: mobileRouter,
  abdm: abdmRouter,
})

export type AppRouter = typeof appRouter
