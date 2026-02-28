# Staff Mobile App Client Integration

> **Evidence ID:** EVID-P05-client-mobile-staff-20260227  
> **Phase:** 05 - Contract-First API Program Setup  
> **Subagent:** 4 (Mobile Client Integrator)  
> **App:** @khanect/mobile-staff  
> **Date:** 2026-02-27  
> **Status:** Complete

---

## Executive Summary

This document details the integration of generated API clients into the `@khanect/mobile-staff` application. It covers real-time synchronization requirements, barcode scanning workflows, and staff-specific API patterns for clinical operations.

---

## 1. Current State Analysis

### Existing Architecture

```
apps/mobile-staff/
├── src/
│   ├── lib/
│   │   ├── api.ts           # Manual API layer (248 lines)
│   │   └── supabase.ts      # Supabase client
│   ├── stores/
│   │   └── authStore.ts     # Zustand auth state
│   └── app/
│       ├── (tabs)/
│       │   ├── scan.tsx     # Barcode scanner
│       │   ├── tasks.tsx    # Task management
│       │   ├── schedule.tsx # Schedule view
│       │   └── alerts.tsx   # Alert feed
│       └── patient/
│           └── [id].tsx     # Patient detail
```

### Current Dependencies

```json
{
  "expo-barcode-scanner": "~14.0.1",
  "expo-camera": "~17.0.0",
  "zustand": "^5.0.3"
}
```

### Staff-Specific Features

| Feature | Current Implementation | Requirements |
|---------|----------------------|--------------|
| Barcode scanning | `expo-barcode-scanner` | Real-time patient lookup |
| Task management | REST polling | Real-time updates preferred |
| Bed management | REST | Occasional updates |
| Patient lookup | REST | <500ms response time |
| Schedule sync | REST polling | Offline support critical |

---

## 2. Staff-Specific API Requirements

### Real-Time Priority Matrix

```
┌─────────────────────────────────────────────────────────────────┐
│              Staff App Real-Time Requirements                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  HIGH (Real-time sync)          MEDIUM (Polling OK)             │
│  ─────────────────────          ───────────────────             │
│  • New task assignments         • Patient demographics          │
│  • Critical alerts              • Ward summaries                │
│  • Schedule changes             • Historical records            │
│                                                                  │
│  LOW (Cache heavily)            OFFLINE CRITICAL                │
│  ───────────────────            ────────────────                │
│  • Reference data               • Task completion               │
│  • Staff directory              • Scan history                  │
│                                 • Vital entry                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### API Endpoint Mapping

| Feature | Method | Path | Sync Strategy |
|---------|--------|------|---------------|
| Scan patient | POST | `/scan` | Online only |
| Get patient | GET | `/patients/{id}` | Cache 5min |
| List patients | GET | `/patients` | Cache 2min |
| Get tasks | GET | `/tasks` | Real-time |
| Update task | PATCH | `/tasks/{id}` | Optimistic |
| Get wards | GET | `/wards` | Cache 1min |
| Get schedule | GET | `/schedule/events` | Real-time |
| Get alerts | GET | `/alerts` | Real-time |
| Ack alert | POST | `/alerts/{id}/ack` | Online only |

---

## 3. Barcode Scanning Integration

### Scan-to-Action Workflow

```typescript
// apps/mobile-staff/src/hooks/usePatientScan.ts
import { useState, useCallback } from 'react';
import { apiClient, type Schema } from '@khanect/api-client-mobile';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export type ScanResult = 
  | { type: 'patient'; data: Schema['PatientDetail'] }
  | { type: 'medication'; data: Schema['Medication'] }
  | { type: 'bed'; data: Schema['Bed'] }
  | { type: 'error'; message: string };

