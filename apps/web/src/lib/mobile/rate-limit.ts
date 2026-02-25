import type { NextRequest } from 'next/server'

const DEFAULT_WINDOW_MS = 60_000
const DEFAULT_LIMIT = 120
const MAX_BUCKETS = 10_000
const REDIS_KEY_PREFIX = 'mobile-rate-limit'
const REDIS_REQUEST_TIMEOUT_MS = 2_000
const DISTRIBUTED_REQUIRED_ENV = ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'] as const
const DISTRIBUTED_RATE_LIMIT_SCRIPT = `
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local window_ms = tonumber(ARGV[2])
local current = redis.call('INCR', key)
if current == 1 then
  redis.call('PEXPIRE', key, window_ms)
end
local ttl = redis.call('PTTL', key)
if ttl < 0 then
  ttl = window_ms
end
return { current, ttl }
`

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

function getDistributedRateLimitConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()

  if (!url || !token) {
    return null
  }

  return { url, token }
}

function getDistributedRateLimitMissingEnv() {
  return DISTRIBUTED_REQUIRED_ENV.filter(name => !process.env[name])
}

function buildDistributedRateLimitKey(rawKey: string) {
  return `${REDIS_KEY_PREFIX}:${rawKey}`
}

type UpstashRedisResponse = {
  result?: unknown
  error?: string
}

async function executeRedisCommand(
  config: { url: string; token: string },
  command: (string | number)[]
): Promise<unknown> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REDIS_REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(config.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
      cache: 'no-store',
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`Redis request failed with status ${response.status}`)
    }

    const payload = (await response.json()) as UpstashRedisResponse
    if (payload.error) {
      throw new Error(payload.error)
    }

    return payload.result
  } finally {
    clearTimeout(timeout)
  }
}

function parseDistributedResult(result: unknown, windowMs: number) {
  if (!Array.isArray(result) || result.length < 2) {
    return null
  }

  const count = Number(result[0])
  const ttlMsRaw = Number(result[1])

  if (!Number.isFinite(count) || count <= 0) {
    return null
  }

  const ttlMs = Number.isFinite(ttlMsRaw) && ttlMsRaw > 0 ? ttlMsRaw : windowMs
  return { count, ttlMs }
}

function reportDistributedFallback(error: unknown) {
  if (distributedFallbackLogged) return
  distributedFallbackLogged = true

  const missingEnv = getDistributedRateLimitMissingEnv()
  const reason =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'Unknown distributed rate-limit error'

  console.warn('[mobile.rate_limit] falling back to in-memory limiter', {
    reason,
    distributedMissingEnv: missingEnv,
  })
}

async function checkDistributedMobileRateLimit(
  key: string,
  now: number
): Promise<MobileRateLimitResult | null> {
  const config = getDistributedRateLimitConfig()
  if (!config) {
    return null
  }

  const limit = getLimit()
  const windowMs = getWindowMs()
  const redisKey = buildDistributedRateLimitKey(key)

  try {
    const result = await executeRedisCommand(config, [
      'EVAL',
      DISTRIBUTED_RATE_LIMIT_SCRIPT,
      1,
      redisKey,
      String(limit),
      String(windowMs),
    ])

    const parsed = parseDistributedResult(result, windowMs)
    if (!parsed) {
      throw new Error('Unexpected distributed rate limit response shape')
    }

    return createRateLimitResult({
      count: parsed.count,
      limit,
      resetAtMs: now + parsed.ttlMs,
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

