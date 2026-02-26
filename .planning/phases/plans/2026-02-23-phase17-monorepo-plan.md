# Phase 17: Mobile Monorepo + Shared Platform - Implementation Plan
Last Updated: 2026-02-26


> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Transform single Next.js app into unified monorepo with web + 2 mobile apps + shared packages

**Architecture:** Bun workspaces with apps/ and packages/ structure

**Tech Stack:** Next.js 16, Expo 52, React Native 0.76, NativeWind v4, TypeScript 5

---

## Task 1: Create Workspace Infrastructure

**Files:**
- Modify: `package.json` (root)
- Create: `bun-workspace.yaml`
- Create: `apps/` directory structure
- Create: `packages/shared/` directory structure

**Step 1: Update root package.json for workspaces**

```json
{
  "name": "khanect-omni-health",
  "version": "0.1.0",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "bun run --filter @khanect/web dev",
    "dev:web": "bun run --filter @khanect/web dev",
    "dev:mobile-patient": "bun run --filter @khanect/mobile-patient start",
    "dev:mobile-staff": "bun run --filter @khanect/mobile-staff start",
    "build": "bun run --filter '*' build",
    "lint": "eslint",
    "typecheck": "bun run --filter '*' typecheck"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "typescript": "^5"
  }
}
```

**Step 2: Create bun-workspace.yaml**

```yaml
name: khanect-omni-health-workspace
packages:
  - apps/*
  - packages/*
```

**Step 3: Create directory structure**

```bash
mkdir -p apps/web apps/mobile-patient apps/mobile-staff
mkdir -p packages/shared/src/{types,validators,supabase,constants}
```

**Step 4: Verify**

Run: `bun install`
Expected: No errors, workspaces recognized

**Step 5: Commit**

```bash
git add package.json bun-workspace.yaml
git commit -m "feat: setup bun workspaces for monorepo"
```

---

## Task 2: Create Shared Package

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/types/index.ts`
- Create: `packages/shared/src/validators/index.ts`
- Create: `packages/shared/src/supabase/client.ts`
- Create: `packages/shared/src/constants/index.ts`

**Step 1: Create shared package.json**

```json
{
  "name": "@khanect/shared",
  "version": "0.1.0",
  "private": true,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "./types": {
      "types": "./dist/types/index.d.ts",
      "default": "./dist/types/index.js"
    },
    "./validators": {
      "types": "./dist/validators/index.d.ts",
      "default": "./dist/validators/index.js"
    },
    "./supabase": {
      "types": "./dist/supabase/index.d.ts",
      "default": "./dist/supabase/index.js"
    }
  },
  "scripts": {
    "build": "tsc",
    "typecheck": "tsc --noEmit",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "zod": "^3.22.4",
    "@supabase/supabase-js": "^2.93.3"
  },
  "devDependencies": {
    "typescript": "^5"
  }
}
```

**Step 2: Create shared tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "declaration": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 3: Create type definitions**

```typescript
// packages/shared/src/types/index.ts
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  tenant_id: string;
  role: 'admin' | 'provider' | 'staff' | 'patient';
  created_at: string;
}

export interface Patient {
  id: string;
  tenant_id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  tenant_id: string;
  patient_id: string;
  provider_id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  notes?: string;
  created_at: string;
  updated_at: string;
}
```

**Step 4: Create validators**

```typescript
// packages/shared/src/validators/index.ts
import { z } from 'zod';

export const tenantSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
});

export const createPatientSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  date_of_birth: z.string().datetime().optional(),
  phone: z.string().max(20).optional(),
});

export const createAppointmentSchema = z.object({
  patient_id: z.string().uuid(),
  provider_id: z.string().uuid(),
  scheduled_at: z.string().datetime(),
  duration_minutes: z.number().min(5).max(480),
  notes: z.string().max(2000).optional(),
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
```

**Step 5: Create Supabase client contracts**

```typescript
// packages/shared/src/supabase/client.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Tenant, User, Patient, Appointment } from '../types/index.js';

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: Tenant;
        Insert: Omit<Tenant, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Tenant, 'id' | 'created_at'>>;
      };
      users: {
        Row: User;
        Insert: Omit<User, 'created_at'>;
        Update: Partial<Omit<User, 'id' | 'created_at'>>;
      };
      patients: {
        Row: Patient;
        Insert: Omit<Patient, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Patient, 'id' | 'created_at'>>;
      };
      appointments: {
        Row: Appointment;
        Insert: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Appointment, 'id' | 'created_at'>>;
      };
    };
  };
}

export type TypedSupabaseClient = SupabaseClient<Database>;