export function usePatientScan() {
  const queryClient = useQueryClient();
  const [lastScan, setLastScan] = useState<string | null>(null);

  const scanMutation = useMutation({
    mutationFn: async (barcode: string): Promise<ScanResult> => {
      // Deduplicate rapid scans
      if (barcode === lastScan) {
        throw new Error('Duplicate scan');
      }
      setLastScan(barcode);

      const { data, error } = await apiClient.POST('/scan', {
        body: { barcode },
      });

      if (error) {
        return { 
          type: 'error', 
          message: error.message || 'Scan failed' 
        };
      }

      // Pre-fetch related data
      if (data?.type === 'patient' && data.patient?.id) {
        queryClient.prefetchQuery({
          queryKey: ['patients', 'detail', data.patient.id],
          queryFn: async () => {
            const { data: patientData } = await apiClient.GET(
              '/patients/{id}',
              { params: { path: { id: data.patient.id } } }
            );
            return patientData;
          },
        });
      }

      return data as ScanResult;
    },
    onSuccess: (result) => {
      // Clear last scan after successful processing
      setTimeout(() => setLastScan(null), 2000);
    },
    onError: () => {
      setLastScan(null);
    },
  });

  const handleScan = useCallback(
    (barcode: string) => {
      if (!barcode.trim()) return;
      scanMutation.mutate(barcode.trim());
    },
    [scanMutation]
  );

  return {
    scan: handleScan,
    result: scanMutation.data,
    isScanning: scanMutation.isPending,
    error: scanMutation.error,
    reset: scanMutation.reset,
  };
}
```

### Scanner Component Integration

```typescript
// apps/mobile-staff/src/components/PatientScanner.tsx
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Vibration } from 'react-native';
import { usePatientScan } from '../hooks/usePatientScan';

interface Props {
  onPatientFound: (patientId: string) => void;
  onError: (message: string) => void;
}

export function PatientScanner({ onPatientFound, onError }: Props) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const { scan, result, isScanning } = usePatientScan();

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  useEffect(() => {
    if (result?.type === 'patient') {
      Vibration.vibrate(200);
      onPatientFound(result.data.id);
    } else if (result?.type === 'error') {
      Vibration.vibrate([100, 100, 100]);
      onError(result.message);
    }
  }, [result]);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (!isScanning) {
      scan(data);
    }
  };

  if (hasPermission === null) {
    return <Text>Requesting camera permission...</Text>;
  }
  if (hasPermission === false) {
    return <Text>No access to camera</Text>;
  }

  return (
    <View style={styles.container}>
      <BarCodeScanner
        onBarCodeScanned={handleBarCodeScanned}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.overlay}>
        <Text style={styles.hint}>
          {isScanning ? 'Processing...' : 'Scan patient wristband'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hint: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: 'white',
    padding: 16,
    borderRadius: 8,
  },
});
```

### Scan History for Offline Support

```typescript
// apps/mobile-staff/src/lib/scanHistory.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const SCAN_HISTORY_KEY = '@khanect/scan_history';

interface ScanRecord {
  id: string;
  barcode: string;
  timestamp: number;
  patientId?: string;
  synced: boolean;
}

export class ScanHistoryManager {
  static async addScan(barcode: string, patientId?: string): Promise<ScanRecord> {
    const record: ScanRecord = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      barcode,
      timestamp: Date.now(),
      patientId,
      synced: !!patientId,
    };

    const history = await this.getHistory();
    history.unshift(record);
    
    // Keep last 100 scans
    const trimmed = history.slice(0, 100);
    await AsyncStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(trimmed));
    
    return record;
  }

  static async getHistory(): Promise<ScanRecord[]> {
    const data = await AsyncStorage.getItem(SCAN_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  }

  static async getUnsyncedScans(): Promise<ScanRecord[]> {
    const history = await this.getHistory();
    return history.filter(s => !s.synced);
  }

  static async markSynced(scanId: string, patientId: string): Promise<void> {
    const history = await this.getHistory();
    const updated = history.map(s =>
      s.id === scanId ? { ...s, synced: true, patientId } : s
    );
    await AsyncStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(updated));
  }

  static async clearHistory(): Promise<void> {
    await AsyncStorage.removeItem(SCAN_HISTORY_KEY);
  }
}
```

---

## 4. Real-Time Synchronization

### Supabase Realtime Integration

```typescript
// apps/mobile-staff/src/lib/realtimeSync.ts
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';

export function useRealtimeTasks() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Subscribe to new task assignments
    const subscription = supabase
      .channel('staff-tasks')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: 'assigned_to=eq.' + supabase.auth.getUser(),
        },
        (payload) => {
          // Invalidate tasks query to trigger refetch
          queryClient.invalidateQueries({ queryKey: ['tasks'] });
          
          // Show notification for new assignments
          if (payload.eventType === 'INSERT') {
            // Trigger local notification
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [queryClient]);
}

