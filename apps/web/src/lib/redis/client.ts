import Redis from 'ioredis'

let redisClient: Redis | null = null

/**
 * Returns a singleton ioredis client, or null when REDIS_URL is not configured.
 */
export function getRedisClient(): Redis | null {
  const url = process.env.REDIS_URL?.trim()
  if (!url) {
    return null
  }

  if (!redisClient) {
    redisClient = new Redis(url, {
      maxRetriesPerRequest: 3,
      connectTimeout: 5000,
      commandTimeout: 2000,
      lazyConnect: true,
      enableReadyCheck: true,
    })

    redisClient.on('error', (err) => {
      console.error('[redis] connection error', err.message)
    })
  }

  return redisClient
}
