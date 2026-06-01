# Data Layer Test Additions

## Added

New test file:

- `packages/data-layer/src/__tests__/query-options-stability.test.ts`

Coverage:

- `patientsListQueryOptions`
  - stable key: `['patients', 'list', input]`
  - delegates to `runtime.patients.list(input)`
- `patientDetailQueryOptions`
  - stable key: `['patients', 'detail', id]`
- `patientRecordQueryOptions`
  - stable key: `['patients', 'record', id]`
- `patientMedicationsListQueryOptions`
  - stable key: `['patients', 'medications', patientId]`
- `wardsListQueryOptions`
  - stable key: `['wards', 'list', input]`
  - delegates to `runtime.wards.list(input)`
- `alertsListQueryOptions`
  - stable key: `['alerts', 'list', input]`
  - delegates to `runtime.alerts.list(input)`

## Verification

```bash
pnpm --filter @khanect/data-layer test -- --run src/__tests__/query-options-stability.test.ts
pnpm --filter @khanect/data-layer typecheck
```

Result:

```text
Test Files  1 passed (1)
Tests       4 passed (4)
```

Typecheck passed.
