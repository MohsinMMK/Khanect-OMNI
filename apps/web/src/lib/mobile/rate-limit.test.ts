import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkMobileRateLimit } from './rate-limit'

const originalEnv = {
  MOBILE_API_RATE_LIMIT_MAX: process.env.MOBILE_API_RATE_LIMIT_MAX,
  MOBILE_API_RATE_LIMIT_WINDOW_MS: process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS,
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
}

const originalFetch = global.fetch

afterEach(() => {
  process.env.MOBILE_API_RATE_LIMIT_MAX = originalEnv.MOBILE_API_RATE_LIMIT_MAX
  process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS = originalEnv.MOBILE_API_RATE_LIMIT_WINDOW_MS
  process.env.UPSTASH_REDIS_REST_URL = originalEnv.UPSTASH_REDIS_REST_URL
  process.env.UPSTASH_REDIS_REST_TOKEN = originalEnv.UPSTASH_REDIS_REST_TOKEN
  global.fetch = originalFetch
  vi.restoreAllMocks()
})

describe('mobile rate-limit', () => {
  it('enforces in-memory limits when distributed backend is not configured', async () => {
    process.env.MOBILE_API_RATE_LIMIT_MAX = '2'
    process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS = '60000'
    delete process.env.UPSTASH_REDIS_REST_URL
    delete process.env.UPSTASH_REDIS_REST_TOKEN

    const key = `memory-test-${Date.now()}`
    const now = Date.now()

    const first = await checkMobileRateLimit(key, now)
    const second = await checkMobileRateLimit(key, now)
    const third = await checkMobileRateLimit(key, now)

    expect(first.allowed).toBe(true)
    expect(second.allowed).toBe(true)
    expect(third.allowed).toBe(false)
    expect(third.remaining).toBe(0)
  })

  it('uses distributed Redis backend when Upstash env is configured', async () => {
    process.env.MOBILE_API_RATE_LIMIT_MAX = '10'
    process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS = '60000'
    process.env.UPSTASH_REDIS_REST_URL = 'https://example-upstash.upstash.io'
    process.env.UPSTASH_REDIS_REST_TOKEN = 'token'

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          result: [1, 60000],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    )
    global.fetch = fetchMock as typeof global.fetch

    const result = await checkMobileRateLimit(`distributed-test-${Date.now()}`, Date.now())

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(result.allowed).toBe(true)
    expect(result.limit).toBe(10)
    expect(result.remaining).toBe(9)
  })
})
