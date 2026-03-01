# Supabase PostgreSQL Configuration for Healthcare Workloads

**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Project:** Khanect Omni Health (Hospital Management SaaS)  
**Target:** BLR1 DOKS Cluster (Namespace: supabase)  
**Date:** 2026-02-27  
**Document ID:** EVID-P07-supabase-postgres-config-20260227

---

## 1. Required Extensions

### 1.1 Core Healthcare Extensions

| Extension | Purpose | HIPAA Relevance |
|-----------|---------|-----------------|
| `pgjwt` | JWT generation and validation | Auth token handling |
| `uuid-ossp` | UUID generation | PHI anonymization |
| `pgcrypto` | Cryptographic functions | Data encryption at rest |
| `pg_stat_statements` | Query performance tracking | Audit and optimization |

### 1.2 Additional Extensions

| Extension | Purpose | Use Case |
|-----------|---------|----------|
| `pg_trgm` | Trigram text similarity | Patient name fuzzy search |
| `fuzzystrmatch` | String matching functions | Record deduplication |

---

## 2. Extension Installation SQL

```sql
-- ============================================================
-- Supabase Healthcare Extensions Installation
-- Run as postgres superuser
-- ============================================================

-- Core extensions
CREATE EXTENSION IF NOT EXISTS "pgjwt" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA extensions;

-- Search and matching extensions
CREATE EXTENSION IF NOT EXISTS "pg_trgm" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "fuzzystrmatch" WITH SCHEMA extensions;

-- Realtime publication (required for Realtime service)
DROP PUBLICATION IF EXISTS supabase_realtime;
CREATE PUBLICATION supabase_realtime FOR ALL TABLES;

-- Grant usage on extensions schema
GRANT USAGE ON SCHEMA extensions TO anon, authenticated, service_role;

-- Verify installation
SELECT * FROM pg_extension WHERE extname IN ('pgjwt', 'uuid-ossp', 'pgcrypto', 'pg_stat_statements', 'pg_trgm', 'fuzzystrmatch');
```

---

## 3. Postgres Parameters Tuning

### 3.1 Memory Configuration

```ini
# Resource allocation (8 CPU, 16Gi memory constraint)
shared_buffers = 512MB                    # 25% of available memory
effective_cache_size = 1536MB             # 75% of available memory
work_mem = 2621kB                         # Per-operation memory
maintenance_work_mem = 128MB              # VACUUM, CREATE INDEX operations
```

### 3.2 Connection Settings

```ini
# Connection limits (with PgBouncer)
max_connections = 200                     # Maximum backend connections
superuser_reserved_connections = 3        # Reserved for admin
```

### 3.3 WAL (Write-Ahead Logging) Configuration

```ini
# Checkpoint and WAL settings
checkpoint_completion_target = 0.9        # Spread checkpoint I/O
wal_buffers = 16MB                        # WAL buffer size
min_wal_size = 1GB                        # Minimum WAL segments
max_wal_size = 4GB                        # Maximum WAL segments
```

### 3.4 Query Planner Settings

```ini
# Planner configuration
random_page_cost = 1.1                    # SSD-optimized (DigitalOcean)
effective_io_concurrency = 200            # Concurrent disk I/O
default_statistics_target = 100           # ANALYZE sample size
```

---

## 4. Connection Pooling with PgBouncer

### 4.1 PgBouncer Configuration

```ini
; PgBouncer configuration for healthcare workloads
; File: pgbouncer.ini

[databases]
postgres = host=supabase-database port=5432 dbname=postgres

[pgbouncer]
listen_port = 5432
listen_addr = 0.0.0.0
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt

; Pool settings
pool_mode = transaction                   ; Transaction-level pooling
max_client_conn = 1000                    ; Max frontend connections
default_pool_size = 20                    ; Default connections per pool
min_pool_size = 5                         ; Minimum kept connections
reserve_pool_size = 10                    ; Emergency pool
reserve_pool_timeout = 3                  ; Seconds before reserve pool
max_db_connections = 100                  ; Max per database
max_user_connections = 100                ; Max per user

; Connection settings
server_idle_timeout = 600                 ; 10 minutes
server_lifetime = 3600                    ; 1 hour
server_connect_timeout = 15               ; Connection attempt timeout
client_login_timeout = 60                 ; Client auth timeout
autodb_idle_timeout = 3600                ; Auto database timeout

; Logging (HIPAA audit)
log_connections = 1
log_disconnections = 1
log_pooler_errors = 1
stats_period = 60
```

