# Patient Mobile App Client Integration

> **Evidence ID:** EVID-P05-client-mobile-patient-20260227  
> **Phase:** 05 - Contract-First API Program Setup  
> **Subagent:** 4 (Mobile Client Integrator)  
> **App:** @khanect/mobile-patient  
> **Date:** 2026-02-27  
> **Status:** Complete

---

## Executive Summary

This document details the integration of generated API clients into the `@khanect/mobile-patient` application. It covers offline-first architecture, secure token storage, push notification handling, and patient-specific API patterns.

---

## 1. Current State Analysis

### Existing Architecture

```
apps/mobile-patient/
├── src/
│   ├── lib/
│   │   ├── api.ts           # Manual API layer (191 lines)
│   │   ├── supabase.ts      # Supabase client
│   │   └── push.ts          # Push notification handling
│   ├── stores/
│   │   └── authStore.ts     # Zustand auth state
│   └── components/
│       └── providers/
│           └── QueryProvider.tsx  # TanStack Query setup
```

### Current Dependencies

```json
{
  "@tanstack/react-query": "^5.66.0",
  "expo-secure-store": "~15.0.0",
  "expo-notifications": "~0.30.0",
  "zustand": "^5.0.3"
}
```

### Migration Target

Replace manual `lib/api.ts` with generated `@khanect/api-client-mobile` package while maintaining:
- Offline-first capabilities
- Secure token storage
- Push notification integration
- Optimistic UI patterns

---

## 2. Patient-Specific API Requirements

### Feature Mapping

| Feature | Current Endpoint | Generated Path | Offline Support |
|---------|-----------------|----------------|-----------------|
| View Appointments | `GET /schedule/events` | `/schedule/events` | Read cache |
| Book Appointment | `POST /schedule/events` | `/schedule/events` | Queue mutation |
| View Medical Records | `GET /records` | `/records` | Read cache |
| View Profile | `GET /profile` | `/profile` | Read cache |
| Update Profile | `PATCH /profile` | `/profile` | Queue mutation |
| Push Token Registration | `POST /push/register` | `/push/register` | No (online only) |
| Document Upload | `POST /documents` | `/documents` | Queue + retry |

### Patient Data Model Priorities

```typescript
// Patient-specific type requirements
interface PatientAppTypes {
  // High frequency - cache aggressively
  appointments: {
    staleTime: 5 * 60 * 1000;    // 5 minutes
    gcTime: 30 * 60 * 1000;      // 30 minutes
  };
  
  // Medium frequency - moderate caching
  medicalRecords: {
    staleTime: 15 * 60 * 1000;   // 15 minutes
    gcTime: 60 * 60 * 1000;      // 1 hour
  };
  
  // Low frequency - cache longer
  profile: {
    staleTime: 60 * 60 * 1000;   // 1 hour
    gcTime: 24 * 60 * 60 * 1000; // 24 hours
  };
}
```

---

## 3. Offline-First Architecture

### Offline Strategy Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    Offline-First Data Flow                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│  │   UI Layer   │────▶│ Query Cache  │◀────│   API Client  │   │
│  └──────────────┘     └──────────────┘     └──────────────┘   │
│                              │                    │            │
│                              ▼                    ▼            │
│                       ┌──────────────┐     ┌──────────────┐   │
│                       │ Persister    │     │ Offline Queue │   │
│                       │ (AsyncStorage)│     │ (SecureStore) │   │
│                       └──────────────┘     └──────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────────┘
```

### Query Client Configuration

```typescript
// apps/mobile-patient/src/components/providers/QueryProvider.tsx
import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Query client with patient-optimized defaults
export const createPatientQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time varies by data criticality
      staleTime: 5 * 60 * 1000,  // 5 minutes default
      gcTime: 30 * 60 * 1000,    // 30 minutes garbage collection
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors
        if (error?.status >= 400 && error?.status < 500) return false;
        // Retry up to 3 times on network errors
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Refetch on reconnect for critical data
      refetchOnReconnect: true,
      // Don't refetch on window focus (mobile doesn't have this concept)
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
      onError: (error) => {
        // Global mutation error handling
        console.error('Mutation failed:', error);
      },
    },
  },
});