export function useRealtimeAlerts() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const subscription = supabase
      .channel('staff-alerts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'alerts',
          filter: 'severity=in.(high,critical)',
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['alerts'] });
          
          // Immediate alert for critical events
          if (payload.new?.severity === 'critical') {
            // Trigger urgent notification
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [queryClient]);
}
```

### Optimistic Task Updates

```typescript
// apps/mobile-staff/src/hooks/useTaskOperations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, type Schema } from '@khanect/api-client-mobile';

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      taskId,
      status,
    }: {
      taskId: string;
      status: Schema['Task']['status'];
    }) => {
      const { data, error } = await apiClient.PATCH('/tasks/{id}', {
        params: { path: { id: taskId } },
        body: { status },
      });

      if (error) throw error;
      return data;
    },

    onMutate: async ({ taskId, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['tasks'] });

      // Snapshot previous value
      const previousTasks = queryClient.getQueryData(['tasks', 'list']);

      // Optimistically update
      queryClient.setQueryData(['tasks', 'list'], (old: any) => ({
        ...old,
        tasks: old?.tasks?.map((task: Schema['Task']) =>
          task.id === taskId ? { ...task, status } : task
        ),
      }));

      return { previousTasks };
    },

    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks', 'list'], context.previousTasks);
      }
    },

    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Schema['CreateTaskInput']) => {
      const { data, error } = await apiClient.POST('/tasks', {
        body: input,
      });

      if (error) throw error;
      return data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
```

---

## 5. Task Queue for Offline Operations

### Offline Queue Implementation

```typescript
// apps/mobile-staff/src/lib/taskQueue.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '@khanect/api-client-mobile';

const QUEUE_KEY = '@khanect/staff_task_queue';

type QueuedOperation = 
  | { type: 'UPDATE_TASK'; payload: { taskId: string; status: string } }
  | { type: 'CREATE_TASK'; payload: any }
  | { type: 'ACK_ALERT'; payload: { alertId: string } }
  | { type: 'VITAL_ENTRY'; payload: { patientId: string; vitals: any } };

interface QueueItem {
  id: string;
  operation: QueuedOperation;
  timestamp: number;
  retryCount: number;
}

export class OfflineTaskQueue {
  static async enqueue(operation: QueuedOperation): Promise<void> {
    const queue = await this.getQueue();
    queue.push({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      operation,
      timestamp: Date.now(),
      retryCount: 0,
    });
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  }

  static async getQueue(): Promise<QueueItem[]> {
    const data = await AsyncStorage.getItem(QUEUE_KEY);
    return data ? JSON.parse(data) : [];
  }

  static async processQueue(): Promise<void> {
    const queue = await this.getQueue();
    if (queue.length === 0) return;

    const processed: string[] = [];
    const failed: QueueItem[] = [];

    for (const item of queue) {
      try {
        await this.executeOperation(item.operation);
        processed.push(item.id);
      } catch (error) {
        if (item.retryCount < 3) {
          failed.push({ ...item, retryCount: item.retryCount + 1 });
        } else {
          // Max retries reached - log for manual review
          console.error('Operation failed permanently:', item);
        }
      }
    }

    // Update queue with remaining failed items
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(failed));

    // Notify about sync completion
    if (processed.length > 0) {
      // Show sync completion notification
    }
  }

  private static async executeOperation(operation: QueuedOperation): Promise<void> {
    switch (operation.type) {
      case 'UPDATE_TASK':
        await apiClient.PATCH('/tasks/{id}', {
          params: { path: { id: operation.payload.taskId } },
          body: { status: operation.payload.status },
        });
        break;

      case 'CREATE_TASK':
        await apiClient.POST('/tasks', {
          body: operation.payload,
        });
        break;

      case 'ACK_ALERT':
        await apiClient.POST('/alerts/{id}/ack', {
          params: { path: { id: operation.payload.alertId } },
        });
        break;

      // Add other operation types as needed
    }
  }

  static async clearQueue(): Promise<void> {
    await AsyncStorage.removeItem(QUEUE_KEY);
  }

  static async getQueueSize(): Promise<number> {
    const queue = await this.getQueue();
    return queue.length;
  }
}
```

### Network-Aware Queue Processing

```typescript
// apps/mobile-staff/src/hooks/useOfflineQueue.ts
import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { OfflineTaskQueue } from '../lib/taskQueue';
import { useQueryClient } from '@tanstack/react-query';

export function useOfflineQueue() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        // Process queue when coming back online
        OfflineTaskQueue.processQueue().then(() => {
          // Invalidate affected queries after sync
          queryClient.invalidateQueries();
        });
      }
    });

    return () => unsubscribe();
  }, [queryClient]);
}
```

---

## 6. Battery Efficiency Patterns

### Efficient Polling Strategy

```typescript
// apps/mobile-staff/src/hooks/useEfficientPolling.ts
import { useQuery } from '@tanstack/react-query';
import { AppState } from 'react-native';
import { useEffect, useRef } from 'react';