### 4.2 User List Configuration

```ini
; userlist.txt
; Format: "username" "password"
"postgres" "SCRAM-SHA-256$4096:..."
"authenticator" "SCRAM-SHA-256$4096:..."
"supabase_admin" "SCRAM-SHA-256$4096:..."
```

---

## 5. Replication Configuration

### 5.1 Logical Replication (for Realtime)

```ini
# postgresql.conf - Logical replication settings
wal_level = logical                       ; Required for logical replication
max_replication_slots = 10                ; Max replication slots
max_wal_senders = 10                      ; Max WAL sender processes
max_logical_replication_workers = 4       ; Logical replication workers
```

### 5.2 Replication Slot Management

```sql
-- Create replication slot for Realtime
SELECT pg_create_logical_replication_slot('supabase_realtime_replication_slot', 'pgoutput');

-- Verify slot
SELECT slot_name, plugin, slot_type, active FROM pg_replication_slots;

-- Monitor slot lag
SELECT slot_name, confirmed_flush_lsn, pg_current_wal_lsn(), 
       pg_current_wal_lsn() - confirmed_flush_lsn AS lsn_distance
FROM pg_replication_slots;
```

---

## 6. Maintenance Windows and VACUUM Strategy

### 6.1 Autovacuum Configuration

```ini
# Autovacuum tuning for healthcare workloads
autovacuum = on
autovacuum_max_workers = 3
autovacuum_naptime = 1min
autovacuum_vacuum_threshold = 50
autovacuum_analyze_threshold = 50
autovacuum_vacuum_scale_factor = 0.1
autovacuum_analyze_scale_factor = 0.1
autovacuum_vacuum_cost_delay = 2ms
autovacuum_vacuum_cost_limit = 1000

# Aggressive autovacuum for high-churn tables
autovacuum_vacuum_insert_scale_factor = 0.2
autovacuum_vacuum_insert_threshold = 1000
```

### 6.2 Table-Specific VACUUM Settings

```sql
-- High-frequency tables (appointments, audit logs)
ALTER TABLE appointments SET (
    autovacuum_vacuum_scale_factor = 0.05,
    autovacuum_analyze_scale_factor = 0.025,
    autovacuum_vacuum_cost_limit = 2000
);

ALTER TABLE audit_logs SET (
    autovacuum_vacuum_scale_factor = 0.02,
    autovacuum_vacuum_insert_scale_factor = 0.02
);

-- Partitioned tables
ALTER TABLE ONLY patient_records SET (
    autovacuum_enabled = false  -- Manage partitions individually
);
```

### 6.3 Scheduled Maintenance Windows

```sql
-- Create maintenance schedule function
CREATE OR REPLACE FUNCTION schedule_maintenance()
RETURNS void AS $$
BEGIN
    -- Run during low-activity hours (2 AM - 4 AM IST)
    -- Full vacuum on specific tables
    VACUUM ANALYZE appointments;
    VACUUM ANALYZE audit_logs;
    VACUUM ANALYZE sync_queue;
    
    -- Reindex critical indexes
    REINDEX INDEX CONCURRENTLY idx_appointments_patient_id;
    REINDEX INDEX CONCURRENTLY idx_audit_logs_timestamp;
END;
$$ LANGUAGE plpgsql;

-- Schedule via cron (pg_cron extension)
SELECT cron.schedule('nightly-maintenance', '0 2 * * *', 'SELECT schedule_maintenance()');
```