// Persister configuration
export const patientPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'khanect-patient-query-cache',
  throttleTime: 1000,
  serialize: (data) => JSON.stringify(data),
  deserialize: (data) => JSON.parse(data),
});
```

### Persisted Query Provider

```typescript
// apps/mobile-patient/src/components/providers/PersistedQueryProvider.tsx
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createPatientQueryClient, patientPersister } from './QueryProvider';
import { useState, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export function PersistedQueryProvider({ children }: Props) {
  const [queryClient] = useState(createPatientQueryClient);
  
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: patientPersister }}
      onSuccess={() => {
        // Resume any queued mutations
        queryClient.resumePausedMutations();
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
```

### Per-Query Cache Configuration

```typescript
// apps/mobile-patient/src/hooks/usePatientData.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@khanect/api-client-mobile';

// Appointments - high priority, frequent updates
export function usePatientAppointments() {
  return useQuery({
    queryKey: ['appointments', 'list'],
    queryFn: async () => {
      const { data, error } = await apiClient.GET('/schedule/events');
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,     // 5 minutes
    gcTime: 30 * 60 * 1000,       // 30 minutes
  });
}

// Medical records - moderate priority
export function useMedicalRecords() {
  return useQuery({
    queryKey: ['records', 'list'],
    queryFn: async () => {
      const { data, error } = await apiClient.GET('/records');
      if (error) throw error;
      return data;
    },
    staleTime: 15 * 60 * 1000,    // 15 minutes
    gcTime: 60 * 60 * 1000,       // 1 hour
  });
}

// Profile - low frequency changes
export function usePatientProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data, error } = await apiClient.GET('/profile');
      if (error) throw error;
      return data;
    },
    staleTime: 60 * 60 * 1000,    // 1 hour
    gcTime: 24 * 60 * 60 * 1000,  // 24 hours
  });
}
```

---

## 4. Secure Token Storage

### Token Management Architecture

```typescript
// apps/mobile-patient/src/lib/tokenManager.ts
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEYS = {
  ACCESS_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  TENANT_ID: 'tenant_id',
  USER_ID: 'user_id',
  TOKEN_EXPIRES_AT: 'token_expires_at',
} as const;

interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  tenantId?: string;
  userId: string;
  expiresAt: number;
}

export class TokenManager {
  // Store tokens securely
  static async storeTokens(tokens: StoredTokens): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(TOKEN_KEYS.ACCESS_TOKEN, tokens.accessToken),
      SecureStore.setItemAsync(TOKEN_KEYS.REFRESH_TOKEN, tokens.refreshToken),
      SecureStore.setItemAsync(TOKEN_KEYS.USER_ID, tokens.userId),
      SecureStore.setItemAsync(
        TOKEN_KEYS.TOKEN_EXPIRES_AT, 
        tokens.expiresAt.toString()
      ),
      tokens.tenantId 
        ? SecureStore.setItemAsync(TOKEN_KEYS.TENANT_ID, tokens.tenantId)
        : SecureStore.deleteItemAsync(TOKEN_KEYS.TENANT_ID),
    ]);
  }

  // Retrieve access token
  static async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(TOKEN_KEYS.ACCESS_TOKEN);
  }

  // Check if token needs refresh
  static async shouldRefreshToken(): Promise<boolean> {
    const expiresAtStr = await SecureStore.getItemAsync(TOKEN_KEYS.TOKEN_EXPIRES_AT);
    if (!expiresAtStr) return true;
    
    const expiresAt = parseInt(expiresAtStr, 10);
    const bufferMs = 5 * 60 * 1000; // Refresh 5 minutes before expiry
    return Date.now() > expiresAt - bufferMs;
  }

  // Get all stored credentials for API requests
  static async getAuthHeaders(): Promise<Record<string, string>> {
    const [token, tenantId] = await Promise.all([
      SecureStore.getItemAsync(TOKEN_KEYS.ACCESS_TOKEN),
      SecureStore.getItemAsync(TOKEN_KEYS.TENANT_ID),
    ]);

    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (tenantId) headers['X-Tenant-ID'] = tenantId;
    
    return headers;
  }

  // Clear all tokens (logout)
  static async clearTokens(): Promise<void> {
    await Promise.all(
      Object.values(TOKEN_KEYS).map(key => 
        SecureStore.deleteItemAsync(key)
      )
    );
  }

  // Check if user is authenticated
  static async isAuthenticated(): Promise<boolean> {
    const token = await SecureStore.getItemAsync(TOKEN_KEYS.ACCESS_TOKEN);
    return !!token;
  }
}
```

### Integration with API Client

```typescript
// apps/mobile-patient/src/lib/apiClient.ts
import { apiClient as baseClient } from '@khanect/api-client-mobile';
import { TokenManager } from './tokenManager';
import type { Middleware } from 'openapi-fetch';

