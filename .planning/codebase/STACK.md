# Khanect Omni Health - Technology Stack
Last Updated: 2026-02-26


> Multi-tenant Hospital Management SaaS Platform
> **Last Updated**: February 23, 2026

## Core Technologies

| Category | Technology | Version | Notes |
|----------|------------|---------|-------|
| **Runtime** | Bun | Latest | Package manager and script runner |
| **Monorepo** | Bun Workspaces | - | apps/* and packages/* |

## Web Application (`apps/web`)

| Category | Technology | Version |
|----------|------------|---------|
| **Framework** | Next.js | 16.2.0 |
| **React** | React | 19.2.3 |
| **Language** | TypeScript | 5.8.2 |
| **Styling** | Tailwind CSS | 4.0.14 |
| **UI Components** | Base UI | ^1.0.0 |
| **Animation** | Framer Motion | ^12.20.4 |
| **Charts** | Recharts | ^3.7.0 |
| **Icons** | Lucide React, Tabler Icons | ^0.563.0 / ^3.37.1 |
| **Toast** | Sonner | ^2.0.7 |
| **Drag/Drop** | @dnd-kit | ^6.3.1 |
| **Validation** | Zod | ^4.3.6 |
| **Error Tracking** | Sentry | ^10.40.0 |

### Key Dependencies

```typescript
// Core Framework
"next": "16.2.0"
"react": "19.2.3"
"react-dom": "19.2.3"

// Styling (Tailwind v4)
"tailwindcss": "^4.0.14"
"@tailwindcss/postcss": "^4"
"tw-animate-css": "^1.4.0"
"class-variance-authority": "^0.7.1"
"tailwind-merge": "^3.4.0"
"clsx": "^2.1.1"

// Database/Auth
"@supabase/supabase-js": "^2.97.0"
"@supabase/ssr": "^0.8.0"

// UI Primitives (Base UI)
"@base-ui-components/react": "^1.0.0"

// Observability
"@sentry/nextjs": "^10.40.0"

// Animation
"framer-motion": "^12.20.4"
"gsap": "^3.14.2"
```

## Mobile Applications

### Patient Mobile (`apps/mobile-patient`)

| Category | Technology | Version |
|----------|------------|---------|
| **Framework** | Expo | ~54.0.0 |
| **React** | React | 18.3.1 |
| **React Native** | React Native | 0.81.0 |
| **Router** | Expo Router | ~5.0.0 |
| **Styling** | NativeWind | ^4.1.0 |
| **State** | Zustand | ^5.0.3 |
| **Query** | TanStack Query | ^5.66.0 |
| **Icons** | Lucide React Native | ^0.454.0 |

### Staff Mobile (`apps/mobile-staff`)

| Category | Technology | Version |
|----------|------------|---------|
| **Framework** | Expo | ~54.0.0 |
| **React Native** | React Native | 0.81.0 |
| **Router** | Expo Router | ~5.0.0 |
| **Styling** | NativeWind | ^4.1.0 |
| **Camera** | expo-camera | ~17.0.0 |
| **Scanner** | expo-barcode-scanner | ~15.0.0 |

### Mobile-Exclusive Dependencies

```typescript
// Core
"expo": "~54.0.0"
"expo-router": "~5.0.0"
"nativewind": "^4.1.0"

// Storage & Security
"expo-secure-store": "~16.0.0"
"expo-local-authentication": "~16.0.0"
"@react-native-async-storage/async-storage": "^2.1.0"

// Notifications
"expo-notifications": "~0.30.0"

// Barcode/Scanning
"expo-camera": "~17.0.0"
"expo-barcode-scanner": "~15.0.0"

// Animation
"react-native-reanimated": "~4.0.0"
```

## Shared Package (`packages/shared`)

| Category | Technology | Version |
|----------|------------|---------|
| **Validation** | Zod | ^4.3.6 |
| **Database** | Supabase JS Client | ^2.97.0 |
| **Build** | TypeScript | ^5.8.2 |

### Package Exports

```typescript
// Main exports
"@khanect/shared"              // Main entry
"@khanect/shared/types"        // Type definitions
"@khanect/shared/validators"   // Zod schemas
"@khanect/shared/supabase"     // Database types
```

## Database

| Category | Technology |
|----------|------------|
| **Database** | PostgreSQL (Supabase) |
| **Auth** | Supabase Auth |
| **Realtime** | Supabase Realtime |
| **Storage** | Supabase Storage |

## Development Tools

| Category | Technology | Version |
|----------|------------|---------|
| **Linting** | ESLint | ^9 |
| **Type Checking** | TypeScript | ^5.8.2 |
| **Testing** | Vitest | ^3.0.0 |
| **Formatting** | Built into ESLint |

## Theme System

The application supports multiple color themes:
- **Slate** (default) - Cool gray tones
- **Warm** - Warm brown tones  
- **Cool** - Blue-gray tones
- **Sage** - Green tones
- **Rose** - Pink/rose tones

Each theme has both light and dark variants using CSS custom properties.

## Version Matrix

| Package | Web | Mobile-Patient | Mobile-Staff |
|---------|-----|----------------|--------------|
| **Next.js** | 16.2.0 | - | - |
| **Expo** | - | ~54.0.0 | ~54.0.0 |
| **React** | 19.2.3 | 18.3.1 | 18.3.1 |
| **React Native** | - | 0.81.0 | 0.81.0 |
| **Tailwind** | 4.0.14 | 3.4.0 | 3.4.0 |
| **Zod** | ^4.3.6 | ^4.3.6 | - |
| **Supabase JS** | ^2.97.0 | ^2.97.0 | - |
| **TypeScript** | ^5.8.2 | ^5.8.2 | ^5.8.2 |

## Recent Updates (February 2026)

| Package | Previous | Updated To |
|---------|----------|------------|
| Next.js | 16.1.6 | 16.2.0 |
| Expo | ~52.0.0 | ~54.0.0 |
| React Native | 0.76.0 | 0.81.0 |
| Supabase JS | ^2.93.3 | ^2.97.0 |
| Framer Motion | ^12.29.2 | ^12.20.4 |
| Sentry | ^10.39.0 | ^10.40.0 |
| TypeScript | ^5.0 | ^5.8.2 |
| React Query | ^5.62.0 | ^5.66.0 |
| Zustand | ^5.0.0 | ^5.0.3 |

---

**Note**: Mobile apps use Expo SDK 54 which requires React Native 0.81.0. Web app uses React 19.2.3 which is the latest stable version for Next.js 16.2.0.

