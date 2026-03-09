# Frontend Optimization Guide

> Centralized, configuration-driven frontend architecture for Khanect OMNI.

## Overview

This guide documents the optimized frontend architecture that eliminates hardcoded values and provides seamless, configurable functionality across all personas.

## Architecture Principles

1. **Configuration over Code** - All values live in config files
2. **Feature Flags** - Runtime toggling without deployments
3. **i18n Ready** - All strings translatable
4. **Smart Caching** - Automatic data caching and invalidation
5. **Component Registry** - Dynamic component configuration
6. **Type Safety** - Full TypeScript support

---

## 1. Configuration System

### Centralized Config (`src/config/index.ts`)

All application configuration in one place:

```typescript
import { APP_CONFIG, UI_CONFIG, THEME_CONFIG, ERROR_MESSAGES } from '@/config'

// Access anywhere
const timeout = APP_CONFIG.api.timeout
const padding = UI_CONFIG.layout.content.padding
const errorMsg = ERROR_MESSAGES.auth.unauthorized
```

### Configuration Categories

| Config | Purpose |
|--------|---------|
| `APP_CONFIG` | Features, API, auth, compliance |
| `UI_CONFIG` | Layout, animations, breakpoints, z-index |
| `THEME_CONFIG` | Colors, fonts, themes, radius |
| `NAV_CONFIG` | Routes, navigation structure |
| `ERROR_MESSAGES` | Centralized error strings |
| `VALIDATION_RULES` | Form validation patterns |

---

## 2. Feature Flags

### Usage

```typescript
import { useFeatureFlag, FeatureGate } from '@/lib/features'

// Hook
const isEnabled = useFeatureFlag('aiAssistant')

// Component
<FeatureGate flag="aiAssistant" fallback={<UpgradePrompt />}>
  <AIAssistant />
</FeatureGate>
```

### Runtime Toggle (Dev Tools)

```typescript
import { setFeatureOverride } from '@/lib/features'

// Enable/disable without deployment
setFeatureOverride('aiAssistant', true)
```

### Available Flags

- `analytics` - Analytics tracking
- `notifications` - Push notifications
- `realTime` - WebSocket updates
- `aiAssistant` - AI features
- `darkMode` - Dark theme
- `multiLanguage` - i18n support
- `betaFeatures` - Experimental features
- `maintenanceMode` - Read-only mode

---

## 3. Internationalization (i18n)

### Usage

```typescript
import { useTranslation, t } from '@/lib/features'

// Hook (reactive)
const { t, language, setLanguage } = useTranslation()
<h1>{t('nav.dashboard')}</h1>

// Direct (non-reactive)
<button>{t('common.save')}</button>
```

### Adding Translations

```typescript
import { registerTranslations } from '@/lib/features'

registerTranslations('hi', {
  'nav.dashboard': 'डैशबोर्ड',
  'common.save': 'सहेजें',
})
```

### Formatting

```typescript
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/features'

formatCurrency(1500) // "₹1,500.00"
formatDate(new Date()) // "Mar 10, 2026"
formatRelativeTime(date) // "2 hours ago"
```

---

## 4. Smart Data Fetching

### useSmartQuery Hook

```typescript
import { useSmartQuery, invalidateQuery } from '@/lib/hooks/use-smart-query'

function PatientList() {
  const { data, isLoading, error, refetch } = useSmartQuery({
    queryFn: () => fetchPatients(),
    cacheKey: 'patients-list',
    cacheTime: 5 * 60 * 1000, // 5 minutes
    staleTime: 30 * 1000, // 30 seconds
    retryCount: 3,
    onSuccess: (data) => console.log('Loaded:', data),
  })
  
  if (isLoading) return <Skeleton />
  if (error) return <Error message={error.message} />
  
  return <List data={data} />
}

// Invalidate cache elsewhere
invalidateQuery('patients-list')
```

### Features

- ✅ Automatic caching
- ✅ Request deduplication
- ✅ Retry with exponential backoff
- ✅ Window focus refetch
- ✅ Online/offline handling
- ✅ AbortController cleanup

---

## 5. Component Registry

### Register Components

```typescript
import { registerComponent, registerWidget } from '@/lib/features'

registerComponent('PatientCard', PatientCard, {
  defaultProps: { variant: 'compact' },
  config: {
    displayName: 'Patient Card',
    category: 'data-display',
  },
})

registerWidget({
  id: 'patient-census',
  type: 'chart',
  title: 'Patient Census',
  component: 'DonutChart',
  colSpan: 4,
  permissions: ['read:patients'],
})
```

### Dynamic Rendering

```typescript
import { renderFromSpec } from '@/lib/features'

const spec = {
  component: 'PatientCard',
  props: { patientId: '123' },
  children: [
    { component: 'Badge', props: { status: 'active' } },
  ],
}

return renderFromSpec(spec)
```

---

## 6. Environment Configuration

