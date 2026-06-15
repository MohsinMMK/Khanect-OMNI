# OpenFGA Authorization

## Overview

This module provides ReBAC (Relationship-Based Access Control) authorization using OpenFGA for the TanStack Start web-vite application.

## Quick Start

### Adding Authorization to a Server Function

```typescript
import { createServerFn } from "@tanstack/react-start";
import { tenantFunctionMiddleware } from "../middleware/tenant-context";
import { createAuthorizationMiddleware } from "../middleware/authorization";

// Tenant-level authorization (e.g., list patients)
export const listPatientsServerFn = createServerFn({ method: "GET" })
  .middleware([
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "patient.read",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .handler(async ({ context }) => {
    // Handler only runs if authorized
  });

// Resource-level authorization (e.g., get specific patient)
export const getPatientServerFn = createServerFn({ method: "GET" })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context, data }) => {
    const decision = await checkAuthorization({
      userId: context.userId,
      tenantId: context.tenantId,
      action: "patient.read",
      resource: { type: "patient", id: data.id },
    });

    if (!decision.allowed) {
      throw new Error(
        JSON.stringify({
          type: "authorization_denied",
          action: "patient.read",
          resource: { type: "patient", id: data.id },
        }),
      );
    }

    // Fetch data...
  });
```

## Enforcement Modes

| Mode       | Behavior                                       | Use Case                            |
| ---------- | ---------------------------------------------- | ----------------------------------- |
| `disabled` | Always allow, skip OpenFGA calls               | Local dev without OpenFGA server    |
| `shadow`   | Check OpenFGA but always allow, log mismatches | Migration phase - validate tuples   |
| `enforce`  | Deny if OpenFGA returns false                  | Production with full tuple coverage |

Set via `OPENFGA_ENFORCEMENT_MODE` environment variable. Default: `shadow`

## Available Actions

- `patient.read` - Read patient data
- `patient.register` - Register new patient
- `patient.edit_profile` - Edit patient profile
- `patient.edit_clinical` - Edit clinical data
- `appointment.book` - Book appointment
- `appointment.update` - Update appointment
- `report.upload` - Upload report
- `scan.lookup` - Scan patient lookup

## Environment Variables

```bash
# Required for OpenFGA integration
OPENFGA_ENFORCEMENT_MODE=shadow          # disabled | shadow | enforce
OPENFGA_API_URL=http://localhost:8080    # OpenFGA server URL
OPENFGA_STORE_ID=your-store-id           # OpenFGA store ID
OPENFGA_AUTHORIZATION_MODEL_ID=your-model-id  # Authorization model ID
OPENFGA_API_TOKEN=your-token             # Optional: API token for auth
OPENFGA_REQUEST_TIMEOUT_MS=2500          # Request timeout (default: 2500ms)

# Client-side hint (build time)
VITE_OPENFGA_ENABLED=true
```

## Architecture

### File Structure

```
app/lib/auth/
├── openfga-client.ts    # SDK client singleton via createServerOnlyFn
├── types.ts             # Authorization types
├── tuples.ts            # Action-to-tuple mapping
├── check.ts             # Core check function
├── observability.ts     # Shadow mode logging
└── README.md            # This file

app/lib/server-fns/middleware/
├── tenant-context.ts    # Tenant context middleware
├── authorization.ts     # Authorization middleware
└── audit.ts             # Audit logging middleware
```

### Middleware Composition

```
Server Function
    ↓
tenantFunctionMiddleware      # Injects userId, tenantId, role
    ↓
createAuthorizationMiddleware # Checks OpenFGA permission
    ↓
auditMutationMiddleware       # Logs mutation (optional)
    ↓
Handler                       # Business logic
```

### Authorization Flow

1. **Tenant Context**: Extract user ID, tenant ID, and role from Supabase session
2. **Authorization Check**: Call OpenFGA with appropriate tuple
3. **Decision**: Allow/deny based on mode and OpenFGA response
4. **Observability**: Log decision for shadow mode analysis
5. **Handler**: Execute if authorized

## Shadow Mode

Shadow mode is designed for safe migration from role-based to ReBAC authorization:

```
User Request
    ↓
OpenFGA Check (always performed)
    ↓
Decision Logged (allowed/denied)
    ↓
Request Allowed (regardless of decision)
    ↓
Analyze Logs for tuple gaps
```

Check logs for `wouldDeny: true` to find missing tuples:

```json
{"type":"openfga_authorization","wouldDeny":true,"action":"patient.read",...}
```

## Testing

```bash
# Run authorization tests
pnpm --filter @khanect/web-vite run test:run

# Type check
pnpm --filter @khanect/web-vite run typecheck
```

## Migration Guide

### From Role-Based to ReBAC

1. **Phase 1: Shadow Mode** (current)
   - Deploy with `OPENFGA_ENFORCEMENT_MODE=shadow`
   - Monitor logs for `wouldDeny: true` entries
   - Fix missing tuples in OpenFGA

2. **Phase 2: Enforce Mode**
   - Once no `wouldDeny` entries for 24h
   - Switch to `OPENFGA_ENFORCEMENT_MODE=enforce`
   - Monitor for authorization failures

3. **Phase 3: Cleanup**
   - Remove role-based checks from handlers
   - Keep middleware for clean enforcement

## Troubleshooting

### "openfga_not_configured" in enforce mode

Check that all required environment variables are set:

- OPENFGA_API_URL
- OPENFGA_STORE_ID
- OPENFGA_AUTHORIZATION_MODEL_ID

### Authorization denied unexpectedly

Check OpenFGA tuples:

```bash
# List tuples for a user
curl -X POST $OPENFGA_API_URL/stores/$OPENFGA_STORE_ID/read \
  -H "Content-Type: application/json" \
  -d '{"tuple_key":{"user":"user:<user-id>"}}'
```

### Shadow mode not logging

Check `NODE_ENV` - logs go to console in development, structured JSON in production.
