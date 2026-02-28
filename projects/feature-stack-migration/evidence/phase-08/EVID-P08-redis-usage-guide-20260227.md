# Redis Usage Patterns and Best Practices
## Khanect Omni Health - Phase 08: Redis And Temporal Workflow Platform

**Document ID:** EVID-P08-redis-usage-guide-20260227  
**Version:** 1.0  
**Date:** 2026-02-27  
**Target:** BLR1 DOKS cluster, namespace: data  

---

## Table of Contents

1. [Overview](#overview)
2. [Caching Patterns](#caching-patterns)
3. [Session Storage](#session-storage)
4. [Rate Limiting](#rate-limiting)
5. [Distributed Locks](#distributed-locks)
6. [Pub/Sub Patterns](#pubsub-patterns)
7. [Key Naming Conventions](#key-naming-conventions)
8. [TTL Strategies](#ttl-strategies)
9. [Client Configuration](#client-configuration)
10. [Troubleshooting](#troubleshooting)

---

## Overview

Redis in Khanect Omni Health serves as a multi-purpose data platform supporting:

| Use Case | Data Structure | Key Pattern |
|----------|----------------|-------------|
| **Caching** | String, Hash | `cache:{entity}:{id}` |
| **Sessions** | Hash | `session:{token}` |
| **Rate Limiting** | String (INCR) | `ratelimit:{type}:{identifier}` |
| **Distributed Locks** | String (SET NX) | `lock:{resource}` |
| **Pub/Sub** | Channels | `events:{domain}:{action}` |
| **Leaderboard** | Sorted Set | `leaderboard:{metric}` |
| **Job Queue** | List | `queue:{queue_name}` |

---

## Caching Patterns

### 1. Cache-Aside Pattern (Lazy Loading)

Most common pattern for application caching.

```typescript
// cache-aside.ts - TypeScript/Node.js example
import Redis from 'ioredis';

const redis = new Redis({
  host: 'redis.data.svc.cluster.local',
  port: 6379,
  password: process.env.REDIS_PASSWORD,
  db: 0
});

const CACHE_TTL = 3600; // 1 hour

async function getPatient(patientId: string): Promise<Patient> {
  const cacheKey = `cache:patient:${patientId}`;
  
  // 1. Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    console.log('Cache hit:', cacheKey);
    return JSON.parse(cached);
  }
  
  // 2. Cache miss - fetch from database
  console.log('Cache miss:', cacheKey);
  const patient = await db.patients.findById(patientId);
  
  // 3. Store in cache with TTL
  if (patient) {
    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(patient));
  }
  
  return patient;
}

// Invalidate cache on update
async function updatePatient(patientId: string, data: Partial<Patient>): Promise<void> {
  await db.patients.update(patientId, data);
  await redis.del(`cache:patient:${patientId}`);
  
  // Optional: Warm cache immediately
  await getPatient(patientId);
}
```

**Advantages:**
- Simple implementation
- Cache contains only requested data
- Resilient to cache failures

**Disadvantages:**
- Cache miss penalty (3 trips: check cache, query DB, write cache)
- Potential stale data

### 2. Write-Through Pattern

Write to cache and database simultaneously.

```typescript
// write-through.ts
async function updatePatientWriteThrough(
  patientId: string, 
  data: Partial<Patient>
): Promise<void> {
  const cacheKey = `cache:patient:${patientId}`;
  
  // Use transaction to ensure consistency
  const pipeline = redis.pipeline();
  
  // Update database (primary source of truth)
  const updated = await db.patients.update(patientId, data);
  
  // Update cache immediately
  pipeline.setex(cacheKey, CACHE_TTL, JSON.stringify(updated));
  
  await pipeline.exec();
}
```

**Advantages:**
- Cache always fresh
- No cache misses for writes

**Disadvantages:**
- Write latency increased
- Cache may have unused data

### 3. Write-Behind Pattern (Write-Back)

Write to cache first, async write to database.

```typescript
// write-behind.ts
async function queuePatientUpdate(
  patientId: string, 
  data: Partial<Patient>
): Promise<void> {
  const cacheKey = `cache:patient:${patientId}`;
  const queueKey = 'queue:patient-updates';
  
  // Update cache immediately
  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify({
    id: patientId,
    ...data,
    _pending: true
  }));
  
  // Queue async database write
  await redis.lpush(queueKey, JSON.stringify({
    type: 'patient.update',
    patientId,
    data,
    timestamp: Date.now()
  }));
}

// Background worker processes queue
async function processPatientUpdates(): Promise<void> {
  const queueKey = 'queue:patient-updates';
  
  // Pop from queue (blocking)
  const result = await redis.brpop(queueKey, 5);
  if (!result) return;
  
  const [, item] = result;
  const update = JSON.parse(item);
  
  try {
    await db.patients.update(update.patientId, update.data);
    
    // Clear pending flag in cache
    const cacheKey = `cache:patient:${update.patientId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      const data = JSON.parse(cached);
      delete data._pending;
      await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(data));
    }
  } catch (error) {
    // Re-queue on failure
    await redis.lpush(queueKey, item);
    throw error;
  }
}
```

**Advantages:**
- Lowest write latency
- Batch writes possible

**Disadvantages:**
- Data loss risk if cache fails
- Complexity with durability

### 4. Multi-Layer Caching

```typescript
// multi-layer-cache.ts
interface CacheConfig {
  l1: { ttl: number }; // Local (in-process) - 5 min
  l2: { ttl: number }; // Redis - 1 hour
}

class MultiLayerCache<T> {
  private l1 = new Map<string, { value: T; expiry: number }>();
  
  constructor(
    private redis: Redis,
    private config: CacheConfig
  ) {}
  
  async get(key: string, fetcher: () => Promise<T>): Promise<T> {
    // L1 Check (in-process)
    const l1Entry = this.l1.get(key);
    if (l1Entry && l1Entry.expiry > Date.now()) {
      return l1Entry.value;
    }
    
    // L2 Check (Redis)
    const l2Key = `cache:l2:${key}`;
    const l2Value = await this.redis.get(l2Key);
    if (l2Value) {
      const parsed = JSON.parse(l2Value);
      this.l1.set(key, {
        value: parsed,
        expiry: Date.now() + this.config.l1.ttl * 1000
      });
      return parsed;
    }
    
    // Fetch from source
    const value = await fetcher();
    
    // Populate both caches
    await this.set(key, value);
    return value;
  }
  
  async set(key: string, value: T): Promise<void> {
    // L1
    this.l1.set(key, {
      value,
      expiry: Date.now() + this.config.l1.ttl * 1000
    });
    
    // L2
    await this.redis.setex(
      `cache:l2:${key}`,
      this.config.l2.ttl,
      JSON.stringify(value)
    );
  }
  
  async invalidate(key: string): Promise<void> {
    this.l1.delete(key);
    await this.redis.del(`cache:l2:${key}`);
  }
}
```

---

## Session Storage

### Session Key Structure

```
session:{session_token}  →  Hash { user_id, roles, expires_at, ... }
```

### Session Implementation

```typescript
// session-store.ts
interface SessionData {
  userId: string;
  roles: string[];
  tenantId: string;
  ipAddress: string;
  userAgent: string;
  createdAt: number;
  expiresAt: number;
}

const SESSION_TTL = 24 * 60 * 60; // 24 hours

class SessionStore {
  constructor(private redis: Redis) {}
  
  async create(session: Omit<SessionData, 'createdAt'>): Promise<string> {
    const token = crypto.randomUUID();
    const key = `session:${token}`;
    
    const data: SessionData = {
      ...session,
      createdAt: Date.now()
    };
    
    await this.redis.hset(key, this.flattenSession(data));
    await this.redis.expire(key, SESSION_TTL);
    
    // Index by user for session management
    await this.redis.sadd(`user:sessions:${session.userId}`, token);
    
    return token;
  }
  
  async get(token: string): Promise<SessionData | null> {
    const key = `session:${token}`;
    const data = await this.redis.hgetall(key);
    
    if (!data || Object.keys(data).length === 0) {
      return null;
    }
    
    // Refresh TTL on access
    await this.redis.expire(key, SESSION_TTL);
    
    return this.parseSession(data);
  }
  
  async destroy(token: string): Promise<void> {
    const key = `session:${token}`;
    const data = await this.redis.hgetall(key);
    
    if (data.userId) {
      await this.redis.srem(`user:sessions:${data.userId}`, token);
    }
    
    await this.redis.del(key);
  }
  
  async destroyAllUserSessions(userId: string): Promise<void> {
    const tokens = await this.redis.smembers(`user:sessions:${userId}`);
    
    const pipeline = this.redis.pipeline();
    for (const token of tokens) {
      pipeline.del(`session:${token}`);
    }
    pipeline.del(`user:sessions:${userId}`);
    
    await pipeline.exec();
  }
  
  private flattenSession(session: SessionData): Record<string, string> {
    return {
      userId: session.userId,
      roles: JSON.stringify(session.roles),
      tenantId: session.tenantId,
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      createdAt: String(session.createdAt),
      expiresAt: String(session.expiresAt)
    };
  }
  
  private parseSession(data: Record<string, string>): SessionData {
    return {
      userId: data.userId,
      roles: JSON.parse(data.roles),
      tenantId: data.tenantId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      createdAt: Number(data.createdAt),
      expiresAt: Number(data.expiresAt)
    };
  }
}
```

### Sliding Window Session Refresh

```typescript
// middleware/session-refresh.ts
async function sessionRefreshMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.cookies.session;
  if (!token) return next();
  
  const session = await sessionStore.get(token);
  if (!session) {
    res.clearCookie('session');
    return next();
  }
  
  // Refresh if session is older than 1 hour
  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  if (session.createdAt < oneHourAgo) {
    await sessionStore.create({
      userId: session.userId,
      roles: session.roles,
      tenantId: session.tenantId,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      expiresAt: Date.now() + 24 * 60 * 60 * 1000
    });
  }
  
  req.session = session;
  next();
}
```

---

## Rate Limiting

### 1. Fixed Window Rate Limiting

Simple but allows burst at window boundaries.

```typescript
// rate-limit-fixed.ts
async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const limitKey = `ratelimit:fixed:${key}`;
  
  const pipeline = redis.pipeline();
  pipeline.incr(limitKey);
  pipeline.ttl(limitKey);
  
  const results = await pipeline.exec();
  const [incrErr, current] = results[0];
  const [ttlErr, ttl] = results[1];
  
  // Set expiry on first request
  if (current === 1) {
    await redis.expire(limitKey, windowSeconds);
  }
  
  const remaining = Math.max(0, maxRequests - current);
  const resetAt = Date.now() + (ttl > 0 ? ttl : windowSeconds) * 1000;
  
  return {
    allowed: current <= maxRequests,
    remaining,
    resetAt
  };
}
```

### 2. Sliding Window Rate Limiting

More accurate, prevents burst attacks.

```typescript
// rate-limit-sliding.ts
async function checkSlidingWindowRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const windowKey = `ratelimit:sliding:${key}`;
  const now = Date.now();
  const windowStart = now - windowSeconds * 1000;
  
  const pipeline = redis.pipeline();
  
  // Remove old entries
  pipeline.zremrangebyscore(windowKey, 0, windowStart);
  
  // Count current entries
  pipeline.zcard(windowKey);
  
  // Add current request
  pipeline.zadd(windowKey, now, `${now}-${Math.random()}`);
  
  // Set expiry on the key
  pipeline.expire(windowKey, windowSeconds);
  
  const results = await pipeline.exec();
  const currentCount = results[1][1] as number;
  
  const allowed = currentCount < maxRequests;
  
  // Rollback if not allowed
  if (!allowed) {
    await redis.zremrangebyscore(windowKey, now, now);
  }
  
  return {
    allowed,
    remaining: Math.max(0, maxRequests - currentCount - 1)
  };
}
```

### 3. Token Bucket Rate Limiting

Allows burst within capacity.

```lua
-- token_bucket.lua
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refillRate = tonumber(ARGV[2])  -- tokens per second
local now = tonumber(ARGV[3])
local cost = tonumber(ARGV[4])

local bucket = redis.call('HMGET', key, 'tokens', 'lastRefill')
local tokens = tonumber(bucket[1]) or capacity
local lastRefill = tonumber(bucket[2]) or now

-- Calculate tokens to add
local timePassed = now - lastRefill
local newTokens = math.min(capacity, tokens + timePassed * refillRate / 1000)

-- Check if request can be allowed
if newTokens >= cost then
  newTokens = newTokens - cost
  redis.call('HMSET', key, 'tokens', newTokens, 'lastRefill', now)
  redis.call('EXPIRE', key, 3600)
  return {1, math.floor(newTokens)}
else
  redis.call('HMSET', key, 'tokens', newTokens, 'lastRefill', now)
  redis.call('EXPIRE', key, 3600)
  return {0, math.floor(newTokens)}
end
```

```typescript
// rate-limit-token-bucket.ts
async function checkTokenBucketRateLimit(
  key: string,
  capacity: number = 10,
  refillRate: number = 1,  // tokens per second
  cost: number = 1
): Promise<{ allowed: boolean; remaining: number }> {
  const bucketKey = `ratelimit:bucket:${key}`;
  const now = Date.now();
  
  const result = await redis.eval(
    fs.readFileSync('token_bucket.lua', 'utf8'),
    1,
    bucketKey,
    capacity,
    refillRate,
    now,
    cost
  );
  
  return {
    allowed: result[0] === 1,
    remaining: result[1]
  };
}
```

### Rate Limit Configuration by Endpoint

| Endpoint | Strategy | Limit | Window |
|----------|----------|-------|--------|
| `/api/login` | Token Bucket | 5 | 1 minute |
| `/api/appointments` | Sliding Window | 100 | 1 minute |
| `/api/patients/search` | Fixed Window | 30 | 10 seconds |
| `/api/webhooks` | Fixed Window | 1000 | 1 minute |

---

## Distributed Locks

### Redlock Algorithm Implementation

```typescript
// distributed-lock.ts
import Redis from 'ioredis';

interface LockOptions {
  ttl: number;        // Lock TTL in milliseconds
  retryDelay: number; // Delay between retries
  retryCount: number; // Max retry attempts
}

class DistributedLock {
  private readonly unlockScript = `
    if redis.call("get", KEYS[1]) == ARGV[1] then
      return redis.call("del", KEYS[1])
    else
      return 0
    end
  `;
  
  private readonly extendScript = `
    if redis.call("get", KEYS[1]) == ARGV[1] then
      return redis.call("pexpire", KEYS[1], ARGV[2])
    else
      return 0
    end
  `;
  
  constructor(private redis: Redis) {}
  
  async acquire(
    resource: string,
    options: Partial<LockOptions> = {}
  ): Promise<Lock | null> {
    const config: LockOptions = {
      ttl: 30000,
      retryDelay: 100,
      retryCount: 100,
      ...options
    };
    
    const token = `${process.pid}-${Date.now()}-${Math.random()}`;
    const key = `lock:${resource}`;
    
    for (let i = 0; i < config.retryCount; i++) {
      const acquired = await this.redis.set(
        key,
        token,
        'PX',
        config.ttl,
        'NX'
      );
      
      if (acquired === 'OK') {
        return new Lock(this.redis, key, token, config.ttl);
      }
      
      await this.sleep(config.retryDelay);
    }
    
    return null;
  }
  
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

class Lock {
  private intervalId?: NodeJS.Timeout;
  
  constructor(
    private redis: Redis,
    private key: string,
    private token: string,
    private ttl: number
  ) {
    // Auto-extend lock (keep-alive)
    this.intervalId = setInterval(() => {
      this.extend(ttl);
    }, ttl / 2);
  }
  
  async release(): Promise<void> {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    
    await this.redis.eval(`
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `, 1, this.key, this.token);
  }
  
  async extend(ttl: number): Promise<boolean> {
    const result = await this.redis.eval(`
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("pexpire", KEYS[1], ARGV[2])
      else
        return 0
      end
    `, 1, this.key, this.token, ttl);
    
    return result === 1;
  }
}
```

### Usage Example: Scheduled Job Coordination

```typescript
// scheduled-job.ts
async function runScheduledJob(jobName: string): Promise<void> {
  const lock = await distributedLock.acquire(jobName, {
    ttl: 60000,      // 1 minute lock
    retryDelay: 500,
    retryCount: 10
  });
  
  if (!lock) {
    console.log(`Job ${jobName} is already running on another instance`);
    return;
  }
  
  try {
    console.log(`Acquired lock for ${jobName}`);
    
    // Execute job
    await processJob(jobName);
    
  } finally {
    await lock.release();
    console.log(`Released lock for ${jobName}`);
  }
}
```

### Leader Election Pattern

```typescript
// leader-election.ts
class LeaderElection {
  private isLeader = false;
  private renewInterval?: NodeJS.Timeout;
  
  constructor(
    private redis: Redis,
    private serviceName: string,
    private instanceId: string,
    private ttlSeconds: number = 10
  ) {}
  
  async start(): Promise<void> {
    await this.tryBecomeLeader();
    
    // Attempt leadership periodically
    setInterval(() => this.tryBecomeLeader(), this.ttlSeconds * 1000 / 2);
  }
  
  private async tryBecomeLeader(): Promise<void> {
    const key = `leader:${this.serviceName}`;
    
    const acquired = await this.redis.set(
      key,
      this.instanceId,
      'EX',
      this.ttlSeconds,
      'NX'
    );
    
    if (acquired === 'OK') {
      this.isLeader = true;
      console.log(`Became leader: ${this.serviceName}`);
    } else if (this.isLeader) {
      // Renew leadership
      const current = await this.redis.get(key);
      if (current === this.instanceId) {
        await this.redis.expire(key, this.ttlSeconds);
      } else {
        this.isLeader = false;
        console.log(`Lost leadership: ${this.serviceName}`);
      }
    }
  }
  
  getIsLeader(): boolean {
    return this.isLeader;
  }
  
  async resign(): Promise<void> {
    const key = `leader:${this.serviceName}`;
    await this.redis.eval(`
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      end
      return 0
    `, 1, key, this.instanceId);
    
    this.isLeader = false;
  }
}
```

---

## Pub/Sub Patterns

### Event Broadcasting

```typescript
// event-publisher.ts
class EventPublisher {
  private publisher: Redis;
  
  constructor(redis: Redis) {
    this.publisher = redis.duplicate();
  }
  
  async publish<T>(channel: string, event: T): Promise<void> {
    await this.publisher.publish(channel, JSON.stringify({
      ...event,
      _timestamp: Date.now(),
      _source: process.env.HOSTNAME || 'unknown'
    }));
  }
  
  async close(): Promise<void> {
    await this.publisher.quit();
  }
}
```

### Event Subscription

```typescript
// event-subscriber.ts
class EventSubscriber {
  private subscriber: Redis;
  private handlers = new Map<string, ((data: any) => void)[]>();
  
  constructor(redis: Redis) {
    this.subscriber = redis.duplicate();
    this.setupListeners();
  }
  
  private setupListeners(): void {
    this.subscriber.on('message', (channel, message) => {
      const handlers = this.handlers.get(channel) || [];
      const data = JSON.parse(message);
      
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error handling event on ${channel}:`, error);
        }
      });
    });
  }
  
  async subscribe(channel: string, handler: (data: any) => void): Promise<void> {
    const handlers = this.handlers.get(channel) || [];
    
    if (handlers.length === 0) {
      await this.subscriber.subscribe(channel);
    }
    
    handlers.push(handler);
    this.handlers.set(channel, handlers);
  }
  
  async unsubscribe(channel: string, handler?: (data: any) => void): Promise<void> {
    if (!handler) {
      await this.subscriber.unsubscribe(channel);
      this.handlers.delete(channel);
      return;
    }
    
    const handlers = this.handlers.get(channel) || [];
    const index = handlers.indexOf(handler);
    
    if (index > -1) {
      handlers.splice(index, 1);
      
      if (handlers.length === 0) {
        await this.subscriber.unsubscribe(channel);
        this.handlers.delete(channel);
      }
    }
  }
  
  async close(): Promise<void> {
    await this.subscriber.quit();
  }
}
```

### Pattern-Based Subscription

```typescript
// Pattern-subscriber.ts
class PatternEventSubscriber {
  constructor(private redis: Redis) {}
  
  async subscribePattern(
    pattern: string, 
    handler: (channel: string, data: any) => void
  ): Promise<void> {
    const subscriber = this.redis.duplicate();
    
    subscriber.on('pmessage', (pattern, channel, message) => {
      handler(channel, JSON.parse(message));
    });
    
    await subscriber.psubscribe(pattern);
  }
}

// Usage: Subscribe to all patient events
const subscriber = new PatternEventSubscriber(redis);
await subscriber.subscribePattern('events:patient:*', (channel, data) => {
  console.log(`Patient event on ${channel}:`, data);
});
```

### Real-Time Notifications Use Case

```typescript
// notification-service.ts
class NotificationService {
  constructor(
    private publisher: EventPublisher,
    private subscriber: EventSubscriber
  ) {}
  
  async notifyAppointmentChange(
    patientId: string, 
    appointment: Appointment
  ): Promise<void> {
    // Publish to patient-specific channel
    await this.publisher.publish(
      `events:patient:${patientId}:appointments`,
      {
        type: 'appointment.updated',
        data: appointment
      }
    );
    
    // Publish to provider channel
    await this.publisher.publish(
      `events:provider:${appointment.providerId}:schedule`,
      {
        type: 'schedule.updated',
        data: appointment
      }
    );
  }
}

// WebSocket integration
io.on('connection', (socket) => {
  const { userId, roles } = socket.auth;
  
  // Subscribe to user-specific events
  subscriber.subscribe(`events:user:${userId}`, (data) => {
    socket.emit('notification', data);
  });
  
  // Subscribe to role-based events
  if (roles.includes('provider')) {
    subscriber.subscribe(`events:provider:${userId}:schedule`, (data) => {
      socket.emit('schedule-update', data);
    });
  }
});
```

---

## Key Naming Conventions

### Namespace Hierarchy

```
{namespace}:{entity}:{identifier}:{attribute}
```

### Standard Namespaces

| Namespace | Purpose | Example |
|-----------|---------|---------|
| `cache:` | Application cache | `cache:patient:123` |
| `session:` | User sessions | `session:abc-def-ghi` |
| `ratelimit:` | Rate limiting | `ratelimit:login:192.168.1.1` |
| `lock:` | Distributed locks | `lock:batchjob:nightly` |
| `events:` | Pub/Sub channels | `events:patient:123:updates` |
| `queue:` | Job queues | `queue:email:pending` |
| `index:` | Secondary indexes | `index:patient:by-phone:+1234567890` |
| `stats:` | Statistics | `stats:api:requests:2024-02-27` |
| `temp:` | Temporary data | `temp:export:job-123` |
| `config:` | Runtime config | `config:feature-flags` |

### Entity Naming

```
# Good
patient:123
appointment:2024-02-27:456
tenant:abc123:settings
user:john.doe@example.com:sessions

# Avoid
Patient123
patient_123
123_patient
```

### Key Examples by Use Case

```typescript
// Patient data caching
`cache:patient:${patientId}`
`cache:patient:${patientId}:appointments`
`cache:patient:${patientId}:medical-history`

// Provider scheduling
`cache:provider:${providerId}:schedule:${date}`
`cache:provider:${providerId}:availability`

// Multi-tenant isolation
`cache:tenant:${tenantId}:config`
`session:tenant:${tenantId}:user:${userId}`

// Rate limiting
`ratelimit:api:${endpoint}:${userId}`
`ratelimit:login:${ipAddress}`
`ratelimit:sms:${phoneNumber}`

// Distributed locks
`lock:batchjob:${jobName}`
`lock:scheduler:${taskId}`
`lock:migration:${version}`

// Analytics/Stats
`stats:api:${endpoint}:${day}`
`stats:appointments:${status}:${month}`
`stats:users:active:${date}`
```

### Key Length Best Practices

| Aspect | Recommendation |
|--------|----------------|
| Maximum Length | 256 bytes |
| Typical Length | 50-100 characters |
| Separator | Colon (`:`) |
| Case | Lowercase |
| Special Chars | Avoid except separator |

---

## TTL Strategies

### TTL Selection by Data Type

| Data Type | Recommended TTL | Rationale |
|-----------|-----------------|-----------|
| User Session | 24 hours | Security + UX balance |
| API Cache | 1 hour | Data freshness |
| Rate Limit Window | 1-15 minutes | Window size |
| Distributed Lock | 30 seconds | Short, auto-extended |
| Temporary Tokens | 5-15 minutes | Short-lived secrets |
| Feature Flags | No TTL | Until changed |
| Analytics | 7-30 days | Historical data |
| Search Results | 10 minutes | Fresh results |

### Dynamic TTL Based on Usage

```typescript
// adaptive-ttl.ts
async function setWithAdaptiveTTL(
  key: string,
  value: any,
  baseTTL: number
): Promise<void> {
  // Check access frequency
  const accessCount = await redis.incr(`meta:access:${key}`);
  await redis.expire(`meta:access:${key}`, 86400);
  
  // Extend TTL for frequently accessed items
  let ttl = baseTTL;
  if (accessCount > 100) {
    ttl = baseTTL * 2;  // Double TTL for hot items
  }
  
  await redis.setex(key, ttl, JSON.stringify(value));
}
```

### TTL Batch Operations

```typescript
// batch-ttl.ts
async function refreshTTLs(pattern: string, newTTL: number): Promise<void> {
  let cursor = '0';
  
  do {
    const [nextCursor, keys] = await redis.scan(
      cursor,
      'MATCH', pattern,
      'COUNT', 100
    );
    
    cursor = nextCursor;
    
    if (keys.length > 0) {
      const pipeline = redis.pipeline();
      keys.forEach(key => pipeline.expire(key, newTTL));
      await pipeline.exec();
    }
  } while (cursor !== '0');
}

// Usage: Refresh all patient cache TTLs
await refreshTTLs('cache:patient:*', 3600);
```

---

## Client Configuration

### ioredis Configuration (Node.js)

```typescript
// redis-client.ts
import Redis from 'ioredis';

export const redis = new Redis({
  // Connection
  host: process.env.REDIS_HOST || 'redis.data.svc.cluster.local',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || '0'),
  
  // Connection Pool
  connectionName: 'khanect-app',
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  enableOfflineQueue: true,
  
  // Reconnection Strategy
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  
  // Timeouts
  connectTimeout: 10000,
  commandTimeout: 5000,
  keepAlive: 30000,
  
  // Performance
  lazyConnect: false,
  showFriendlyErrorStack: process.env.NODE_ENV !== 'production',
});

// Error handling
redis.on('error', (err) => {
  console.error('Redis error:', err);
});

redis.on('connect', () => {
  console.log('Redis connected');
});

redis.on('reconnecting', () => {
  console.log('Redis reconnecting...');
});
```

### Connection Pooling

```typescript
// connection-pool.ts
import Redis from 'ioredis';

class RedisConnectionPool {
  private connections = new Map<string, Redis>();
  
  getConnection(purpose: string): Redis {
    if (!this.connections.has(purpose)) {
      const connection = new Redis({
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        connectionName: `khanect-${purpose}`,
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => Math.min(times * 50, 2000),
      });
      
      this.connections.set(purpose, connection);
    }
    
    return this.connections.get(purpose)!;
  }
  
  async closeAll(): Promise<void> {
    const closings = Array.from(this.connections.values()).map(conn => 
      conn.quit()
    );
    await Promise.all(closings);
    this.connections.clear();
  }
}

export const pool = new RedisConnectionPool();
```

### Circuit Breaker Pattern

```typescript
// circuit-breaker.ts
class RedisCircuitBreaker {
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private failureCount = 0;
  private lastFailureTime?: number;
  
  constructor(
    private redis: Redis,
    private threshold = 5,
    private timeout = 30000
  ) {}
  
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - (this.lastFailureTime || 0) > this.timeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }
    
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }
  
  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    
    if (this.failureCount >= this.threshold) {
      this.state = 'OPEN';
    }
  }
}
```

---

## Troubleshooting

### Common Issues

#### 1. Connection Timeouts

```typescript
// Problem: ETIMEDOUT errors
// Solution: Check network, increase timeout, add retry

const redis = new Redis({
  connectTimeout: 30000,  // Increase from default 10s
  retryStrategy: (times) => {
    if (times > 10) return null;  // Stop retrying
    return Math.min(times * 100, 3000);
  },
  maxRetriesPerRequest: 5,
});
```

#### 2. Memory Issues

```bash
# Check memory usage
redis-cli INFO memory

# Find large keys
redis-cli --bigkeys

# Check key expiration
redis-cli EVAL "
  local keys = redis.call('keys', ARGV[1])
  local result = {}
  for _, key in ipairs(keys) do
    local ttl = redis.call('ttl', key)
    table.insert(result, {key, ttl})
  end
  return result
" 0 cache:*
```

#### 3. High CPU Usage

```bash
# Find slow queries
redis-cli SLOWLOG GET 10

# Check command stats
redis-cli INFO commandstats

# Monitor commands in real-time
redis-cli MONITOR | head -100
```

#### 4. Cache Stampede

```typescript
// Problem: Multiple requests hit DB when cache expires
// Solution: Use mutex lock during cache miss

async function getWithMutex<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number
): Promise<T> {
  // Try cache first
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  
  // Try to acquire lock
  const lockKey = `mutex:${key}`;
  const lock = await redis.set(lockKey, '1', 'EX', 10, 'NX');
  
  if (lock === 'OK') {
    try {
      // Fetch and cache
      const data = await fetcher();
      await redis.setex(key, ttl, JSON.stringify(data));
      return data;
    } finally {
      await redis.del(lockKey);
    }
  } else {
    // Wait and retry cache
    await new Promise(r => setTimeout(r, 100));
    return getWithMutex(key, fetcher, ttl);
  }
}
```

### Debugging Commands

```bash
# Server info
redis-cli INFO

# Client connections
redis-cli CLIENT LIST
redis-cli CLIENT INFO

# Memory by key pattern
redis-cli --bigkeys

# Slow queries
redis-cli SLOWLOG GET 25
redis-cli SLOWLOG RESET

# Keyspace stats
redis-cli INFO keyspace

# Persistence status
redis-cli INFO persistence

# Replication status
redis-cli INFO replication

# Real-time monitoring
redis-cli MONITOR

# Latency testing
redis-cli --latency
redis-cli --latency-history
redis-cli --intrinsic-latency 100
```

---

**Related Documents:**
- [EVID-P08-redis-deployment-20260227.yaml](./EVID-P08-redis-deployment-20260227.yaml) - Kubernetes manifests
- [EVID-P08-redis-config-20260227.md](./EVID-P08-redis-config-20260227.md) - Configuration guide
- [EVID-P08-redis-security-20260227.md](./EVID-P08-redis-security-20260227.md) - Security configuration
- [EVID-P08-redis-monitoring-20260227.yaml](./EVID-P08-redis-monitoring-20260227.yaml) - Monitoring setup
