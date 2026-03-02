import { afterEach, describe, expect, it, vi } from 'vitest'

const mockRedis = {
  incr: vi.fn().mockResolvedValue(1),
  pexpire: vi.fn().mockResolvedValue(1),
  pttl: vi.fn().mockResolvedValue(60000),
  on: vi.fn(),
}

vi.mock('../redis/client', () => ({
  getRedisClient: vi.fn().mockReturnValue(null),
}))

import { checkMobileRateLimit } from './rate-limit'
import { getRedisClient } from '../redis/client'

const originalEnv = {
  MOBILE_API_RATE_LIMIT_MAX: process.env.MOBILE_API_RATE_LIMIT_MAX,
  MOBILE_API_RATE_LIMIT_WINDOW_MS: process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS,
  REDIS_URL: process.env.REDIS_URL,
}

afterEach(() => {
  process.env.MOBILE_API_RATE_LIMIT_MAX = originalEnv.MOBILE_API_RATE_LIMIT_MAX
  process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS = originalEnv.MOBILE_API_RATE_LIMIT_WINDOW_MS
  process.env.REDIS_URL = originalEnv.REDIS_URL
  vi.mocked(getRedisClient).mockReturnValue(null)
  vi.restoreAllMocks()
})

describe('mobile rate-limit', () => {
  it('enforces in-memory limits when distributed backend is not configured', async () => {
    process.env.MOBILE_API_RATE_LIMIT_MAX = '2'
    process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS = '60000'
    delete process.env.REDIS_URL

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

  it('uses distributed Redis backend when REDIS_URL is configured', async () => {
    process.env.MOBILE_API_RATE_LIMIT_MAX = '10'
    process.env.MOBILE_API_RATE_LIMIT_WINDOW_MS = '60000'
    process.env.REDIS_URL = 'redis://localhost:6379'

    mockRedis.incr.mockResolvedValue(1)
    mockRedis.pexpire.mockResolvedValue(1)
    mockRedis.pttl.mockResolvedValue(60000)
    vi.mocked(getRedisClient).mockReturnValue(mockRedis as never)

    const result = await checkMobileRateLimit(`distributed-test-${Date.now()}`, Date.now())

    expect(mockRedis.incr).toHaveBeenCalledTimes(1)
    expect(result.allowed).toBe(true)
    expect(result.limit).toBe(10)
    expect(result.remaining).toBe(9)
  })
})
