---
wave: 5
depends_on: ['34-PLAN-04-health-endpoint', '34-PLAN-01-docker']
estimated_effort: 2h
files_modified:
  - apps/web-vite/server/routes/api/config.ts
  - apps/web-vite/app/lib/config/runtime.ts
  - apps/web-vite/app/routes/__root.tsx
autonomous: true
gap_closure: true
---

# Plan 34-09: Runtime Config API (Gap Closure)

## Objective

Create a runtime configuration API that serves environment variables to the browser at request time. Eliminates Vite build-time bundling of env vars, ensuring true runtime configuration.

## Background

Cross-AI review identified **HIGH risk**: Vite may bundle `import.meta.env` values at build time, breaking DPDP compliance and preventing environment-specific configuration.

## Tasks

<task>
<id>1</id>
<description>Create server-side runtime config endpoint</description>
<read_first>
- apps/web-vite/server/routes/api/ (existing API routes)
- apps/web-vite/app/lib/ (client lib structure)
- .planning/phases/34-production-deploy/34-CONTEXT.md (D-04: runtime env injection)
</read_first>
<action>
Create `apps/web-vite/server/routes/api/config.ts`:

```typescript
import { defineEventHandler } from 'h3'

/**
 * Runtime Configuration Endpoint
 * 
 * Serves public configuration to the browser at request time.
 * This ensures env vars are truly runtime-injected, not build-time bundled.
 * 
 * SECURITY: Only expose PUBLIC/SANITIZED config here.
 * Never expose secrets, API keys, or sensitive data.
 */

interface RuntimeConfig {
  supabase: {
    url: string
    anonKey: string
  }
  api: {
    url: string | null
  }
  site: {
    url: string | null
  }
  livekit: {
    url: string | null
  }
  environment: 'development' | 'staging' | 'production'
}

// Define which env vars are public (safe for browser)
const PUBLIC_ENV_VARS = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'API_URL',
  'SITE_URL',
  'LIVEKIT_URL',
  'NODE_ENV',
] as const

export default defineEventHandler((event): RuntimeConfig => {
  // Set cache headers - config may change per deployment
  event.node.res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
  event.node.res.setHeader('Pragma', 'no-cache')

  // Detect environment
  const nodeEnv = process.env.NODE_ENV || 'development'
  const environment: RuntimeConfig['environment'] = 
    nodeEnv === 'production' 
      ? (process.env.SITE_URL?.includes('staging') ? 'staging' : 'production')
      : 'development'

  const config: RuntimeConfig = {
    supabase: {
      url: process.env.SUPABASE_URL || '',
      anonKey: process.env.SUPABASE_ANON_KEY || '',
    },
    api: {
      url: process.env.API_URL || null,
    },
    site: {
      url: process.env.SITE_URL || null,
    },
    livekit: {
      url: process.env.LIVEKIT_URL || null,
    },
    environment,
  }

  return config
})
```

This endpoint:
1. Reads env vars at request time (not build time)
2. Returns only public/safe configuration
3. Sets no-cache headers since config may change
4. Detects environment from SITE_URL pattern
</action>
<acceptance_criteria>
- `apps/web-vite/server/routes/api/config.ts` exists
- File exports defineEventHandler default handler
- Returns RuntimeConfig interface with supabase, api, site, livekit, environment
- Sets Cache-Control: no-store header
- Does not expose secrets (only SUPABASE_URL and SUPABASE_ANON_KEY which are public)
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Create client-side runtime config loader</description>
<read_first>
- apps/web-vite/server/routes/api/config.ts (server endpoint)
- apps/web-vite/app/lib/ (existing lib structure)
</read_first>
<action>
Create `apps/web-vite/app/lib/config/runtime.ts`:

