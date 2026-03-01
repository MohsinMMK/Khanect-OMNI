# Web Client Integration Guide

**Phase:** 05 - Contract-First API Program Setup  
**Deliverable:** Client Web Integration Guide  
**Date:** 2026-02-27  
**Owner:** Subagent 3 (Web Client Integrator)

---

## Overview

This guide covers integrating the `@khanect/api-client` package into the Next.js web application, including tenant context injection, authentication handling, and error patterns.

## Installation

```bash
# From the web app directory
cd apps/web

# Install the workspace package
bun add @khanect/api-client

# Or install from root
bun install
```

## Basic Setup

### 1. Create API Client Provider

**File:** `apps/web/src/lib/api/provider.tsx`

```tsx
'use client';

import { createContext, useContext, useMemo, ReactNode } from 'react';
import { createBackendClient, createAiClient, createFhirClient } from '@khanect/api-client';
import type { BackendClient, AiClient, FhirClient } from '@khanect/api-client';

interface ApiClientContextValue {
  backend: BackendClient;
  ai: AiClient;
  fhir: FhirClient;
}

const ApiClientContext = createContext<ApiClientContextValue | null>(null);

interface ApiClientProviderProps {
  children: ReactNode;
  tenantId: string;
  accessToken: string;
}

export function ApiClientProvider({ 
  children, 
  tenantId, 
  accessToken 
}: ApiClientProviderProps) {
  const clients = useMemo(() => {
    const options = {
      tenantId,
      accessToken,
    };

    return {
      backend: createBackendClient(options),
      ai: createAiClient(options),
      fhir: createFhirClient(options),
    };
  }, [tenantId, accessToken]);

  return (
    <ApiClientContext.Provider value={clients}>
      {children}
    </ApiClientContext.Provider>
  );
}

export function useApiClient(): ApiClientContextValue {
  const context = useContext(ApiClientContext);
  if (!context) {
    throw new Error('useApiClient must be used within ApiClientProvider');
  }
  return context;
}

// Convenience hooks for specific clients
export function useBackendClient(): BackendClient {
  return useApiClient().backend;
}

export function useAiClient(): AiClient {
  return useApiClient().ai;
}

export function useFhirClient(): FhirClient {
  return useApiClient().fhir;
}
```

### 2. Configure Client Instances

**File:** `apps/web/src/lib/api/clients.ts`

```typescript
import createClient from 'openapi-fetch';
import type { paths as BackendPaths } from '@khanect/api-client/generated/backend-api';
import type { paths as AiPaths } from '@khanect/api-client/generated/ai-api';
import type { paths as FhirPaths } from '@khanect/api-client/generated/fhir-api';

export type BackendClient = ReturnType<typeof createBackendClient>;
export type AiClient = ReturnType<typeof createAiClient>;
export type FhirClient = ReturnType<typeof createFhirClient>;

interface ClientOptions {
  tenantId: string;
  accessToken: string;
  baseUrl?: string;
}

// Backend API Client
export function createBackendClient(options: ClientOptions) {
  const client = createClient<BackendPaths>({
    baseUrl: options.baseUrl || process.env.NEXT_PUBLIC_BACKEND_API_URL,
    headers: {
      'X-API-Version': 'v1',
    },
  });

  // Request interceptor for auth and tenant
  client.use({
    onRequest({ request }) {
      request.headers.set('Authorization', `Bearer ${options.accessToken}`);
      request.headers.set('X-Tenant-ID', options.tenantId);
      return request;
    },
  });

  return client;
}

// AI Service Client
export function createAiClient(options: ClientOptions) {
  const client = createClient<AiPaths>({
    baseUrl: options.baseUrl || process.env.NEXT_PUBLIC_AI_API_URL,
  });

  client.use({
    onRequest({ request }) {
      request.headers.set('Authorization', `Bearer ${options.accessToken}`);
      request.headers.set('X-Tenant-ID', options.tenantId);
      return request;
    },
  });

  return client;
}

// FHIR Gateway Client
export function createFhirClient(options: ClientOptions) {
  const client = createClient<FhirPaths>({
    baseUrl: options.baseUrl || process.env.NEXT_PUBLIC_FHIR_API_URL,
    headers: {
      'Accept': 'application/fhir+json',
      'Content-Type': 'application/fhir+json',
    },
  });

  client.use({
    onRequest({ request }) {
      request.headers.set('Authorization', `Bearer ${options.accessToken}`);
      request.headers.set('X-Tenant-ID', options.tenantId);
      return request;
    },
  });

  return client;
}
```