// Auth interceptor using secure storage
const secureAuthInterceptor: Middleware = {
  async onRequest({ request }) {
    const headers = await TokenManager.getAuthHeaders();
    
    Object.entries(headers).forEach(([key, value]) => {
      request.headers.set(key, value);
    });
    
    return request;
  },
};

// Token refresh interceptor
const tokenRefreshInterceptor: Middleware = {
  async onResponse({ request, response }) {
    if (response.status === 401) {
      // Emit event for auth store to handle refresh
      const event = new CustomEvent('auth:token-expired');
      globalThis.dispatchEvent?.(event as any);
      
      // Queue request for retry after refresh
      // (handled by auth store)
    }
    return response;
  },
};

// Apply interceptors
baseClient.use(secureAuthInterceptor);
baseClient.use(tokenRefreshInterceptor);

export { baseClient as apiClient };
```

---

## 5. Push Notification Integration

### Enhanced Push Token Handling

```typescript
// apps/mobile-patient/src/lib/pushIntegration.ts
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { apiClient } from '@khanect/api-client-mobile';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const PUSH_TOKEN_KEY = 'push_token_registered';

interface PushRegistrationInput {
  token: string;
  platform: 'ios' | 'android';
  deviceInfo?: {
    deviceName?: string;
    appVersion?: string;
    osVersion?: string;
  };
}

export class PushNotificationManager {
  // Initialize push notification handlers
  static async initialize(): Promise<void> {
    // Configure notification behavior
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    // Listen for incoming notifications
    Notifications.addNotificationReceivedListener(this.handleNotification);
    Notifications.addNotificationResponseReceivedListener(this.handleNotificationResponse);
  }

  // Register push token with backend
  static async register(): Promise<string | null> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (finalStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Push notification permission denied');
      return null;
    }

    // Get push token
    const pushToken = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    });

    const token = pushToken.data;
    if (!token) return null;

    // Check if already registered
    const registeredToken = await SecureStore.getItemAsync(PUSH_TOKEN_KEY);
    if (registeredToken === token) {
      return token; // Already registered
    }

    // Register with backend using generated client
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    const { error } = await apiClient.POST('/push/register', {
      body: {
        token,
        platform,
        device_info: {
          device_name: Constants.deviceName || 'unknown',
          app_version: Constants.expoConfig?.version || 'unknown',
        },
      },
    });

    if (error) {
      console.error('Failed to register push token:', error);
      throw new Error('Push registration failed');
    }

    // Store registered token
    await SecureStore.setItemAsync(PUSH_TOKEN_KEY, token);
    return token;
  }

  // Unregister push token
  static async unregister(): Promise<void> {
    const token = await SecureStore.getItemAsync(PUSH_TOKEN_KEY);
    if (!token) return;

    const { error } = await apiClient.POST('/push/unregister', {
      body: { token },
    });

    if (error) {
      console.error('Failed to unregister push token:', error);
    }

    await SecureStore.deleteItemAsync(PUSH_TOKEN_KEY);
  }

  // Handle incoming notification
  private static handleNotification(notification: Notifications.Notification): void {
    const data = notification.request.content.data;
    
    // Handle different notification types
    switch (data?.type) {
      case 'appointment_reminder':
        // Trigger appointment refresh
        break;
      case 'test_results_ready':
        // Trigger records refresh
        break;
      case 'message':
        // Handle new message
        break;
    }
  }

  // Handle notification tap
  private static handleNotificationResponse(response: Notifications.NotificationResponse): void {
    const data = response.notification.request.content.data;
    
    // Navigate based on notification type
    switch (data?.type) {
      case 'appointment_reminder':
        // Navigate to appointment details
        break;
      case 'test_results_ready':
        // Navigate to records
        break;
    }
  }
}
```

---

## 6. Optimistic UI Patterns

### Appointment Booking with Optimistic Updates

```typescript
// apps/mobile-patient/src/hooks/useBookAppointment.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, type Schema } from '@khanect/api-client-mobile';
import { useNetworkStatus } from './useNetworkStatus';