```typescript
/**
 * Runtime Configuration Loader
 * 
 * Fetches configuration from server at runtime.
 * This ensures env vars are not bundled at build time.
 */

import { queryOptions } from '@tanstack/react-query'

export interface RuntimeConfig {
  supabase: {
    url: string
    anonKey: string
  }
  api: {
    url: string | null
  }
  site: {
    url: string | null
  }
  livekit: {
    url: string | null
  }
  environment: 'development' | 'staging' | 'production'
}

let cachedConfig: RuntimeConfig | null = null
let configPromise: Promise<RuntimeConfig> | null = null

/**
 * Fetch runtime config from server
 */
async function fetchRuntimeConfig(): Promise<RuntimeConfig> {
  const response = await fetch('/api/config')
  
  if (!response.ok) {
    throw new Error(`Failed to load runtime config: ${response.status}`)
  }
  
  return response.json()
}

/**
 * Get runtime configuration (cached)
 * Call this once at app startup
 */
export async function getRuntimeConfig(): Promise<RuntimeConfig> {
  // Return cached if available
  if (cachedConfig) {
    return cachedConfig
  }
  
  // Return existing promise if in-flight
  if (configPromise) {
    return configPromise
  }
  
  // Fetch and cache
  configPromise = fetchRuntimeConfig().then(config => {
    cachedConfig = config
    return config
  })
  
  return configPromise
}

/**
 * Get cached config (throws if not loaded)
 * Use after getRuntimeConfig() has been called
 */
export function getCachedConfig(): RuntimeConfig {
  if (!cachedConfig) {
    throw new Error('Runtime config not loaded. Call getRuntimeConfig() first.')
  }
  return cachedConfig
}

/**
 * React Query options for runtime config
 */
export const runtimeConfigQueryOptions = queryOptions({
  queryKey: ['runtime-config'],
  queryFn: fetchRuntimeConfig,
  staleTime: Infinity, // Config doesn't change during session
  gcTime: Infinity,
})

/**
 * Check if running in production
 */
export function isProduction(): boolean {
  return getCachedConfig().environment === 'production'
}

/**
 * Check if running in staging
 */
export function isStaging(): boolean {
  return getCachedConfig().environment === 'staging'
}

/**
 * Get Supabase configuration
 */
export function getSupabaseConfig(): { url: string; anonKey: string } {
  return getCachedConfig().supabase
}

/**
 * Get API URL
 */
export function getApiUrl(): string | null {
  return getCachedConfig().api.url
}
```

This client module:
1. Fetches config from `/api/config` at runtime
2. Caches config for the session
3. Provides React Query integration
4. Offers helper functions for common config access
</action>
<acceptance_criteria>
- `apps/web-vite/app/lib/config/runtime.ts` exists
- Exports RuntimeConfig interface
- Exports getRuntimeConfig() async function
- Exports getCachedConfig() function
- Exports runtimeConfigQueryOptions for React Query
- Exports helper functions: isProduction, isStaging, getSupabaseConfig, getApiUrl
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Integrate runtime config into root route</description>
<read_first>
- apps/web-vite/app/routes/__root.tsx (root route)
- apps/web-vite/app/lib/config/runtime.ts (config loader)
</read_first>
<action>
Update `apps/web-vite/app/routes/__root.tsx` to load runtime config:

Add the runtime config loader to the root route. Find the Route definition and update it:

```typescript
import { createRootRouteWithContext } from '@tanstack/react-router'
import { QueryClient } from '@tanstack/react-query'
import { getRuntimeConfig, RuntimeConfig } from '../lib/config/runtime'

// ... existing imports ...

interface RouterContext {
  queryClient: QueryClient
  runtimeConfig?: RuntimeConfig
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  // Add loader to fetch runtime config before rendering
  beforeLoad: async () => {
    const runtimeConfig = await getRuntimeConfig()
    return { runtimeConfig }
  },
  // ... existing loader, errorComponent, etc.
})
```

Also update the App component to handle loading state:

```typescript
function RootComponent() {
  // Runtime config is now available via Route.useRouteContext()
  const { runtimeConfig } = Route.useRouteContext()
  
  // If config failed to load, show error
  if (!runtimeConfig?.supabase.url) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h1>Configuration Error</h1>
        <p>Failed to load application configuration.</p>
        <p>Please refresh the page or contact support.</p>
      </div>
    )
  }
  
  return (
    <App runtimeConfig={runtimeConfig} />
  )
}
```

If the App component needs updating to accept runtimeConfig prop, update it accordingly.
</action>
<acceptance_criteria>
- `apps/web-vite/app/routes/__root.tsx` imports getRuntimeConfig
- Route has beforeLoad that calls getRuntimeConfig()
- Runtime config is added to RouterContext interface
- Root component handles missing config gracefully
- App component receives runtimeConfig prop
</acceptance_criteria>
</task>