### 3. Root Layout Integration

**File:** `apps/web/src/app/layout.tsx`

```tsx
import { ApiClientProvider } from '@/lib/api/provider';
import { getTenantId, getAccessToken } from '@/lib/auth/session';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tenantId = await getTenantId();
  const accessToken = await getAccessToken();

  return (
    <html lang="en">
      <body>
        <ApiClientProvider 
          tenantId={tenantId} 
          accessToken={accessToken}
        >
          {children}
        </ApiClientProvider>
      </body>
    </html>
  );
}
```

## Usage Examples

### Fetching Data (Server Component)

```tsx
// app/patients/page.tsx
import { createBackendClient } from '@/lib/api/server';

export default async function PatientsPage() {
  const client = await createBackendClient();
  
  const { data, error } = await client.GET('/patients', {
    params: {
      query: {
        limit: 20,
        offset: 0,
      },
    },
  });

  if (error) {
    throw new Error(`Failed to fetch patients: ${error.message}`);
  }

  return (
    <div>
      <h1>Patients</h1>
      <PatientList patients={data.items} />
    </div>
  );
}
```

### Fetching Data (Client Component)

```tsx
'use client';

import { useBackendClient } from '@/lib/api/provider';
import { useQuery } from '@tanstack/react-query';

export function usePatients(limit = 20, offset = 0) {
  const client = useBackendClient();

  return useQuery({
    queryKey: ['patients', limit, offset],
    queryFn: async () => {
      const { data, error } = await client.GET('/patients', {
        params: {
          query: { limit, offset },
        },
      });

      if (error) throw error;
      return data;
    },
  });
}

// Usage in component
export function PatientList() {
  const { data, isLoading, error } = usePatients();

  if (isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorDisplay error={error} />;

  return (
    <ul>
      {data?.items.map((patient) => (
        <li key={patient.id}>{patient.name}</li>
      ))}
    </ul>
  );
}
```

### Mutations

```tsx
'use client';

import { useBackendClient } from '@/lib/api/provider';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useCreatePatient() {
  const client = useBackendClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patientData: {
      name: string;
      dateOfBirth: string;
      phone: string;
    }) => {
      const { data, error } = await client.POST('/patients', {
        body: patientData,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch patients list
      queryClient.invalidateQueries({ queryKey: ['patients'] });
    },
  });
}

// Usage
export function CreatePatientForm() {
  const createPatient = useCreatePatient();

  const handleSubmit = async (formData: FormData) => {
    await createPatient.mutateAsync({
      name: formData.get('name') as string,
      dateOfBirth: formData.get('dob') as string,
      phone: formData.get('phone') as string,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button 
        type="submit" 
        disabled={createPatient.isPending}
      >
        {createPatient.isPending ? 'Creating...' : 'Create Patient'}
      </button>
    </form>
  );
}
```

### Typed Path Parameters

```tsx
// Fetching a specific patient
const { data, error } = await client.GET('/patients/{patientId}', {
  params: {
    path: {
      patientId: '123e4567-e89b-12d3-a456-426614174000',
    },
  },
});

// TypeScript ensures patientId is a valid UUID format
```

## Tenant Context Injection

### Pattern Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js App   │────▶│  API Provider   │────▶│  API Clients    │
│                 │     │                 │     │                 │
│ - Server comp   │     │ - Tenant ID     │     │ - Interceptors  │
│ - Client comp   │     │ - Auth token    │     │ - Headers       │
│ - Middleware    │     │ - Base URL      │     │ - Base config   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### Server-Side Tenant Resolution

