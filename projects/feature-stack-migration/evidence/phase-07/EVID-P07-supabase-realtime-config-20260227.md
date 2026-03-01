# Supabase Realtime Configuration

**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Project:** Khanect Omni Health (Hospital Management SaaS)  
**Target:** BLR1 DOKS Cluster (Namespace: supabase)  
**Date:** 2026-02-27  
**Document ID:** EVID-P07-supabase-realtime-config-20260227

---

## 1. Overview

Supabase Realtime provides real-time database changes, broadcast messaging, and presence tracking for healthcare applications. It uses Postgres logical replication to stream changes to connected clients.

---

## 2. Service Configuration

### 2.1 Core Settings

| Setting | Value | Description |
|---------|-------|-------------|
| `PORT` | 4000 | Realtime API port |
| `METRICS_PORT` | 4001 | Prometheus metrics port |
| `LOG_LEVEL` | info | Logging verbosity |
| `MAX_CONNECTIONS` | 1000 | Max WebSocket connections |

### 2.2 Database Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| `DB_HOST` | supabase-database | Postgres hostname |
| `DB_PORT` | 5432 | Postgres port |
| `DB_NAME` | postgres | Database name |
| `DB_USER` | postgres | Database user |
| `DB_SSL` | false | SSL mode (internal cluster) |
| `DB_POOL_SIZE` | 10 | Connection pool size |

---

## 3. Channel Authorization (RLS-Based)

### 3.1 Authorization Modes

Realtime supports three authorization modes:

| Mode | Security | Use Case |
|------|----------|----------|
| `RLS` | High | Production (HIPAA-compliant) |
| `jwt` | Medium | Development |
| `anonymous` | Low | Testing only |

### 3.2 RLS Authorization Configuration

```ini
# Use RLS for HIPAA compliance
REPLICATION_MODE=RLS

# JWT validation
JWT_SECRET=${JWT_SECRET}
JWT_CLAIMS_VALIDATORS={"iss": "supabase", "aud": "authenticated"}

# Schema for realtime
DB_AFTER_CONNECT_QUERY=SET search_path TO _realtime
```

### 3.3 RLS Policies for Realtime

```sql
-- Enable RLS on Realtime tables
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE realtime.channels ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see messages from their tenant
CREATE POLICY tenant_isolation_messages ON realtime.messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND tenant_id = realtime.messages.tenant_id
        )
    );

-- Policy: Users can only broadcast to their tenant channels
CREATE POLICY tenant_broadcast ON realtime.messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND tenant_id = realtime.messages.tenant_id
        )
    );
```

---

## 4. Broadcast and Presence Settings

### 4.1 Broadcast Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| `MAX_EVENTS_PER_SECOND` | 100 | Rate limit per client |
| `MAX_CHANNEL_JOIN_RATE` | 100 | Channel joins per second |
| `MAX_JOIN_POINTS` | 100 | Concurrent channel joins |

### 4.2 Presence Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| `PRESENCE_MAX_PARTICIPANTS` | 100 | Max presence users per channel |
| `PRESENCE_MAX_KEY_LENGTH` | 100 | Max key length |
| `PRESENCE_MAX_VALUE_SIZE` | 10240 | Max value size (10KB) |

### 4.3 Presence Implementation

```typescript
// Client-side presence tracking
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    'https://supabase.blr1.khanect.io',
    'your-anon-key'
);

// Track online staff
const room = supabase.channel('staff-presence', {
    config: {
        presence: {
            key: userId,
        },
    },
});

room
    .on('presence', { event: 'sync' }, () => {
        const newState = room.presenceState();
        console.log('Online staff:', newState);
    })
    .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('Staff joined:', key, newPresences);
    })
    .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('Staff left:', key, leftPresences);
    })
    .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
            await room.track({
                user_id: userId,
                full_name: 'Dr. Smith',
                department: 'Cardiology',
                status: 'available',
                last_seen: new Date().toISOString(),
            });
        }
    });
```

---

## 5. Connection Limits

### 5.1 Client Connection Limits

| Limit | Value | Description |
|-------|-------|-------------|
| `MAX_CONNECTIONS` | 1000 | Total concurrent WebSockets |
| `MAX_CONCURRENT_USERS` | 1000 | Max authenticated users |
| `MAX_CHANNEL_JOIN_RATE` | 100/s | Rate of channel joins |
| `MAX_EVENTS_PER_SECOND` | 100/s | Events per client |

### 5.2 Connection Pooling