export function createSupabaseClient(
  supabaseUrl: string,
  supabaseKey: string
): TypedSupabaseClient {
  return createClient<Database>(supabaseUrl, supabaseKey);
}
```

**Step 6: Create shared exports**

```typescript
// packages/shared/src/index.ts
export * from './types/index.js';
export * from './validators/index.js';
export * from './supabase/client.js';
```

**Step 7: Build and verify**

Run: `cd packages/shared && bun install && bun run build`
Expected: dist/ folder created with compiled JS and .d.ts files

**Step 8: Commit**

```bash
git add packages/shared
git commit -m "feat: create @khanect/shared package with types, validators, supabase"
```

---

## Task 3: Move Web App to apps/web

**Files:**
- Move: All web app files from root to `apps/web/`
- Create: `apps/web/package.json`
- Modify: Config files for new paths

**Step 1: Move existing source files**

Move these from root to apps/web/:
- src/ → apps/web/src/
- public/ → apps/web/public/
- next.config.ts → apps/web/next.config.ts
- postcss.config.mjs → apps/web/postcss.config.mjs
- tailwind.config (if exists)
- tsconfig.json → apps/web/tsconfig.json
- eslint.config.mjs → apps/web/eslint.config.mjs
- components.json → apps/web/components.json
- sentry.client.config.ts → apps/web/sentry.client.config.ts

**Step 2: Create web package.json**

```json
{
  "name": "@khanect/web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "@khanect/shared": "workspace:*",
    "@radix-ui/react-avatar": "^1.1.11",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-label": "^2.1.8",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-separator": "^1.1.8",
    "@radix-ui/react-slot": "^1.2.4",
    "@radix-ui/react-tabs": "^1.1.13",
    "@sentry/nextjs": "^10.39.0",
    "@supabase/ssr": "^0.8.0",
    "@supabase/supabase-js": "^2.93.3",
    "@tabler/icons-react": "^3.37.1",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.1.1",
    "framer-motion": "^12.29.2",
    "gsap": "^3.14.2",
    "lucide-react": "^0.563.0",
    "next": "16.1.6",
    "next-themes": "^0.4.6",
    "radix-ui": "^1.4.3",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "recharts": "^3.7.0",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.4.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.1.6",
    "tailwindcss": "^4",
    "tw-animate-css": "^1.4.0",
    "typescript": "^5"
  }
}
```

**Step 3: Update tsconfig.json for workspace reference**

Add to apps/web/tsconfig.json:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@khanect/shared": ["../../packages/shared/dist"]
    }
  }
}
```

**Step 4: Install dependencies and verify**

Run: `bun install`
Run: `cd apps/web && bun run typecheck`
Expected: No type errors

**Step 5: Test dev server**

Run: `bun run dev`
Expected: Web app starts on localhost:3000

**Step 6: Commit**

```bash
git add apps/web
git rm -r src public next.config.ts postcss.config.mjs ... # old root files
git commit -m "refactor: move web app to apps/web"
```

---

## Task 4: Create Mobile Patient App Scaffold

**Files:**
- Create: `apps/mobile-patient/package.json`
- Create: `apps/mobile-patient/app.json`
- Create: `apps/mobile-patient/tsconfig.json`
- Create: `apps/mobile-patient/metro.config.js`
- Create: `apps/mobile-patient/tailwind.config.js`
- Create: `apps/mobile-patient/src/app/_layout.tsx`
- Create: `apps/mobile-patient/src/app/index.tsx`

**Step 1: Create patient mobile package.json**

```json
{
  "name": "@khanect/mobile-patient",
  "version": "0.1.0",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@khanect/shared": "workspace:*",
    "expo": "~52.0.0",
    "expo-constants": "~17.0.0",
    "expo-linking": "~7.0.0",
    "expo-router": "~4.0.0",
    "expo-secure-store": "~14.0.0",
    "expo-status-bar": "~2.0.0",
    "nativewind": "^4.1.0",
    "react": "18.3.1",
    "react-native": "0.76.0",
    "react-native-reanimated": "~3.16.0",
    "react-native-safe-area-context": "4.12.0",
    "react-native-screens": "~4.0.0",
    "tailwindcss": "^3.4.0"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0",
    "@types/react": "~18.3.0",
    "typescript": "^5"
  },
  "private": true
}
```

**Step 2: Create app.json**

```json
{
  "expo": {
    "name": "Khanect Patient",
    "slug": "khanect-patient",
    "version": "0.1.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.khanect.patient"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.khanect.patient"
    },
    "web": {
      "bundler": "metro"
    },
    "plugins": ["expo-router", "expo-secure-store"]
  }
}
```

**Step 3: Create NativeWind configuration**

```javascript
// apps/mobile-patient/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
    },
  },
  plugins: [],
};
```

```javascript
// apps/mobile-patient/metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './src/global.css' });
```

**Step 4: Create app layout with NativeWind**

```tsx
// apps/mobile-patient/src/app/_layout.tsx
import '../global.css';
import { Slot } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Slot />
    </SafeAreaProvider>
  );
}
```

