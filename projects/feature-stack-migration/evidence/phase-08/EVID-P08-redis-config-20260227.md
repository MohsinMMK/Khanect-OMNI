# Redis Configuration Guide
## Khanect Omni Health - Phase 08: Redis And Temporal Workflow Platform

**Document ID:** EVID-P08-redis-config-20260227  
**Version:** 1.0  
**Date:** 2026-02-27  
**Target:** BLR1 DOKS cluster, namespace: data  

---

## Table of Contents

1. [Overview](#overview)
2. [Core Configuration Parameters](#core-configuration-parameters)
3. [Persistence Strategy](#persistence-strategy)
4. [Eviction Policies](#eviction-policies)
5. [Memory Management](#memory-management)
6. [Connection Management](#connection-management)
7. [Backup Considerations](#backup-considerations)
8. [Performance Tuning](#performance-tuning)
9. [Troubleshooting](#troubleshooting)

---

## Overview

This document details the Redis configuration for Khanect Omni Health's production environment. Redis is deployed as a StatefulSet in the `data` namespace, serving multiple critical functions:

- **Caching:** Application data caching with LRU eviction
- **Sessions:** User session storage with TTL
- **Rate Limiting:** Distributed rate limiting for API endpoints
- **Pub/Sub:** Real-time notifications and cache invalidation
- **Distributed Locks:** Coordination for temporal workflows and background jobs

---

## Core Configuration Parameters

### Network Configuration

```conf
bind 0.0.0.0              # Bind to all interfaces (controlled by NetworkPolicy)
port 6379                 # Standard Redis port
tcp-backlog 511           # TCP listen backlog
timeout 300               # Close connection after 300s idle
tcp-keepalive 60          # TCP keepalive interval in seconds
```

**Rationale:**
- `bind 0.0.0.0` is used with Kubernetes NetworkPolicy for fine-grained access control
- `tcp-keepalive` prevents connection leaks from dead clients in containerized environments

### Security Configuration

```conf
protected-mode yes        # Enable protected mode
requirepass <password>    # Set via environment variable from Secret
```

**Healthcare Compliance:**
- Authentication required for all connections
- Password stored in Kubernetes Secret
- Network policies restrict access to authorized namespaces

---

## Persistence Strategy

### AOF (Append Only File) - Primary Persistence

```conf
appendonly yes                    # Enable AOF persistence
appendfilename "appendonly.aof"   # AOF filename
appendfsync everysec              # fsync every second (balance of speed/safety)
no-appendfsync-on-rewrite no      # Don't fsync during rewrite
auto-aof-rewrite-percentage 100   # Rewrite when AOF doubles in size
auto-aof-rewrite-min-size 64mb    # Minimum size before rewrite
aof-load-truncated yes            # Load truncated AOF on startup
aof-use-rdb-preamble yes          # Use RDB preamble for faster rewrites
```

**Configuration Rationale:**

| Parameter | Value | Reason |
|-----------|-------|--------|
| `appendfsync` | `everysec` | Balances durability with performance. Maximum 1 second of data loss. |
| `auto-aof-rewrite-percentage` | `100` | Rewrite when file doubles to prevent excessive growth |
| `aof-use-rdb-preamble` | `yes` | Faster AOF rewrites using RDB format for bulk data |

### RDB (Redis Database) - Backup Persistence

```conf
save 900 1               # Save after 900s if 1 key changed
save 300 10              # Save after 300s if 10 keys changed
save 60 10000            # Save after 60s if 10000 keys changed
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb
dir /data
```

**Dual Persistence Strategy:**
- **AOF** provides the best durability (fsync every second)
- **RDB** provides point-in-time snapshots for disaster recovery
- Both formats loaded on startup for maximum data recovery

### Persistence Performance Impact

| Workload | Expected Impact |
|----------|----------------|
| Write-heavy | ~10-15% overhead from AOF fsync everysec |
| Read-heavy | Negligible impact |
| AOF Rewrite | Brief CPU spike, temporary disk I/O increase |

---

## Eviction Policies

### Primary Eviction Policy

```conf
maxmemory 3gb
maxmemory-policy allkeys-lru
maxmemory-samples 5
```

### Policy Selection by Use Case

| Use Case | Recommended Policy | Rationale |
|----------|-------------------|-----------|
| **Caching** | `allkeys-lru` | Remove least recently used keys when memory full |
| **Sessions** | `volatile-ttl` | Remove keys with shortest TTL first |
| **Rate Limiting** | `allkeys-lru` | Recent rate limit windows preserved |
| **Pub/Sub** | `noeviction` | Don't evict; fail writes if memory full |
| **Locks** | `noeviction` | Critical locks should never be evicted |

### Available Policies

```conf
# volatile-lru      -> Evict using LRU among keys with expire set
# allkeys-lru       -> Evict any key using LRU (DEFAULT FOR CACHING)
# volatile-lfu      -> Evict using LFU among keys with expire set
# allkeys-lfu       -> Evict any key using LFU
# volatile-random   -> Random eviction among keys with expire set
# allkeys-random    -> Random eviction of any key
# volatile-ttl      -> Evict keys with shortest TTL
# noeviction        -> Return errors on write when memory limit reached
```

### Approximate LRU Algorithm

Redis uses an **approximate LRU algorithm** for performance:
- Samples 5 keys (configurable via `maxmemory-samples`)
- Evicts the oldest from the sample
- Provides good approximation of true LRU with O(1) complexity

---

## Memory Management

### Memory Configuration

```conf
maxmemory 3gb             # Maximum memory usage (1Gi buffer from pod limit)
maxmemory-policy allkeys-lru
maxmemory-samples 5       # Sample size for LRU/LFU eviction
```

### Memory Breakdown

| Component | Allocation |
|-----------|------------|
| Data Storage | ~2.5 GiB |
| AOF Buffer | ~256 MiB |
| Client Buffers | ~128 MiB |
| Replication Backlog | ~1 MiB |
| Reserved Overhead | ~128 MiB |
| **Total** | **~3 GiB** |

### Memory Optimization Tips

1. **Use Hash Maps for Objects:**
   ```redis
   # Instead of:
   SET user:1000:name "John"
   SET user:1000:email "john@example.com"
   
   # Use:
   HMSET user:1000 name "John" email "john@example.com"
   ```

2. **Enable Compression:**
   - `rdbcompression yes` for RDB snapshots
   - Consider client-side compression for large values

3. **Use Small Keys:**
   - Shorter key names = less memory overhead
   - Use abbreviations: `u:1000` instead of `user:1000:profile`

---

## Connection Management

### Connection Limits

```conf
maxclients 10000          # Maximum client connections
tcp-backlog 511           # TCP listen backlog
```

### Connection Buffer Configuration

```conf
client-output-buffer-limit normal 0 0 0           # No limit for normal clients
client-output-buffer-limit replica 256mb 64mb 60  # Replica sync buffer
client-output-buffer-limit pubsub 32mb 8mb 60     # Pub/sub client buffer
```

### Connection Pooling Recommendations

| Client Type | Pool Size | Notes |
|-------------|-----------|-------|
| Web Application | 10-20 per instance | Adjust based on request concurrency |
| Background Workers | 5-10 per worker | Long-lived connections |
| Temporal Workers | 5-15 per worker | For workflow state caching |

### Monitoring Connections

```bash
# View connected clients
redis-cli CLIENT LIST

# View client connection info
redis-cli INFO clients

# Kill specific client
redis-cli CLIENT KILL <ip>:<port>
```

---

## Backup Considerations

### Automated Backups

#### 1. RDB Snapshot Backup (Kubernetes CronJob)

```yaml
# Run every 6 hours
schedule: "0 */6 * * *"
command:
  - /bin/sh
  - -c
  - |
    redis-cli -a $REDIS_PASSWORD --rdb /backup/redis-$(date +%Y%m%d-%H%M%S).rdb
    # Upload to object storage (S3/Spaces)
    s3cmd put /backup/*.rdb s3://khanect-redis-backups/
```

#### 2. AOF Backup Strategy

- AOF files are persisted to PVC (`/data/appendonly.aof`)
- PVC snapshots via storage provider
- Regular AOF rewrites keep file size manageable

### Backup Schedule

| Backup Type | Frequency | Retention | Storage |
|-------------|-----------|-----------|---------|
| RDB Snapshot | Every 6 hours | 7 days | DO Spaces |
| PVC Snapshot | Daily | 30 days | DO Block Storage |
| AOF File | Continuous | N/A | Persistent Volume |

### Disaster Recovery

#### RTO/RPO Targets

| Metric | Target | Implementation |
|--------|--------|----------------|
| RPO | < 1 minute | AOF fsync everysec |
| RTO | < 5 minutes | Automated StatefulSet recovery |

#### Recovery Procedures

1. **Pod Failure:**
   ```bash
   # StatefulSet automatically recreates pod
   # PVC retains data
   kubectl rollout status statefulset/redis -n data
   ```

2. **Complete Data Loss:**
   ```bash
   # Restore from RDB backup
   kubectl cp redis-backup.rdb data/redis-0:/data/dump.rdb
   kubectl exec -it redis-0 -n data -- redis-cli SHUTDOWN NOSAVE
   # Pod restarts and loads RDB
   ```

---

## Performance Tuning

### Kernel Tuning

```bash
# Recommended sysctl settings for Redis nodes
vm.overcommit_memory = 1
vm.swappiness = 10
net.core.somaxconn = 511
```

### Redis Performance Tips

1. **Pipelining:** Batch commands to reduce round-trips
   ```javascript
   const pipeline = redis.pipeline();
   for (let i = 0; i < 100; i++) {
     pipeline.set(`key:${i}`, `value:${i}`);
   }
   await pipeline.exec();
   ```

2. **Lua Scripts:** Atomic operations for complex logic
   ```lua
   -- Rate limiting script
   local key = KEYS[1]
   local limit = tonumber(ARGV[1])
   local window = tonumber(ARGV[2])
   
   local current = redis.call('GET', key)
   if not current then
     redis.call('SET', key, 1, 'EX', window)
     return 1
   end
   
   current = tonumber(current)
   if current >= limit then
     return 0
   end
   
   redis.call('INCR', key)
   return 1
   ```

3. **Connection Pooling:** Reuse connections across requests

### Monitoring Performance

```bash
# Redis statistics
redis-cli INFO stats

# Command statistics
redis-cli INFO commandstats

# Memory usage
redis-cli INFO memory

# Slow queries
redis-cli SLOWLOG GET 10
```

---

## Troubleshooting

### Common Issues

#### High Memory Usage

```bash
# Identify large keys
redis-cli --bigkeys

# Memory analysis per key pattern
redis-cli EVAL "
  local keys = redis.call('keys', ARGV[1])
  local result = {}
  for _, key in ipairs(keys) do
    local size = redis.call('memory', 'usage', key)
    table.insert(result, {key, size})
  end
  return result
" 0 user:*
```

#### Connection Issues

```bash
# Check connection count
redis-cli INFO clients | grep connected_clients

# List blocked clients
redis-cli CLIENT LIST | grep blocked

# Check for slow queries causing blocks
redis-cli SLOWLOG GET 25
```

#### Replication Lag (if using replicas)

```bash
# Check replication status
redis-cli INFO replication

# Monitor replication lag
watch -n 1 'redis-cli INFO replication | grep master_last_io_seconds_ago'
```

### Health Check Commands

```bash
# Basic connectivity
redis-cli PING

# Auth test
redis-cli AUTH <password> PING

# Memory check
redis-cli INFO memory | grep used_memory_human

# Check for blocked clients
redis-cli INFO clients | grep blocked_clients
```

---

## Appendix: Configuration Summary

| Category | Setting | Value |
|----------|---------|-------|
| **Memory** | maxmemory | 3gb |
| **Memory** | maxmemory-policy | allkeys-lru |
| **Persistence** | appendonly | yes |
| **Persistence** | appendfsync | everysec |
| **Connections** | maxclients | 10000 |
| **Network** | tcp-keepalive | 60 |
| **Network** | timeout | 300 |

---

**Next Steps:**
- Review [EVID-P08-redis-security-20260227.md](./EVID-P08-redis-security-20260227.md) for security hardening
- Review [EVID-P08-redis-usage-guide-20260227.md](./EVID-P08-redis-usage-guide-20260227.md) for application patterns