```ini
# Database pool settings
DB_POOL_SIZE=10
DB_QUEUE_TARGET=5000

# WebSocket settings
WEBSOCKET_TIMEOUT=60000
WEBSOCKET_TRANSPORT=websocket
```

### 5.3 Load Balancing

```yaml
# Kong upstream configuration for Realtime
upstreams:
  - name: realtime_upstream
    algorithm: least-connections
    healthchecks:
      active:
        healthy:
          interval: 5
          successes: 2
        unhealthy:
          interval: 5
          http_failures: 3
        http_path: /health
    targets:
      - target: supabase-realtime-0:4000
        weight: 100
      - target: supabase-realtime-1:4000
        weight: 100
```

---

## 6. WebSocket Configuration

### 6.1 WebSocket Settings

| Setting | Value | Description |
|---------|-------|-------------|
| `WEBSOCKET_TIMEOUT` | 60000 | Connection timeout (ms) |
| `WEBSOCKET_TRANSPORT` | websocket | Transport type |
| `SECURE_CHANNELS` | true | Require JWT for channels |

### 6.2 WebSocket Protocol

```javascript
// Phoenix Channel Protocol (used by Realtime)
const socket = new Socket('wss://supabase.blr1.khanect.io/realtime/v1', {
    params: {
        apikey: 'your-anon-key',
        vsn: '1.0.0'
    },
    heartbeatIntervalMs: 30000
});

socket.connect();

const channel = socket.channel('realtime:public:appointments', {
    user_token: 'jwt-token'
});

channel
    .join()
    .receive('ok', resp => console.log('Joined:', resp))
    .receive('error', resp => console.log('Error:', resp));

// Listen for database changes
channel.on('INSERT', payload => {
    console.log('New appointment:', payload);
});

channel.on('UPDATE', payload => {
    console.log('Updated appointment:', payload);
});

channel.on('DELETE', payload => {
    console.log('Deleted appointment:', payload);
});
```

### 6.3 Client Configuration

```typescript
// Supabase client with Realtime
const supabase = createClient(
    'https://supabase.blr1.khanect.io',
    'your-anon-key',
    {
        realtime: {
            params: {
                eventsPerSecond: 10,
            },
            timeout: 60000,
            heartbeatIntervalMs: 30000,
        },
    }
);
```

---

## 7. Postgres Logical Replication

### 7.1 Replication Configuration

```ini
# postgresql.conf
wal_level = logical
max_replication_slots = 10
max_wal_senders = 10
```

### 7.2 Publication Setup

```sql
-- Create publication for all tables
DROP PUBLICATION IF EXISTS supabase_realtime;
CREATE PUBLICATION supabase_realtime FOR ALL TABLES;

-- Or specific tables only
CREATE PUBLICATION supabase_realtime FOR TABLE 
    public.appointments,
    public.patients,
    public.tasks,
    public.audit_logs;

-- Add tables to existing publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.new_table;

-- Remove tables
ALTER PUBLICATION supabase_realtime DROP TABLE public.sensitive_table;
```

### 7.3 Replication Slot Management

```sql
-- Create replication slot
SELECT pg_create_logical_replication_slot(
    'supabase_realtime_replication_slot', 
    'pgoutput'
);

-- View replication slots
SELECT 
    slot_name, 
    plugin, 
    slot_type, 
    database, 
    active,
    restart_lsn,
    confirmed_flush_lsn
FROM pg_replication_slots;

-- Monitor slot lag
SELECT 
    slot_name,
    pg_size_pretty(pg_wal_lsn_diff(
        pg_current_wal_lsn(), 
        confirmed_flush_lsn
    )) AS lag
FROM pg_replication_slots;

-- Drop slot (when needed)
SELECT pg_drop_replication_slot('supabase_realtime_replication_slot');
```

---

## 8. Example: Realtime Subscription for Appointments

### 8.1 Database Schema

```sql
-- Appointments table with Realtime support
CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES public.patients(id),
    provider_id UUID REFERENCES public.profiles(id),
    tenant_id UUID REFERENCES public.tenants(id),
    scheduled_at TIMESTAMPTZ NOT NULL,
    status TEXT DEFAULT 'scheduled',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- RLS: Providers see their own appointments
CREATE POLICY provider_appointments ON public.appointments
    FOR SELECT USING (
        provider_id = auth.uid() 
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND role IN ('admin', 'super_admin')
        )
    );

-- RLS: Patients see their own appointments
CREATE POLICY patient_appointments ON public.appointments
    FOR SELECT USING (
        patient_id = auth.uid()
    );
```