---

## 7. HIPAA Compliance Logging

### 7.1 Audit Logging Configuration

```ini
# Comprehensive logging for HIPAA audit trails
log_min_duration_statement = 1000         ; Log slow queries (>1s)
log_checkpoints = on
log_connections = on
log_disconnections = on
log_lock_waits = on
log_temp_files = 0                        ; Log all temp files
log_autovacuum_min_duration = 0           ; Log all autovacuum

# Detailed log format
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
log_statement = 'ddl'                     ; Log schema changes
log_replication_commands = on
log_hostname = on
```

### 7.2 PHI Access Logging

```sql
-- Create audit table for PHI access
CREATE TABLE IF NOT EXISTS phi_access_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    accessed_at TIMESTAMPTZ DEFAULT NOW(),
    user_id UUID REFERENCES auth.users(id),
    table_name TEXT NOT NULL,
    record_id UUID,
    operation TEXT NOT NULL,
    client_ip INET,
    user_agent TEXT,
    session_id TEXT
);

-- Index for efficient querying
CREATE INDEX idx_phi_access_log_user_time ON phi_access_log(user_id, accessed_at);
CREATE INDEX idx_phi_access_log_table_time ON phi_access_log(table_name, accessed_at);

-- Row-Level Security for audit log
ALTER TABLE phi_access_log ENABLE ROW LEVEL SECURITY;

-- Only service role can read audit logs
CREATE POLICY phi_access_log_admin_only ON phi_access_log
    FOR SELECT USING (auth.role() = 'service_role');
```

---

## 8. Backup Configuration

### 8.1 WAL-G Configuration

```yaml
# WAL-G backup configuration
# Environment variables for backup
WALG_S3_PREFIX: "s3://khanect-backups/postgres"
WALG_S3_ENDPOINT: "https://blr1.digitaloceanspaces.com"
WALG_S3_REGION: "blr1"
AWS_ACCESS_KEY_ID: "${BACKUP_ACCESS_KEY}"
AWS_SECRET_ACCESS_KEY: "${BACKUP_SECRET_KEY}"

# Backup settings
WALG_COMPRESSION_METHOD: "lz4"
WALG_DISK_RATE_LIMIT: "41943040"          ; 40MB/s
WALG_NETWORK_RATE_LIMIT: "41943040"       ; 40MB/s
WALG_UPLOAD_CONCURRENCY: 4
WALG_DOWNLOAD_CONCURRENCY: 4

# Retention policy
WALG_RETAIN_WAL_HOURS: 168                  ; 7 days of WAL
WALG_RETAIN_BACKUP_COUNT: 30                ; 30 full backups
```

### 8.2 Backup Schedule

```bash
#!/bin/bash
# /usr/local/bin/postgres-backup.sh

# Full backup daily at 3 AM IST
0 3 * * * /usr/local/bin/wal-g backup-push /var/lib/postgresql/data

# WAL archival continuous
# Configured in postgresql.conf:
# archive_mode = on
# archive_command = '/usr/local/bin/wal-g wal-push %p'
# archive_timeout = 60
```

---

## 9. Monitoring Queries

### 9.1 Connection Monitoring

```sql
-- Active connections
SELECT datname, usename, state, count(*)
FROM pg_stat_activity
WHERE datname = 'postgres'
GROUP BY datname, usename, state;

-- Long-running queries
SELECT pid, usename, query, now() - query_start AS duration
FROM pg_stat_activity
WHERE state = 'active'
AND now() - query_start > interval '5 minutes';
```

### 9.2 Performance Monitoring

```sql
-- Slow query analysis
SELECT query, calls, total_exec_time, mean_exec_time, rows
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 20;

-- Table bloat estimation
SELECT schemaname, tablename, 
       pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 20;
```

### 9.3 Replication Monitoring

