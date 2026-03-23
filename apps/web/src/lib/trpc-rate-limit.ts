/**
 * Rate limiting for tRPC routes.
 *
 * Provides middleware to protect tRPC procedures from abuse.
 * Uses Redis when available, falls back to in-memory buckets.
 */

import { TRPCError } from '@trpc/server'
import { getRedisClient } from './redis/client'

const DEFAULT_WINDOW_MS = 60_000 // 1 minute
const DEFAULT_LIMIT = 100 // requests per window
const MAX_BUCKETS = 10_000
const REDIS_KEY_PREFIX = 'trpc-rate-limit'

type RateLimitBucket = {
  count: number
  resetAt: number
}

export type TrpcRateLimitResult = {
  allowed: boolean
  limit: number
  remaining: number
  reset: number
  retryAfter: number
}

const buckets = new Map<string, RateLimitBucket>()
let distributedFallbackLogged = false

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback
  return parsed
}

function getWindowMs() {
  return parsePositiveInt(process.env.TRPC_RATE_LIMIT_WINDOW_MS, DEFAULT_WINDOW_MS)
}

function getLimit() {
  return parsePositiveInt(process.env.TRPC_RATE_LIMIT_MAX, DEFAULT_LIMIT)
}

function pruneExpiredBuckets(now: number) {
  if (buckets.size < MAX_BUCKETS) return
  for (const [key, bucket] of buckets.entries()) {
    if (now >= bucket.resetAt) {
      buckets.delete(key)
    }
  }
}

function createRateLimitResult({
  count,
  limit,
  resetAtMs,
  now,
}: {
  count: number
  limit: number
  resetAtMs: number
  now: number
}): TrpcRateLimitResult {
  const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - now) / 1000))
  const remaining = Math.max(0, limit - count)
  const allowed = count <= limit

  return {
    allowed,
    limit,
    remaining: allowed ? remaining : 0,
    reset: Math.ceil(resetAtMs / 1000),
    retryAfter: retryAfterSeconds,
  }
}

function reportDistributedFallback(error: unknown) {
  if (distributedFallbackLogged) return
  distributedFallbackLogged = true

  const reason =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'Unknown distributed rate-limit error'

  console.warn('[trpc.rate_limit] falling back to in-memory limiter', {
    reason,
    distributedMissingEnv: process.env.REDIS_URL ? [] : ['REDIS_URL'],
  })
}

async function checkDistributedRateLimit(
  key: string,
  now: number
): Promise<TrpcRateLimitResult | null> {
  const redis = getRedisClient()
  if (!redis) return null

  const limit = getLimit()
  const windowMs = getWindowMs()
  const redisKey = `${REDIS_KEY_PREFIX}:${key}`

  try {
    const count = await redis.incr(redisKey)
    if (count === 1) {
      await redis.pexpire(redisKey, windowMs)
    }
    const ttl = await redis.pttl(redisKey)
    const ttlMs = ttl > 0 ? ttl : windowMs

    return createRateLimitResult({
      count,
      limit,
      resetAtMs: now + ttlMs,
      now,
    })
  } catch (error) {
    reportDistributedFallback(error)
    return null
  }
}

function checkInMemoryRateLimit(key: string, now: number): TrpcRateLimitResult {
  pruneExpiredBuckets(now)

  const limit = getLimit()
  const windowMs = getWindowMs()

  let bucket = buckets.get(key)
  if (!bucket || now >= bucket.resetAt) {
    bucket = {
      count: 0,
      resetAt: now + windowMs,
    }
    buckets.set(key, bucket)
  }

  bucket.count += 1

  return createRateLimitResult({
    count: bucket.count,
    limit,
    resetAtMs: bucket.resetAt,
    now,
  })
}

/**
 * Checks rate limit for a given key.
 * Uses Redis when available, falls back to in-memory.
 */
export async function checkRateLimit(
  key: string,
  now = Date.now()
): Promise<TrpcRateLimitResult> {
  const distributedResult = await checkDistributedRateLimit(key, now)
  if (distributedResult) {
    return distributedResult
  }

  return checkInMemoryRateLimit(key, now)
}

/**
 * Resolves rate limit key from tRPC context.
 * Uses user ID for authenticated users, IP for anonymous.
 */
export function resolveRateLimitKey(ctx: {
  userId: string | null
  headers: Headers
  req: Request
}): string {
  // Use user ID for authenticated requests
  if (ctx.userId) {
    return `user:${ctx.userId}`
  }

  // Fall back to IP for anonymous requests
  const forwardedFor = ctx.headers.get('x-forwarded-for')
  const firstForwardedIp = forwardedFor?.split(',')[0]?.trim()
  const realIp = ctx.headers.get('x-real-ip')?.trim()
  const ip = firstForwardedIp || realIp || 'unknown'

  return `ip:${ip}`
}

/**
 * Throws TRPCError if rate limit is exceeded.
 */
export function assertRateLimitAllowed(result: TrpcRateLimitResult): void {
  if (!result.allowed) {
    throw new TRPCError({
      code: 'TOO_MANY_REQUESTS',
      message: `Rate limit exceeded. Try again in ${result.retryAfter} seconds.`,
    })
  }
}
