import type { UserRole } from '@khanect/shared'
import { initTRPC, TRPCError } from '@trpc/server'
import type { TrpcContext } from './context'

const t = initTRPC.context<TrpcContext>().create()

export const router = t.router
export const mergeRouters = t.mergeRouters

export const publicProcedure = t.procedure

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
export const tenantProcedure = authedProcedure.use(enforceTenantContext)

export function roleProcedure(roles: readonly UserRole[]) {
  return tenantProcedure.use(({ ctx, next }) => {
    if (!roles.includes(ctx.role)) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Insufficient permissions',
      })
    }

    return next()
  })
}