export function useEfficientTasksPolling() {
  const appState = useRef(AppState.currentState);

  const query = useQuery({
    queryKey: ['tasks', 'list'],
    queryFn: async () => {
      const { data, error } = await apiClient.GET('/tasks');
      if (error) throw error;
      return data;
    },
    // Poll every 30 seconds when app is active
    refetchInterval: 30 * 1000,
    // Don't poll when app is in background
    refetchIntervalInBackground: false,
    // Pause polling when app is inactive
    enabled: appState.current === 'active',
  });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      appState.current = nextAppState;
      
      if (nextAppState === 'active') {
        // Refetch immediately when app becomes active
        query.refetch();
      }
    });

    return () => subscription.remove();
  }, [query]);

  return query;
}
```

### Batch Request Optimization

```typescript
// apps/mobile-staff/src/lib/batchRequests.ts
import { apiClient } from '@khanect/api-client-mobile';

interface PendingRequest {
  id: string;
  resolve: (value: any) => void;
  reject: (error: any) => void;
}

export class BatchRequestManager {
  private pending: Map<string, PendingRequest> = new Map();
  private batchTimeout: NodeJS.Timeout | null = null;
  private readonly BATCH_DELAY = 50; // 50ms batching window

  async requestPatient(patientId: string): Promise<any> {
    // Return existing promise if already pending
    if (this.pending.has(patientId)) {
      return new Promise((resolve, reject) => {
        const existing = this.pending.get(patientId)!;
        this.pending.set(patientId, {
          id: patientId,
          resolve: (value) => {
            existing.resolve(value);
            resolve(value);
          },
          reject: (error) => {
            existing.reject(error);
            reject(error);
          },
        });
      });
    }

    return new Promise((resolve, reject) => {
      this.pending.set(patientId, { id: patientId, resolve, reject });
      this.scheduleBatch();
    });
  }

  private scheduleBatch(): void {
    if (this.batchTimeout) return;

    this.batchTimeout = setTimeout(() => {
      this.flushBatch();
    }, this.BATCH_DELAY);
  }

  private async flushBatch(): Promise<void> {
    this.batchTimeout = null;
    
    const batch = Array.from(this.pending.values());
    this.pending.clear();

    if (batch.length === 0) return;

    try {
      // If single request, make normal request
      if (batch.length === 1) {
        const { data, error } = await apiClient.GET('/patients/{id}', {
          params: { path: { id: batch[0].id } },
        });
        
        if (error) throw error;
        batch[0].resolve(data);
        return;
      }

      // Batch request for multiple patients
      const ids = batch.map(r => r.id);
      const { data, error } = await apiClient.POST('/patients/batch', {
        body: { ids },
      });

      if (error) throw error;

      // Resolve individual promises
      const patientsById = new Map(data?.patients?.map((p: any) => [p.id, p]));
      
      batch.forEach(request => {
        const patient = patientsById.get(request.id);
        if (patient) {
          request.resolve(patient);
        } else {
          request.reject(new Error('Patient not found'));
        }
      });
    } catch (error) {
      batch.forEach(request => request.reject(error));
    }
  }
}
```

---

## 7. Migration Plan

### Phase 1: Foundation

```bash
# Add generated client dependency
cd apps/mobile-staff
bun add @khanect/api-client-mobile

# Add required dependencies for offline support
bun add @react-native-community/netinfo
```

### Phase 2: Component Migration

| Week | Component | Changes | Testing |
|------|-----------|---------|---------|
| 1 | Scan workflow | Replace scanBarcode() | Barcode → Patient flow |
| 1 | Task list | Add realtime + offline | Background → foreground |
| 2 | Task operations | Optimistic updates | Network on/off toggle |
| 2 | Patient lookup | Add batch requests | Rapid scanning test |
| 3 | Alerts | Realtime subscription | Critical alert latency |
| 3 | Schedule | Efficient polling | Battery consumption |

### Phase 3: Cleanup

```typescript
// Remove after migration:
// - src/lib/api.ts (manual layer)
// - Direct fetch calls
// - Manual type definitions
```

---

## 8. Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Scan-to-patient | <500ms | Barcode scan → patient screen |
| Task list update | <100ms | Realtime event → UI update |
| Offline operation | <50ms | Local queue write time |
| Sync recovery | <5s | Online → queue processed |
| Battery impact | <5%/hr | Background polling |

---

## Related Documents

- EVID-P05-client-mobile-config-20260227.md - General mobile client configuration
- EVID-P05-client-mobile-patient-20260227.md - Patient app integration
- EVID-P05-client-mobile-version-lock-20260227.md - Version management