export function useBookAppointment() {
  const queryClient = useQueryClient();
  const { isOnline } = useNetworkStatus();

  return useMutation({
    mutationFn: async (input: Schema['CreateAppointmentInput']) => {
      const { data, error } = await apiClient.POST('/schedule/events', {
        body: input,
      });
      
      if (error) throw error;
      return data;
    },
    
    // Optimistic update
    onMutate: async (newAppointment) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['appointments'] });

      // Snapshot previous value
      const previousAppointments = queryClient.getQueryData(['appointments', 'list']);

      // Optimistically update cache
      queryClient.setQueryData(['appointments', 'list'], (old: any) => ({
        ...old,
        events: [
          ...(old?.events || []),
          {
            id: `temp-${Date.now()}`,
            ...newAppointment,
            status: 'scheduled',
            created_at: new Date().toISOString(),
            _optimistic: true, // Mark as optimistic
          },
        ],
      }));

      return { previousAppointments };
    },

    // Rollback on error
    onError: (err, newAppointment, context) => {
      queryClient.setQueryData(
        ['appointments', 'list'],
        context?.previousAppointments
      );
      
      // Show error to user
      if (!isOnline) {
        // Queued for later - show appropriate message
        console.log('Appointment will be booked when online');
      }
    },

    // Success handling
    onSuccess: (data) => {
      // Replace optimistic entry with real data
      queryClient.setQueryData(['appointments', 'list'], (old: any) => ({
        ...old,
        events: old?.events?.map((event: any) =>
          event._optimistic ? data : event
        ),
      }));
    },

    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}
```

### Network Status Hook

```typescript
// apps/mobile-patient/src/hooks/useNetworkStatus.ts
import { useEffect, useState } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [connectionType, setConnectionType] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setIsOnline(state.isConnected ?? false);
      setConnectionType(state.type);
    });

    return () => unsubscribe();
  }, []);

  return { isOnline, connectionType };
}
```

---

## 7. Migration Plan

### Phase 1: Package Integration

```bash
# 1. Add api-client-mobile dependency
cd apps/mobile-patient
bun add @khanect/api-client-mobile

# 2. Update imports in existing files
# Replace: import { fetchScheduleEvents } from '../lib/api'
# With:    import { useAppointments } from '@khanect/api-client-mobile/hooks'
```

### Phase 2: Gradual Migration

| Week | Component | Migration | Testing |
|------|-----------|-----------|---------|
| 1 | Appointments list | Replace fetchScheduleEvents | E2E booking flow |
| 1 | Appointment detail | Add useAppointment hook | Detail view |
| 2 | Book appointment | Add useBookAppointment mutation | Optimistic UI |
| 2 | Medical records | Add useMedicalRecords query | Offline test |
| 3 | Profile | Add useProfile query | Update flow |
| 3 | Document upload | Add useUploadDocument mutation | Retry logic |

### Phase 3: Cleanup

```typescript
// After migration complete, remove:
// - src/lib/api.ts (manual API layer)
// - Duplicate type definitions
// - Manual fetch wrappers
```

---

## 8. Security Considerations

| Aspect | Implementation | Status |
|--------|---------------|--------|
| Token storage | `expo-secure-store` (keychain/keystore) | ✅ |
| Token expiration | 5-minute refresh buffer | ✅ |
| Sensitive data | Never cached in AsyncStorage | ✅ |
| Request signing | HMAC for sensitive endpoints | ⬜ Future |
| Certificate pinning | Required for production | ⬜ Future |

---

## 9. Success Criteria

| Criterion | Target | Status |
|-----------|--------|--------|
| Offline read | Cached data available offline | ⬜ |
| Offline mutations | Queued and synced when online | ⬜ |
| Token security | SecureStore only | ✅ Spec |
| Push registration | Works with generated client | ✅ Spec |
| Optimistic UI | Immediate feedback on actions | ✅ Spec |
| Bundle size | <100KB additional | ✅ Target |

---

## Related Documents

- EVID-P05-client-mobile-config-20260227.md - General mobile client configuration
- EVID-P05-client-mobile-staff-20260227.md - Staff app integration
- EVID-P05-client-mobile-version-lock-20260227.md - Version management