<task>
<id>4</id>
<description>Build and verify runtime config integration</description>
<read_first>
- apps/web-vite/server/routes/api/config.ts
- apps/web-vite/app/lib/config/runtime.ts
- apps/web-vite/app/routes/__root.tsx
- apps/web-vite/package.json
</read_first>
<action>
Build the application and verify runtime config works:

```bash
cd apps/web-vite
pnpm build
```

Start the preview server:
```bash
pnpm preview &
sleep 3
```

Test the runtime config endpoint:
```bash
curl -s http://localhost:3000/api/config | jq .
```

Expected response structure (without env vars set):
```json
{
  "supabase": {
    "url": "",
    "anonKey": ""
  },
  "api": {
    "url": null
  },
  "site": {
    "url": null
  },
  "livekit": {
    "url": null
  },
  "environment": "development"
}
```

Test with env vars:
```bash
SUPABASE_URL=https://test.supabase.co SUPABASE_ANON_KEY=test-key pnpm preview &
sleep 3
curl -s http://localhost:3000/api/config | jq .
```

Expected:
```json
{
  "supabase": {
    "url": "https://test.supabase.co",
    "anonKey": "test-key"
  },
  ...
}
```

Verify Cache-Control header:
```bash
curl -I http://localhost:3000/api/config 2>&1 | grep -i cache-control
```

Should show: `Cache-Control: no-store, no-cache, must-revalidate`

Stop the preview server after verification.
</action>
<acceptance_criteria>
- `pnpm build` completes without errors
- `/api/config` endpoint returns JSON with config structure
- Response includes supabase.url and supabase.anonKey
- Cache-Control header is set to no-store
- Endpoint returns runtime env var values (not build-time)
- TypeScript types are correct
</acceptance_criteria>
</task>

<task>
<id>5</id>
<description>Document runtime config pattern</description>
<read_first>
- apps/web-vite/app/lib/config/runtime.ts
- .planning/phases/34-production-deploy/34-VALIDATION.md
</read_first>
<action>
Update `.planning/phases/34-production-deploy/34-VALIDATION.md` to document runtime config:

Add a new section "Runtime Configuration Pattern":

```markdown
## Runtime Configuration Pattern

### Problem
Vite bundles `import.meta.env` at build time, which:
- Breaks DPDP compliance (env vars in build artifacts)
- Prevents environment-specific configuration
- Requires rebuild for config changes

### Solution
Runtime configuration API that serves env vars at request time:

**Server Endpoint:** `/api/config`
- Reads env vars at request time
- Returns only public/safe configuration
- Sets no-cache headers

**Client Loader:** `app/lib/config/runtime.ts`
- Fetches config on app startup
- Caches for session duration
- React Query integration available

### Configuration Flow

```
Browser → /api/config → Server reads process.env → Returns JSON
   ↓
Client caches config → App uses runtime values
```

### Security
- Only public vars exposed (SUPABASE_URL, SUPABASE_ANON_KEY)
- Secrets remain server-side only
- No build-time env bundling

### Usage

```typescript
// In components
import { getCachedConfig, getSupabaseConfig } from '@/lib/config/runtime'

const { url, anonKey } = getSupabaseConfig()
```
```
</action>
<acceptance_criteria>
- 34-VALIDATION.md contains "Runtime Configuration Pattern" section
- Section explains the problem with build-time env bundling
- Section documents the server endpoint
- Section documents the client loader
- Section includes configuration flow diagram
- Section includes usage example
</acceptance_criteria>
</task>

## Verification Criteria

1. **Server Endpoint**: `/api/config` serves runtime env vars
2. **Client Loader**: Fetches and caches config on startup
3. **No Build-Time Bundling**: No `import.meta.env` usage for public config
4. **Cache Headers**: Config endpoint sets no-cache
5. **Security**: Only public vars exposed

## Must-Haves for Goal-Backward Verification

- [ ] `/api/config` endpoint exists and returns runtime config
- [ ] Client loader fetches config at app startup
- [ ] Config is not bundled at build time
- [ ] Cache-Control headers prevent caching
- [ ] Only public env vars are exposed
- [ ] Validation doc documents the pattern
</plan>