```sql
-- Replication lag
SELECT client_addr, state, sent_lsn, write_lsn, flush_lsn, replay_lsn,
       pg_size_pretty(pg_wal_lsn_diff(sent_lsn, replay_lsn)) AS lag
FROM pg_stat_replication;

-- Slot health
SELECT slot_name, active, restart_lsn, confirmed_flush_lsn
FROM pg_replication_slots;
```

---

## 10. Complete postgresql.conf

```ini
# =============================================================================
# PostgreSQL Configuration - Khanect Omni Health
# Phase 07: Self-Hosted Supabase Platform Build
# =============================================================================

# -----------------------------------------------------------------------------
# CONNECTIONS AND AUTHENTICATION
# -----------------------------------------------------------------------------
listen_addresses = '*'
port = 5432
max_connections = 200
superuser_reserved_connections = 3
password_encryption = scram-sha-256

# -----------------------------------------------------------------------------
# RESOURCE USAGE
# -----------------------------------------------------------------------------
shared_buffers = 512MB
effective_cache_size = 1536MB
work_mem = 2621kB
maintenance_work_mem = 128MB
max_parallel_workers = 4
max_parallel_workers_per_gather = 2
max_worker_processes = 8

# -----------------------------------------------------------------------------
# WRITE-AHEAD LOGGING
# -----------------------------------------------------------------------------
wal_level = logical
wal_buffers = 16MB
max_wal_size = 4GB
min_wal_size = 1GB
checkpoint_completion_target = 0.9
checkpoint_timeout = 10min
archive_mode = on
archive_command = '/usr/local/bin/wal-g wal-push %p'
archive_timeout = 60

# -----------------------------------------------------------------------------
# REPLICATION
# -----------------------------------------------------------------------------
max_wal_senders = 10
max_replication_slots = 10
max_logical_replication_workers = 4

# -----------------------------------------------------------------------------
# QUERY TUNING
# -----------------------------------------------------------------------------
random_page_cost = 1.1
effective_io_concurrency = 200
default_statistics_target = 100

# -----------------------------------------------------------------------------
# AUTOVACUUM
# -----------------------------------------------------------------------------
autovacuum = on
autovacuum_max_workers = 3
autovacuum_naptime = 1min
autovacuum_vacuum_threshold = 50
autovacuum_analyze_threshold = 50
autovacuum_vacuum_scale_factor = 0.1
autovacuum_analyze_scale_factor = 0.1

# -----------------------------------------------------------------------------
# CLIENT CONNECTION DEFAULTS
# -----------------------------------------------------------------------------
client_min_messages = notice
log_min_messages = warning
log_min_error_statement = error

# -----------------------------------------------------------------------------
# LOCK MANAGEMENT
# -----------------------------------------------------------------------------
deadlock_timeout = 1s
max_locks_per_transaction = 64

# -----------------------------------------------------------------------------
# VERSION AND PLATFORM COMPATIBILITY
# -----------------------------------------------------------------------------
standard_conforming_strings = on
escape_string_warning = on
lo_compat_privileges = off

# -----------------------------------------------------------------------------
# ERROR HANDLING
# -----------------------------------------------------------------------------
exit_on_error = off
restart_after_crash = on

# -----------------------------------------------------------------------------
# CONFIG FILE INCLUDES
# -----------------------------------------------------------------------------
include_dir = 'conf.d'
```

---

## 11. Resource Allocation Summary

| Component | CPU Request | CPU Limit | Memory Request | Memory Limit |
|-----------|-------------|-----------|----------------|--------------|
| Postgres | 1000m | 4000m | 2048Mi | 8192Mi |
| PgBouncer | 100m | 500m | 128Mi | 512Mi |
| **Total** | **1100m** | **4500m** | **2176Mi** | **8704Mi** |

**Phase 06 Quotas:** 8 CPU, 16Gi memory, 15 pods  
**Allocated:** ~4.5 CPU, ~8.5Gi memory  
**Buffer:** ~3.5 CPU, ~7.5Gi memory for other services

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Platform Team | Initial configuration |
