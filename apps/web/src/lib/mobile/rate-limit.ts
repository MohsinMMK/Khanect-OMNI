import type { NextRequest } from 'next/server'
import { getRedisClient } from '../redis/client'

const DEFAULT_WINDOW_MS = 60_000
const DEFAULT_LIMIT = 120
const MAX_BUCKETS = 10_000
const REDIS_KEY_PREFIX = 'mobile-rate-limit'

type RateLimitBucket = {
  count: number
  resetAt: number
}

export type MobileRateLimitResult = {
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
  return parsePositiveInt(process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS, DEFAULT_WINDOW_MS)
}

function getLimit() {
  return parsePositiveInt(process.env.MOBILE_API_RATE_LIMIT_MAX, DEFAULT_LIMIT)
}

function pruneExpiredBuckets(now: number) {
  if (buckets.size < MAX_BUCKETS) return
  for (const [key, bucket] of buckets.entries()) {
    if (now >= bucket.resetAt) {
      buckets.delete(key)
    }
  }
}

export function resolveMobileRateLimitKey(request: NextRequest) {
  const forwardedFor = request.headers.get('x-forwarded-for')
  const firstForwardedIp = forwardedFor?.split(',')[0]?.trim()
  const realIp = request.headers.get('x-real-ip')?.trim()
  const ip = firstForwardedIp || realIp || 'unknown'

  return `${ip}:${request.method}:${request.nextUrl.pathname}`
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
}): MobileRateLimitResult {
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

  console.warn('[mobile.rate_limit] falling back to in-memory limiter', {
    reason,
    distributedMissingEnv: process.env.REDIS_URL ? [] : ['REDIS_URL'],
  })
}

async function checkDistributedMobileRateLimit(
  key: string,
  now: number
): Promise<MobileRateLimitResult | null> {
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

function checkInMemoryRateLimit(key: string, now: number): MobileRateLimitResult {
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

export async function checkMobileRateLimit(
  key: string,
  now = Date.now()
): Promise<MobileRateLimitResult> {
  const distributedResult = await checkDistributedMobileRateLimit(key, now)
  if (distributedResult) {
    return distributedResult
  }

  return checkInMemoryRateLimit(key, now)
}

export function applyRateLimitHeaders(headers: Headers, result: MobileRateLimitResult) {
  headers.set('X-RateLimit-Limit', String(result.limit))
  headers.set('X-RateLimit-Remaining', String(result.remaining))
  headers.set('X-RateLimit-Reset', String(result.reset))
}

export function createRateLimitExceededPayload(retryAfterSeconds: number) {
  return {
    error: 'rate_limit_exceeded',
    retryAfterSeconds,
  }
}
