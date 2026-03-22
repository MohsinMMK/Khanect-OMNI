# Frontend Patterns

> Configuration-driven, feature-flag enabled, i18n-ready frontend architecture for Khanect OMNI.

## Quick Links

| Pattern | File | Purpose |
|---------|------|---------|
| Configuration System | [`configuration.md`](./configuration.md) | Centralized app config |
| Feature Flags | [`feature-flags.md`](./feature-flags.md) | Runtime feature toggling |
| Internationalization | [`i18n.md`](./i18n.md) | Multi-language support |
| Data Fetching | [`data-fetching.md`](./data-fetching.md) | Smart caching hooks |

## Architecture Principles

1. **Configuration over Code** - All values live in config files
2. **Feature Flags** - Runtime toggling without deployments
3. **i18n Ready** - All strings translatable
4. **Smart Caching** - Automatic data caching and invalidation
5. **Type Safety** - Full TypeScript support

## Quick Start

```typescript
// Config
import { APP_CONFIG, UI_CONFIG } from '@/config'
const timeout = APP_CONFIG.api.timeout

// Feature flags
import { useFeatureFlag } from '@/lib/features'
const isEnabled = useFeatureFlag('aiAssistant')

// i18n
import { t } from '@/lib/features'
<h1>{t('nav.dashboard')}</h1>

// Data fetching
import { useSmartQuery } from '@/lib/hooks'
const { data } = useSmartQuery({ queryFn: fetchData, cacheKey: 'data' })
```

## Migration Status

### ✅ Completed
- Configuration system
- Feature flags
- i18n foundation
- Smart query hook
- Component registry
- shadcn compliance audit (409 → 248 issues)

### 🔄 In Progress (Gradual)
- Pages migrating to `UniversalLayout`
- Raw API calls → `useSmartQuery`
- Strings → i18n keys

## Commands

```bash
# Check compliance
pnpm run audit:shadcn
pnpm run audit:hardcoded
pnpm run lint:layout
```

## Best Practices

### ✅ DO
```typescript
// Use config
const padding = UI_CONFIG.layout.content.padding

// Use i18n
<h1>{t('patients.title')}</h1>

// Use feature flags
<FeatureGate flag="aiAssistant">...</FeatureGate>

// Use semantic tokens
<div className="bg-card text-foreground" />

// Use gap-*
<div className="flex flex-col gap-4">
```

### ❌ DON'T
```typescript
// Hardcoded values
const TIMEOUT = 5000
<div style={{ padding: '16px' }}>

// Raw colors
<div className="bg-blue-500">

// space-*
<div className="space-y-4">
```

## Related Documentation

- [shadcn Compliance](../10-shadcn-compliance.md) - UI component rules
- [Components](../components/) - Component patterns
- [Spacing & Layout](../spacing-and-layout/) - Layout system