**File:** `apps/web/src/lib/auth/session.ts`

```typescript
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export async function getTenantId(): Promise<string> {
  const cookieStore = await cookies();
  const tenantId = cookieStore.get('x-tenant-id')?.value;
  
  if (!tenantId) {
    throw new Error('Tenant ID not found in session');
  }
  
  return tenantId;
}

export async function getAccessToken(): Promise<string> {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.access_token) {
    throw new Error('No active session');
  }
  
  return session.access_token;
}
```

### Client-Side Tenant Resolution

```typescript
// Store tenant in cookie for SSR compatibility
export function setTenantContext(tenantId: string): void {
  document.cookie = `x-tenant-id=${tenantId}; path=/; secure; samesite=strict`;
}

export function getTenantContext(): string | null {
  const match = document.cookie.match(/x-tenant-id=([^;]+)/);
  return match ? match[1] : null;
}
```

## Error Handling Patterns

### Error Types

```typescript
// lib/api/errors.ts
import type { FetchError } from 'openapi-fetch';

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export class ApiException extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiException';
  }
}

export function handleApiError(error: FetchError<ApiError>): never {
  if (error.response) {
    const status = error.response.status;
    const body = error.response.body as ApiError | undefined;
    
    throw new ApiException(
      status,
      body?.code || 'UNKNOWN_ERROR',
      body?.message || 'An unexpected error occurred',
      body?.details
    );
  }
  
  // Network or other errors
  throw new ApiException(
    0,
    'NETWORK_ERROR',
    error.message || 'Network error occurred'
  );
}
```

### Error Handler Hook

```tsx
// hooks/useApiError.ts
import { useToast } from '@/components/ui/use-toast';
import { ApiException } from '@/lib/api/errors';

export function useApiError() {
  const { toast } = useToast();

  return {
    handleError: (error: unknown) => {
      if (error instanceof ApiException) {
        toast({
          variant: 'destructive',
          title: `Error ${error.status}`,
          description: error.message,
        });
        return;
      }

      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  };
}
```

### Error Boundary

```tsx
// components/api-error-boundary.tsx
'use client';

import { Component, ReactNode } from 'react';
import { ApiException } from '@/lib/api/errors';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: ApiException;
}

export class ApiErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: unknown): State {
    if (error instanceof ApiException) {
      return { hasError: true, error };
    }
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-4 border border-red-200 rounded bg-red-50">
            <h3 className="text-red-800 font-semibold">API Error</h3>
            <p className="text-red-600">
              {this.state.error?.message || 'Something went wrong'}
            </p>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
```

## Streaming Responses

### Server-Sent Events

```typescript
// hooks/useStream.ts
export function usePatientUpdates(patientId: string) {
  const client = useBackendClient();

  useEffect(() => {
    const eventSource = new EventSource(
      `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/patients/${patientId}/stream`,
      {
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`,
          'X-Tenant-ID': getTenantId(),
        },
      }
    );

    eventSource.onmessage = (event) => {
      const update = JSON.parse(event.data);
      // Handle update
    };

    return () => eventSource.close();
  }, [patientId, client]);
}
```

## Testing

### Mock Client for Tests

```typescript
// __tests__/mocks/api-client.ts
import { vi } from 'vitest';

export function createMockBackendClient() {
  return {
    GET: vi.fn(),
    POST: vi.fn(),
    PUT: vi.fn(),
    PATCH: vi.fn(),
    DELETE: vi.fn(),
  };
}

// Usage in tests
const mockClient = createMockBackendClient();
vi.mock('@/lib/api/provider', () => ({
  useBackendClient: () => mockClient,
}));
```

---

## References

- [openapi-fetch Documentation](https://openapi-ts.dev/openapi-fetch/)
- [TanStack Query Integration](https://tanstack.com/query/latest)
- [Next.js Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
