import { initTRPC, TRPCError } from '@trpc/server'
import type { TrpcContext } from './context'
import { checkRateLimit, resolveRateLimitKey, assertRateLimitAllowed } from '@/lib/trpc-rate-limit'

const t = initTRPC.context<TrpcContext>().create()

export const router = t.router
export const mergeRouters = t.mergeRouters

export const publicProcedure = t.procedure

// Rate limiting middleware
const rateLimitMiddleware = t.middleware(async ({ ctx, next }) => {
  const key = resolveRateLimitKey(ctx)
  const result = await checkRateLimit(key)
  assertRateLimitAllowed(result)
  return next()
})

// Rate-limited public procedure
export const rateLimitedPublicProcedure = publicProcedure.use(rateLimitMiddleware)

const enforceAuthenticated = t.middleware(({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated',
    })
  }

  return next({
    ctx: {
      ...ctx,
      userId: ctx.userId,
    },
  })
})

const enforceTenantContext = t.middleware(({ ctx, next }) => {
  if (!ctx.tenantId || !ctx.role) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Tenant context is required',
    })
  }

  return next({
    ctx: {
      ...ctx,
      tenantId: ctx.tenantId,
      role: ctx.role,
    },
  })
})

export const authedProcedure = publicProcedure.use(enforceAuthenticated)

// Rate-limited authenticated procedure
export const rateLimitedAuthedProcedure = authedProcedure.use(rateLimitMiddleware)
export const tenantProcedure = authedProcedure.use(enforceTenantContext)

const enforceSuperAdmin = t.middleware(({ ctx, next }) => {
  if (!ctx.isSuperAdmin) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Super admin access required' })
  }
  return next({ ctx: { ...ctx, isSuperAdmin: true as const } })
})

export const superAdminProcedure = authedProcedure.use(enforceSuperAdmin)

export function roleProcedure(roles: readonly string[]) {
  return tenantProcedure.use(({ ctx, next }) => {
    if (!ctx.role || !roles.includes(ctx.role)) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Insufficient permissions',
      })
    }

    return next()
  })
}