```css
/* apps/mobile-patient/src/global.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**Step 5: Create home screen**

```tsx
// apps/mobile-patient/src/app/index.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-white p-6">
      <Text className="text-2xl font-bold text-gray-900 mb-4">
        Khanect Patient
      </Text>
      <Text className="text-gray-600 mb-8">
        Welcome to your healthcare companion
      </Text>
      
      <TouchableOpacity 
        className="bg-primary-600 py-4 px-6 rounded-xl"
        onPress={() => router.push('/appointments')}
      >
        <Text className="text-white font-semibold text-center">
          Book Appointment
        </Text>
      </TouchableOpacity>
    </View>
  );
}
```

**Step 6: Install and verify**

Run: `cd apps/mobile-patient && bun install`
Run: `bun run typecheck`
Expected: No errors

**Step 7: Commit**

```bash
git add apps/mobile-patient
git commit -m "feat: create mobile-patient app scaffold with expo + nativewind"
```

---

## Task 5: Create Mobile Staff App Scaffold

**Files:**
- Create: `apps/mobile-staff/package.json`
- Create: `apps/mobile-staff/app.json`
- Create: `apps/mobile-staff/tsconfig.json`
- Create: `apps/mobile-staff/metro.config.js`
- Create: `apps/mobile-staff/tailwind.config.js`
- Create: `apps/mobile-staff/src/app/_layout.tsx`
- Create: `apps/mobile-staff/src/app/index.tsx`

**Step 1-5:** Same structure as mobile-patient, but with:
- Name: "Khanect Staff"
- Slug: "khanect-staff"
- Package: "com.khanect.staff"
- Different home screen content (clinical focus)

**Step 6: Create staff-specific home screen**

```tsx
// apps/mobile-staff/src/app/index.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function StaffHomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-gray-50 p-6">
      <Text className="text-2xl font-bold text-gray-900 mb-4">
        Khanect Staff
      </Text>
      
      <View className="space-y-4">
        <TouchableOpacity 
          className="bg-primary-600 py-4 px-6 rounded-xl"
          onPress={() => router.push('/rounds')}
        >
          <Text className="text-white font-semibold text-center">
            Start Rounds
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="bg-white py-4 px-6 rounded-xl border border-gray-200"
          onPress={() => router.push('/scan')}
        >
          <Text className="text-gray-900 font-semibold text-center">
            Scan Wristband
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="bg-white py-4 px-6 rounded-xl border border-gray-200"
          onPress={() => router.push('/tasks')}
        >
          <Text className="text-gray-900 font-semibold text-center">
            View Tasks
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
```

**Step 7-8:** Install, verify, commit

---

## Task 6: Create Shared Tailwind Config

**Files:**
- Create: `packages/shared/tailwind.config.ts`
- Modify: `apps/mobile-patient/tailwind.config.js`
- Modify: `apps/mobile-staff/tailwind.config.js`
- Modify: Web tailwind config (if separate)

**Step 1: Create shared tailwind config**

```typescript
// packages/shared/tailwind.config.ts
import type { Config } from 'tailwindcss';

export const theme = {
  colors: {
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
    },
    gray: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    },
    success: {
      50: '#f0fdf4',
      500: '#22c55e',
      600: '#16a34a',
    },
    warning: {
      50: '#fffbeb',
      500: '#f59e0b',
      600: '#d97706',
    },
    error: {
      50: '#fef2f2',
      500: '#ef4444',
      600: '#dc2626',
    },
  },
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
  },
  spacing: {
    'safe-top': 'env(safe-area-inset-top)',
    'safe-bottom': 'env(safe-area-inset-bottom)',
  },
};

export default theme;
```

**Step 2: Update mobile configs to use shared theme**

```javascript
// apps/mobile-patient/tailwind.config.js
const { theme } = require('@khanect/shared/tailwind.config');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: theme,
  },
  plugins: [],
};
```

**Step 3: Verify token parity**

Check that primary-600 = #2563eb in all apps

**Step 4: Commit**

```bash
git add packages/shared/tailwind.config.ts
git commit -m "feat: shared tailwind theme config for token parity"
```

---

## Task 7: Final Verification

**Step 1: Root install**

Run: `bun install` (from root)
Expected: All workspace dependencies installed

**Step 2: Type check all packages**

Run: `bun run typecheck`
Expected: No errors in any package

**Step 3: Test web dev**

Run: `bun run dev:web`
Expected: Web app runs on localhost:3000

**Step 4: Test mobile-patient**

Run: `cd apps/mobile-patient && bun run start`
Expected: Expo dev server starts

**Step 5: Test mobile-staff**

Run: `cd apps/mobile-staff && bun run start`
Expected: Expo dev server starts

**Step 6: Final commit**

```bash
git add .
git commit -m "feat: complete phase 17 - mobile monorepo + shared platform"
```

---

## Success Criteria Verification

| Criteria | Verification Command |
|----------|---------------------|
| Web runs | `bun run dev:web` → localhost:3000 |
| Mobile patient runs | `cd apps/mobile-patient && bun run start` |
| Mobile staff runs | `cd apps/mobile-staff && bun run start` |
| Shared package works | `bun run typecheck` passes |
| Token parity | Colors match across all apps |

---

**Plan Complete!** Ready for execution via subagent-driven-development or executing-plans.