### Required Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### Optional Feature Flags

```bash
NEXT_PUBLIC_FEATURE_ANALYTICS=true
NEXT_PUBLIC_FEATURE_AI=true
NEXT_PUBLIC_FEATURE_NOTIFICATIONS=false
```

### Access in Code

```typescript
import { env } from '@/lib/config/env'

if (env.isDev) console.log('Debug mode')
```

---

## 7. Build Optimization

### Code Splitting

```typescript
// Lazy load heavy components
const HeavyChart = lazy(() => import('@/components/charts/HeavyChart'))

// Preload on hover
const prefetchChart = () => {
  import('@/components/charts/HeavyChart')
}
```

### Smart Preloading

```typescript
import { prefetchQuery } from '@/lib/hooks/use-smart-query'

// Prefetch data on route hover
onRouteHover={() => prefetchQuery('dashboard-stats', fetchStats)}
```

---

## 8. Auditing

### Check for Hardcoded Values

```bash
# Run audit
pnpm run audit:hardcoded

# Output:
# ❌ Hardcoded pixel value - use Tailwind
# ⚠️  Hardcoded timeout - use APP_CONFIG
```

### Check Layout Consistency

```bash
pnpm run lint:layout
```

---

## 9. Best Practices

### ✅ DO

```typescript
// Use config
const { data } = useSmartQuery({ cacheKey: 'patients', ... })

// Use i18n
<h1>{t('patients.title')}</h1>

// Use feature flags
<FeatureGate flag="aiAssistant">...</FeatureGate>

// Use semantic tokens
<div className="bg-card text-foreground" />
```

### ❌ DON'T

```typescript
// Hardcoded values
<div style={{ padding: '16px' }} />
setTimeout(fn, 5000)
<h1>Patient Dashboard</h1>

// Direct API calls
fetch('https://api.example.com/data')

// Magic numbers
if (status === 200) { ... }
```

---

## 10. Migration Guide

### Step 1: Replace Hardcoded Strings

```typescript
// Before
<button>Save Changes</button>

// After
import { t } from '@/lib/features'
<button>{t('common.save')}</button>
```

### Step 2: Move to Config

```typescript
// Before
const TIMEOUT = 5000

// After
import { APP_CONFIG } from '@/config'
const timeout = APP_CONFIG.api.timeout
```

### Step 3: Use Smart Query

```typescript
// Before
const [data, setData] = useState(null)
useEffect(() => { fetchData().then(setData) }, [])

// After
import { useSmartQuery } from '@/lib/hooks/use-smart-query'
const { data } = useSmartQuery({ queryFn: fetchData, cacheKey: 'data' })
```

### Step 4: Add Feature Gates

```typescript
// Before
<NewFeature />

// After
import { FeatureGate } from '@/lib/features'
<FeatureGate flag="newFeature"><NewFeature /></FeatureGate>
```

---

## Commands Reference

| Command | Purpose |
|---------|---------|
| `pnpm run lint:layout` | Check layout spacing consistency |
| `pnpm run audit:hardcoded` | Find hardcoded values |
| `pnpm run test` | Run unit tests |
| `pnpm run build` | Production build |

---

## File Structure

```
src/
├── config/
│   └── index.ts          # Centralized configuration
├── lib/
│   ├── config/
│   │   └── env.ts        # Environment variables
│   ├── features/
│   │   ├── index.ts      # Feature exports
│   │   ├── feature-flags.ts
│   │   ├── component-registry.ts
│   │   └── i18n.ts
│   └── hooks/
│       └── use-smart-query.ts
└── components/
    └── shared/
        └── layout/
            ├── UniversalLayout.tsx  # Single layout source
            └── __tests__/
                └── layout-spacing.test.tsx
```

---

## shadcn/ui Compliance

All components must follow shadcn/ui conventions:

| Rule | Implementation |
|------|----------------|
| Spacing | Use `gap-*`, not `space-x/y-*` |
| Colors | Semantic tokens (`bg-primary`, not `bg-blue-500`) |
| Sizing | Use `size-*` when width=height |
| Conditionals | Use `cn()` utility |
| Dark mode | Semantic tokens handle automatically |
| Overlays | No manual z-index |

See [shadcn-compliance.md](./10-shadcn-compliance.md) for full guidelines.

Run compliance check:
```bash
pnpm run audit:shadcn
```

---

## Summary

The optimized frontend provides:

- ✅ **Zero hardcoded values** - Everything is configurable
- ✅ **Runtime feature toggling** - No deployments needed
- ✅ **Multi-language ready** - All strings externalized
- ✅ **Smart caching** - Automatic data optimization
- ✅ **Type safety** - Full TypeScript coverage
- ✅ **Consistent spacing** - 16px standard enforced
- ✅ **Persona agnostic** - One layout component for all
- ✅ **shadcn compliant** - Follows all UI conventions

For questions or issues, refer to the component source or create a new issue.
