/**
 * Redis Integration - Phase 11 Implementation
 * Replay protection and token storage using Redis
 */

import Redis from "ioredis";
import { authConfig } from "./config";

let redisClient: Redis | null = null;

/**
 * Get or create Redis client
 */
function getRedisClient(): Redis | null {
  if (!authConfig.replayProtection) {
    return null;
  }

  if (!redisClient && authConfig.redisUrl) {
    redisClient = new Redis(authConfig.redisUrl, {
      retryStrategy: (times) => Math.min(times * 50, 2000),
      maxRetriesPerRequest: 3,
    });

    redisClient.on("error", (err) => {
      console.error("Redis connection error:", err);
    });
  }

  return redisClient;
}

/**
 * Key prefix for token replay protection
 */
const REPLAY_KEY_PREFIX = "auth:token:jti:";

/**
 * Check if a JWT ID has been used before (replay detection)
 * Returns true if this is the first use (not a replay)
 */
export async function checkReplay(jti: string): Promise<boolean> {
  const client = getRedisClient();
  
  if (!client) {
    // Replay protection disabled or Redis unavailable
    return true;
  }

  try {
    const key = `${REPLAY_KEY_PREFIX}${jti}`;
    const exists = await client.exists(key);
    return exists === 0;
  } catch (error) {
    // If Redis fails, allow the request but log the error
    console.error("Replay check failed:", error);
    return true;
  }
}

/**
 * Record that a token has been used
 */
export async function recordTokenUse(
  jti: string,
  ttlSeconds: number
): Promise<void> {
  const client = getRedisClient();
  
  if (!client) {
    return;
  }

  try {
    const key = `${REPLAY_KEY_PREFIX}${jti}`;
    // Use the token's remaining lifetime as TTL, minimum 60 seconds
    const ttl = Math.max(ttlSeconds, 60);
    await client.setex(key, ttl, "1");
  } catch (error) {
    // Log but don't fail the request
    console.error("Failed to record token use:", error);
  }
}

/**
 * Close Redis connection (for cleanup)
 */
export async function closeRedisConnection(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}
