# Configuration System

> Centralized, type-safe application configuration.

## Overview

All application configuration lives in `src/config/index.ts` for single-source-of-truth management.

## Usage

```typescript
import { APP_CONFIG, UI_CONFIG, THEME_CONFIG, ERROR_MESSAGES } from '@/config'

// API settings
const timeout = APP_CONFIG.api.timeout

// Layout values
const padding = UI_CONFIG.layout.content.padding

// Error messages
const errorMsg = ERROR_MESSAGES.auth.unauthorized
```

## Configuration Categories

| Config | Purpose | Example Values |
|--------|---------|----------------|
| `APP_CONFIG` | Features, API, auth | `api.timeout`, `features.enableAnalytics` |
| `UI_CONFIG` | Layout, animations, z-index | `layout.content.padding`, `animation.duration` |
| `THEME_CONFIG` | Colors, fonts, radius | `colors.primary`, `fonts.sans` |
| `NAV_CONFIG` | Routes, navigation structure | `routes.dashboard`, `navItems` |
| `ERROR_MESSAGES` | Centralized error strings | `auth.unauthorized`, `api.networkError` |
| `VALIDATION_RULES` | Form validation patterns | `email.regex`, `phone.minLength` |

## Environment Configuration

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

## File Structure

```
src/
├── config/
│   └── index.ts          # Centralized configuration
└── lib/
    └── config/
        └── env.ts        # Environment variables
```

## Migration Guide

### Before
```typescript
const TIMEOUT = 5000
const RETRY_COUNT = 3
```

### After
```typescript
import { APP_CONFIG } from '@/config'
const timeout = APP_CONFIG.api.timeout
const retryCount = APP_CONFIG.api.retryCount
```