### 8.2 Client Subscription

```typescript
// React hook for appointment subscriptions
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useAppointments(tenantId: string) {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initial fetch
        fetchAppointments();

        // Realtime subscription
        const subscription = supabase
            .channel('appointments-changes')
            .on(
                'postgres_changes',
                {
                    event: '*', // INSERT, UPDATE, DELETE
                    schema: 'public',
                    table: 'appointments',
                    filter: `tenant_id=eq.${tenantId}`,
                },
                (payload) => {
                    handleRealtimeChange(payload);
                }
            )
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, [tenantId]);

    const fetchAppointments = async () => {
        const { data, error } = await supabase
            .from('appointments')
            .select('*')
            .eq('tenant_id', tenantId)
            .order('scheduled_at', { ascending: true });
        
        if (data) {
            setAppointments(data);
            setLoading(false);
        }
    };

    const handleRealtimeChange = (payload: any) => {
        const { eventType, new: newRecord, old: oldRecord } = payload;

        switch (eventType) {
            case 'INSERT':
                setAppointments(prev => [...prev, newRecord]);
                showNotification('New appointment scheduled');
                break;
            
            case 'UPDATE':
                setAppointments(prev =>
                    prev.map(appt =>
                        appt.id === newRecord.id ? newRecord : appt
                    )
                );
                showNotification('Appointment updated');
                break;
            
            case 'DELETE':
                setAppointments(prev =>
                    prev.filter(appt => appt.id !== oldRecord.id)
                );
                showNotification('Appointment cancelled');
                break;
        }
    };

    return { appointments, loading };
}
```

### 8.3 Mobile Implementation (React Native)

```typescript
// React Native Realtime subscription
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { supabase } from '@/lib/supabase';

export function useMobileAppointments(tenantId: string) {
    useEffect(() => {
        let subscription: RealtimeChannel;

        const setupSubscription = () => {
            subscription = supabase
                .channel('mobile-appointments')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'appointments',
                        filter: `tenant_id=eq.${tenantId}`,
                    },
                    (payload) => {
                        // Handle background notifications
                        if (AppState.currentState === 'background') {
                            showLocalNotification(payload);
                        }
                        
                        // Update local state
                        updateLocalState(payload);
                    }
                )
                .subscribe((status) => {
                    console.log('Appointment subscription:', status);
                });
        };

        setupSubscription();

        // Reconnect on app state change
        const subscriptionAppState = AppState.addEventListener(
            'change',
            (nextAppState) => {
                if (nextAppState === 'active') {
                    subscription?.subscribe();
                }
            }
        );

        return () => {
            subscription?.unsubscribe();
            subscriptionAppState.remove();
        };
    }, [tenantId]);
}
```

---

## 9. Broadcast Example: Live Updates

### 9.1 Broadcast for Task Updates

```typescript
// Broadcast channel for task updates
const taskChannel = supabase.channel('task-updates', {
    config: {
        broadcast: {
            self: true, // Receive own broadcasts
        },
    },
});

taskChannel
    .on('broadcast', { event: 'task-assigned' }, (payload) => {
        console.log('Task assigned:', payload);
        showNotification(`Task assigned: ${payload.payload.task_title}`);
    })
    .on('broadcast', { event: 'task-completed' }, (payload) => {
        console.log('Task completed:', payload);
        updateTaskList(payload.payload.task_id);
    })
    .subscribe();

// Send broadcast
async function broadcastTaskAssigned(taskId: string, assigneeId: string) {
    await taskChannel.send({
        type: 'broadcast',
        event: 'task-assigned',
        payload: {
            task_id: taskId,
            assignee_id: assigneeId,
            task_title: 'Medication Delivery',
            assigned_by: currentUser.id,
            timestamp: new Date().toISOString(),
        },
    });
}
```

---

## 10. Monitoring and Metrics

### 10.1 Prometheus Metrics

```yaml
# Prometheus ServiceMonitor
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: supabase-realtime-metrics
  namespace: supabase
spec:
  selector:
    matchLabels:
      app: supabase-realtime
  endpoints:
    - port: metrics
      path: /metrics
      interval: 30s
      scrapeTimeout: 10s
```

### 10.2 Key Metrics

