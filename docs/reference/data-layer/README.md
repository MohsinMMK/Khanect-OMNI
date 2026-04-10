# Data Layer

TanStack Query hooks and data fetching patterns for the Khanect OMNI frontend.

## Overview

The `@khanect/data-layer` package provides:
- **TanStack Query hooks** for server state management
- **Query options** for prefetching and cache configuration
- **Valibot contracts** for runtime type validation
- **Query keys** for cache invalidation

## Package Structure

```
packages/data-layer/
├── src/
│   ├── contracts/          # Valibot validation schemas
│   ├── patients/           # Patient domain hooks
│   ├── staff/              # Staff domain hooks
│   ├── schedule/           # Schedule/appointment hooks
│   ├── billing/            # Billing hooks
│   ├── alerts/             # Alert hooks
│   ├── tasks/              # Task hooks
│   ├── documents/          # Document hooks
│   ├── compliance/         # Compliance hooks
│   ├── facilities/         # Facilities hooks
│   ├── fulfillment/        # Fulfillment hooks
│   ├── statistics/         # Statistics hooks
│   ├── tenant/             # Tenant context hooks
│   ├── wards/              # Ward management hooks
│   ├── client/             # Query client configuration
│   ├── query/              # Query keys
│   └── runtime/            # Mobile runtime helpers
```

## Usage Pattern

### Basic Query Hook

```tsx
import { usePatients } from '@khanect/data-layer';

function PatientList() {
  const { data, isLoading, error } = usePatients();
  
  if (isLoading) return <Loading />;
  if (error) return <Error message={error.message} />;
  
  return <PatientTable data={data} />;
}
```

### With Parameters

```tsx
import { usePatient } from '@khanect/data-layer';

function PatientDetail({ id }: { id: string }) {
  const { data, isLoading } = usePatient({ id });
  // ...
}
```

### Mutation Hook

```tsx
import { useCreatePatient } from '@khanect/data-layer';

function NewPatientForm() {
  const mutation = useCreatePatient();
  
  const onSubmit = (data: CreatePatientInput) => {
    mutation.mutate(data);
  };
  // ...
}
```

## Domain Hooks Reference

| Domain | Query Hooks | Mutation Hooks | File |
|--------|-------------|----------------|------|
| Patients | `usePatients`, `usePatient` | `useCreatePatient`, `useUpdatePatient`, `useDeletePatient` | `patients/hooks.ts` |
| Staff | `useStaff`, `useStaffMember` | `useCreateStaff`, `useUpdateStaff` | `staff/hooks.ts` |
| Schedule | `useAppointments`, `useAppointment` | `useCreateAppointment`, `useCancelAppointment` | `schedule/hooks.ts` |
| Billing | `useInvoices`, `useInvoice` | `useCreateInvoice`, `useProcessPayment` | `billing/hooks.ts` |
| Alerts | `useAlerts` | `useDismissAlert`, `useCreateAlert` | `alerts/hooks.ts` |
| Tasks | `useTasks`, `useTask` | `useCreateTask`, `useCompleteTask` | `tasks/hooks.ts` |
| Documents | `useDocuments` | `useUploadDocument` | `documents/hooks.ts` |
| Compliance | `useComplianceChecks` | - | `compliance/hooks.ts` |

## Query Options

Query options objects allow prefetching in loaders:

```tsx
import { patientsQueryOptions } from '@khanect/data-layer';

// In route loader
export const Route = createFileRoute('/patients')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(patientsQueryOptions());
  },
});
```

## Query Keys

Query keys follow a hierarchical pattern for cache management:

```
['patients']                    # All patients
['patients', { filters }]       # Filtered patients
['patients', id]                # Single patient
['appointments']                # All appointments
['appointments', { dateRange }] # Date-filtered appointments
```

## Mobile Runtime

Special configuration for mobile apps with offline support:

```tsx
import { createMobileRuntime } from '@khanect/data-layer';

const runtime = createMobileRuntime({
  queryClientConfig: {
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 30,   // 30 minutes
      },
    },
  },
});
```

## Cache Invalidation

Common invalidation patterns:

```tsx
import { queryClient } from '@khanect/data-layer';

// Invalidate all patient queries
queryClient.invalidateQueries({ queryKey: ['patients'] });

// Invalidate specific patient
queryClient.invalidateQueries({ queryKey: ['patients', id] });
```

## Error Handling

Hooks use standard TanStack Query error handling:

```tsx
const { error, isError } = usePatients();

if (isError) {
  // error is typed based on your server function error handling
  console.error(error.message);
}
```
