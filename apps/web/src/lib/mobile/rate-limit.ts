import type { NextRequest } from 'next/server'

const DEFAULT_WINDOW_MS = 60_000
const DEFAULT_LIMIT = 120
const MAX_BUCKETS = 10_000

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

export function checkMobileRateLimit(key: string, now = Date.now()): MobileRateLimitResult {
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

  if (bucket.count >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      reset: Math.ceil(bucket.resetAt / 1000),
      retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    }
  }

  bucket.count += 1

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - bucket.count),
    reset: Math.ceil(bucket.resetAt / 1000),
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  }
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