| Metric | Description | Alert Threshold |
|--------|-------------|-----------------|
| `realtime_connections` | Active WebSocket connections | > 800 |
| `realtime_messages_sent` | Messages sent per second | > 1000/s |
| `realtime_messages_received` | Messages received per second | > 1000/s |
| `realtime_channel_join_rate` | Channel joins per second | > 100/s |
| `realtime_db_replication_lag` | Replication lag in bytes | > 100MB |
| `realtime_presence_participants` | Presence participants | > 5000 |

### 10.3 Health Checks

```yaml
# Kubernetes probes
livenessProbe:
  httpGet:
    path: /health
    port: 4000
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3

readinessProbe:
  httpGet:
    path: /health
    port: 4000
  initialDelaySeconds: 10
  periodSeconds: 5
  timeoutSeconds: 3
  failureThreshold: 3
```

---

## 11. Security Considerations

### 11.1 HIPAA Compliance

1. **Authentication Required**: All Realtime connections must use valid JWT
2. **RLS Enforcement**: Database changes filtered by Row-Level Security
3. **Audit Logging**: Log all subscription events
4. **Encryption**: WebSocket over TLS (wss://)
5. **Rate Limiting**: Prevent abuse with per-client limits

### 11.2 Security Headers

```ini
# WebSocket security
SECURE_CHANNELS=true
JWT_SECRET=${JWT_SECRET}

# Validate JWT claims
JWT_CLAIMS_VALIDATORS={"iss": "supabase", "aud": "authenticated"}
```

### 11.3 Audit Logging

```sql
-- Create audit table for Realtime events
CREATE TABLE realtime.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    event_type TEXT NOT NULL,
    channel_name TEXT,
    table_name TEXT,
    operation TEXT,
    client_ip INET,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE realtime.audit_log ENABLE ROW LEVEL SECURITY;

-- Only service role can read audit logs
CREATE POLICY audit_log_service_only ON realtime.audit_log
    FOR SELECT USING (auth.role() = 'service_role');
```

---

## 12. Troubleshooting

### 12.1 Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Subscription not receiving updates | RLS policy blocking | Check RLS policies on table |
| High replication lag | Too many changes | Increase `max_wal_size` |
| Connection drops | Idle timeout | Implement heartbeat |
| Channel join fails | Rate limiting | Reduce join rate |

### 12.2 Debugging

```sql
-- Check replication slot health
SELECT * FROM pg_replication_slots 
WHERE slot_name = 'supabase_realtime_replication_slot';

-- Check publication tables
SELECT * FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime';

-- View active connections
SELECT * FROM pg_stat_activity 
WHERE application_name LIKE '%realtime%';
```

---

## 13. Resource Allocation

| Component | CPU Request | CPU Limit | Memory Request | Memory Limit |
|-----------|-------------|-----------|----------------|--------------|
| Realtime | 100m | 500m | 256Mi | 512Mi |

**Phase 06 Quotas:** 8 CPU, 16Gi memory, 15 pods  
**Allocated per replica:** 0.5 CPU, 512Mi memory  
**Total (2 replicas):** 1 CPU, 1Gi memory

---

## 14. Complete Configuration

```yaml
# realtime-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: supabase-realtime
  namespace: supabase
spec:
  replicas: 2
  selector:
    matchLabels:
      app: supabase-realtime
  template:
    metadata:
      labels:
        app: supabase-realtime
    spec:
      containers:
        - name: realtime
          image: supabase/realtime:v2.28.32
          ports:
            - containerPort: 4000
              name: http
            - containerPort: 4001
              name: metrics
          env:
            - name: PORT
              value: "4000"
            - name: METRICS_PORT
              value: "4001"
            - name: DB_HOST
              value: "supabase-database"
            - name: DB_PORT
              value: "5432"
            - name: DB_NAME
              value: "postgres"
            - name: DB_USER
              value: "postgres"
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: supabase-db-credentials
                  key: DB_PASSWORD
            - name: DB_SSL
              value: "false"
            - name: DB_POOL_SIZE
              value: "10"
            - name: REPLICATION_MODE
              value: "RLS"
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: supabase-jwt
                  key: JWT_SECRET
            - name: SECURE_CHANNELS
              value: "true"
            - name: MAX_CONNECTIONS
              value: "1000"
            - name: MAX_EVENTS_PER_SECOND
              value: "100"
            - name: WEBSOCKET_TIMEOUT
              value: "60000"
          resources:
            requests:
              cpu: 100m
              memory: 256Mi
            limits:
              cpu: 500m
              memory: 512Mi
```

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Platform Team | Initial Realtime configuration |
