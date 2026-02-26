# Khanect Omni Health - Integrations
Last Updated: 2026-02-26


## Supabase

### Configuration

```typescript
// Environment variables
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

### Web Env Resolution (Hybrid Compatibility)

Web runtime tooling loads variables with this precedence:

1. Existing shell/CI environment (`process.env`)
2. `apps/web/.env.local` then `apps/web/.env`
3. `/.env.local` then `/.env`

This ensures both monorepo-root and app-local env files work, while allowing app-level overrides.

### Services Used

| Service | Purpose | Implementation |
|---------|---------|----------------|
| **Auth** | User authentication, session management | `@supabase/ssr` (web), `expo-secure-store` (mobile) |
| **Database** | PostgreSQL with RLS policies | `@supabase/supabase-js` |
| **Realtime** | Live data subscriptions | Supabase Realtime API |
| **Storage** | File/document storage | Supabase Storage API |

### Client Implementations

```typescript
// Web - Server Component
// apps/web/src/lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(url, key, { cookies: { getAll, setAll } })
}

// Web - Client Component
// apps/web/src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'
export function createClient() {
  return createBrowserClient(url, key)
}

// Mobile - Secure Storage
// apps/mobile-patient/src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
const ExpoSecureStoreAdapter = {
  getItem: async (key) => SecureStore.getItemAsync(key),
  setItem: async (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: async (key) => SecureStore.deleteItemAsync(key),
}
export const supabase = createClient(url, key, {
  auth: { storage: ExpoSecureStoreAdapter, autoRefreshToken: true }
})
```

## ABDM (Ayushman Bharat Digital Mission)

### Purpose
India's national digital health infrastructure for interoperability and health record exchange.

### Implementation

```
lib/abdm/
├── adapter.ts                # ABDM API adapter
└── fhir-mapper.ts            # FHIR R4 resource mapping

app/api/v1/abdm/
├── consent/
│   ├── request/route.ts      # POST - Request consent
│   ├── [id]/route.ts         # GET - Get consent, PATCH - Grant
│   └── [id]/revoke/route.ts  # POST - Revoke consent
├── health-records/
│   ├── discover/route.ts     # POST - Discover records
│   └── fetch/route.ts        # POST - Fetch FHIR Bundle
└── audit/log/route.ts        # GET - Query audit trail
```

### Consent Flow

```
1. Requester → POST /api/v1/abdm/consent/request
2. Patient receives notification
3. Patient grants → PATCH /api/v1/abdm/consent/[id]
4. Consent artifact stored in consent_artifacts table
5. Data access logged in consent_audit_log
6. Access verification via verify_consent() function
```

## Sentry

### Purpose
Error tracking and performance monitoring with PHI masking.

### Configuration

```typescript
// apps/web/next.config.ts
import { withSentryConfig } from '@sentry/nextjs'

const sentryWebpackPluginOptions = {
  silent: true,
  disableLogger: true,
}

export default process.env.SENTRY_DSN 
  ? withSentryConfig(nextConfig, sentryWebpackPluginOptions)
  : nextConfig
```

### Environment Variables
```
SENTRY_DSN=
```

### Files
- `sentry.client.config.ts` - Client-side Sentry config
- `sentry.server.config.ts` - Server-side Sentry config

## Email (Resend)

### Purpose
Transactional email delivery.

### Environment Variables
```
RESEND_API_KEY=
```

### Usage
Likely used in:
- Appointment reminders
- Welcome emails
- Password reset
- Consent notifications

## WhatsApp Business API

### Purpose
Patient notifications and reminders via WhatsApp.

### Environment Variables
```
WHATSAPP_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
```

### Usage
- Appointment reminders
- Lab result notifications
- Prescription ready alerts

## Push Notifications

### Implementation

```typescript
// Mobile registration
// apps/web/src/app/api/v1/mobile/push/register/route.ts
POST /api/v1/mobile/push/register
Body: { token: string, platform: 'ios' | 'android' }

// Mobile unregistration
// apps/web/src/app/api/v1/mobile/push/unregister/route.ts
POST /api/v1/mobile/push/unregister
Body: { token: string }
```

### Database Schema
```sql
-- From 008_push_notifications.sql
push_tokens table:
- id UUID
- user_id UUID
- token TEXT
- platform TEXT
- tenant_id UUID
- created_at TIMESTAMPTZ
- last_used_at TIMESTAMPTZ
```

## External Image Sources

### Configuration
```typescript
// apps/web/next.config.ts
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'images.unsplash.com' },
    { protocol: 'https', hostname: 'plus.unsplash.com' },
  ]
}
```

### Usage
Unsplash images for:
- Patient avatars (placeholders)
- Marketing/landing page content
- UI mockups

## Mobile Sync API

### Delta Sync
```typescript
// apps/web/src/app/api/v1/mobile/sync/route.ts
GET /api/v1/mobile/sync?since=timestamp&table=patients
```

Features:
- Timestamp-based incremental sync
- Pagination support
- Tenant-scoped data only

### Chunked Upload
```typescript
// apps/web/src/app/api/v1/mobile/upload/route.ts
POST /api/v1/mobile/upload - Initialize upload
PATCH /api/v1/mobile/upload/[id] - Upload chunk
GET /api/v1/mobile/upload/[id]/status - Check status
```

## Barcode Scanning

### Implementation
```typescript
// apps/mobile-staff/src/app/(tabs)/scan.tsx
Uses: expo-barcode-scanner, expo-camera

// Backend lookup
// apps/web/src/app/api/v1/mobile/scan/route.ts
POST /api/v1/mobile/scan
Body: { barcode: string }
Response: { patient: Patient, currentBed?: Bed }
```

## Third-Party Libraries

### Animation
| Library | Version | Usage |
|---------|---------|-------|
| framer-motion | ^12.29.2 | Web animations |
| gsap | ^3.14.2 | Complex animations |
| react-native-reanimated | ~3.16.0 | Mobile animations |

### Forms & Validation
| Library | Version | Usage |
|---------|---------|-------|
| zod | 4.3.6 (web), 3.22.4 (shared) | Schema validation |

### UI Components
| Library | Version | Usage |
|---------|---------|-------|
| @radix-ui/* | Various | Headless UI primitives |
| cmdk | ^1.1.1 | Command palette |
| lucide-react | ^0.563.0 | Icons (web) |
| lucide-react-native | ^0.454.0 | Icons (mobile) |

### Charts
| Library | Version | Usage |
|---------|---------|-------|
| recharts | ^3.7.0 | Data visualization |

### Drag & Drop
| Library | Version | Usage |
|---------|---------|-------|
| @dnd-kit/* | ^6-10 | Kanban boards |

## Integration Testing Notes

### Test Environments Needed
1. **Supabase** - Local Supabase CLI or staging project
2. **Sentry** - Sentry staging project (optional)
3. **ABDM** - ABDM sandbox environment
4. **WhatsApp** - WhatsApp Business test account
5. **Resend** - Resend test API key

### Mock Requirements
- Supabase auth for unit tests
- ABDM adapter for integration tests
- Push notification service for mobile tests

## Security Considerations

### PHI/PII Handling
- Sentry configured with PHI masking
- Audit logging for all data access
- RLS policies on all tenant tables
- Consent verification before data exchange

### API Keys
- Service role key never exposed to clients
- Anon key safe for client-side use
- Mobile API keys stored in secure storage

### Data Retention
- Audit logs: Configurable retention (default 365 days)
- Push tokens: Cleaned up on logout/uninstall
- Session data: Managed by Supabase Auth

