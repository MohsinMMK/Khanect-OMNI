# Feature Flags

> Runtime feature toggling without deployments.

## Usage

### Hook (Programmatic)

```typescript
import { useFeatureFlag } from '@/lib/features'

function MyComponent() {
  const isEnabled = useFeatureFlag('aiAssistant')
  
  return isEnabled ? <AIAssistant /> : null
}
```

### Component (Declarative)

```typescript
import { FeatureGate } from '@/lib/features'

<FeatureGate flag="aiAssistant" fallback={<UpgradePrompt />}>
  <AIAssistant />
</FeatureGate>
```

### Dev Tools (Runtime Toggle)

```typescript
import { setFeatureOverride } from '@/lib/features'

// Enable/disable without deployment
setFeatureOverride('aiAssistant', true)
```

## Available Flags

| Flag | Description | Default |
|------|-------------|---------|
| `analytics` | Analytics tracking | `true` |
| `notifications` | Push notifications | `true` |
| `realTime` | WebSocket updates | `true` |
| `aiAssistant` | AI features | `false` |
| `darkMode` | Dark theme | `true` |
| `multiLanguage` | i18n support | `true` |
| `betaFeatures` | Experimental features | `false` |
| `maintenanceMode` | Read-only mode | `false` |

## Configuration UI

Use the built-in `ConfigPanel` component for a full configuration UI:

```tsx
import { ConfigPanel } from '@/components/config'

export default function SettingsPage() {
  return <ConfigPanel />
}
```

Components available:
- `ConfigPanel` - Full configuration UI with tabs
- `FeatureFlagPanel` - Toggle features at runtime
- `ConfigPreview` - Display current config

## Best Practices

1. **Always provide fallbacks** - Use `FeatureGate` with `fallback` prop
2. **Default to off for risky features** - New features should be opt-in
3. **Document flag purpose** - Add description when creating flags
4. **Clean up old flags** - Remove flags for fully launched features

## Migration

### Before
```tsx
<NewFeature />
```

### After
```tsx
import { FeatureGate } from '@/lib/features'
<FeatureGate flag="newFeature"><NewFeature /></FeatureGate>
```
