# Technology Stack

**Analysis Date:** 2026-02-28

## Languages

**Primary:**
- TypeScript 5.9.2 - Used across all applications (web, mobile patient, mobile staff) with strict mode enabled
- JavaScript (ES2017+ via Babel) - For mobile app transpilation

**Secondary:**
- SQL - Supabase migrations and PostgreSQL functions

## Runtime

**Environment:**
- Node.js 22 (via workspace package manager)
- Bun - Primary package manager and task runner for workspace

**Package Manager:**
- Bun with npm-compatible lockfile (`bun.lock`)
- Workspace configuration in root `package.json` with `workspaces` field pointing to `apps/*` and `packages/*`

## Frameworks

**Core:**
- Next.js 16.1.6 - Web application framework with App Router
- React 19.2.3 - UI framework for web
- React Native 0.82.0 - Mobile framework
- Expo ~54.0.0 - Mobile build system and runtime for both patient and staff apps
- Expo Router ~5.0.0 - Mobile navigation

**Styling & UI:**
- Tailwind CSS 4.0.14 - Web styling (with PostCSS 4)
- Tailwind CSS 3.4.0 - Mobile styling
- NativeWind 4.1.0 - Tailwind CSS integration for React Native
- Base UI Components (@base-ui-components/react 1.0.0-rc.0) - Custom base component library
- Base UI (@base-ui/react ^1.2.0) - Base UI React library
- Radix UI 1.4.3 - Headless component library for web
- Lucide React 0.575.0 - Web icon library
- Lucide React Native 0.454.0 - Mobile icon library
- Remix Icon (@remixicon/react ^4.9.0) - Additional icon set
- Tabler Icons React (@tabler/icons-react ^3.37.1) - Additional icon set

**Animation & Motion:**
- Framer Motion 12.20.4 - Advanced animations for web
- GSAP 3.14.2 - Animation library for complex effects
- React Native Reanimated ~4.0.0 - Mobile animations

**Data Management:**
- Zustand 5.0.3 - State management for mobile apps
- TanStack React Query 5.66.0 - Server state management (patient mobile app)
- date-fns 4.1.0 - Date utilities

**Testing:**
- Vitest 3.0.0 - Unit and integration test runner (root and apps)
- Testing Library (@testing-library/react ^16.0.0, @testing-library/jest-dom ^6.6.0) - DOM testing
- JSDOM 26.0.0 - DOM implementation for Node.js tests

**Build/Dev:**
- TypeScript 5.9.2 - Type checking with compiler
- ESLint 9.0+ - Code linting
- ESLint Config Next (16.1.6) - Next.js specific ESLint rules
- PostCSS - CSS transformation (with Tailwind CSS v4)
- Vite (via @vitejs/plugin-react) - Fast build tooling for shared packages

**Form & Validation:**
- Zod 4.3.6 (web), 3.22.4 (shared) - Schema validation and type-safe forms

**UI Components & Enhancement:**
- Recharts 3.7.0 - Chart library for data visualization
- Sonner 2.0.7 - Toast notifications
- CMDk 1.1.1 - Command palette UI
- Class Variance Authority 0.7.1 - CSS-in-JS utility
- CLSX 2.1.1 - Class name utility
- React Day Picker 9.13.2 - Date picker component
- Tailwind Merge 3.4.0 - Merge Tailwind classes
- Next Themes 0.4.6 - Dark mode and theme management

**Mobile Specific:**
- AsyncStorage (@react-native-async-storage/async-storage ^2.1.0) - Local storage for mobile
- React Native Safe Area Context (5.0.0) - Safe area management
- React Native Screens ~4.24.0 - Native screen management
- React Native SVG 15.15.3 - SVG support for React Native
- Expo Local Authentication ~16.0.0 - Biometric auth for mobile
- Expo Secure Store ~15.0.0 - Secure credential storage
- Expo Notifications ~0.30.0 - Push notifications
- Expo Camera ~17.0.0 - Camera access (staff app)
- Expo Barcode Scanner ~14.0.1 - Barcode scanning (staff app)
- Expo Linking ~8.0.0 - Deep linking
- React Native Community NetInfo (@react-native-community/netinfo ^12.0.1) - Network status detection

## Key Dependencies

**Critical:**
- @supabase/supabase-js 2.97.0 - PostgreSQL/Auth client for web and mobile
- @supabase/ssr 0.8.0 - Server-side rendering utilities for Supabase auth

**Infrastructure & Observability:**
- @sentry/nextjs 10.39.0 - Error tracking and performance monitoring (optional, enabled via SENTRY_DSN)
- Upstash Redis (via REST API) - Distributed rate limiting for mobile APIs

**Notifications & Communications:**
- Resend (API client) - Email delivery service for appointment reminders (optional)
- WhatsApp Business API - SMS/WhatsApp messaging for appointment reminders (optional)

**Drag & Drop:**
- @dnd-kit/core 6.3.1 - Drag and drop library
- @dnd-kit/sortable 10.0.0 - Sortable interface for drag-drop
- @dnd-kit/utilities 3.2.2 - Utilities for drag-drop

## Configuration

**Environment:**
Required variables defined in `.env.example`:

**Web Runtime (Critical):**
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key

**Web Runtime - Deploy/Jobs:**
- `SUPABASE_SERVICE_ROLE_KEY` - Server-side Supabase access
- `UPSTASH_REDIS_REST_URL` - Redis REST endpoint for rate limiting
- `UPSTASH_REDIS_REST_TOKEN` - Redis authentication token

**Web Runtime - Optional Integrations:**
- `SENTRY_DSN` - Sentry error tracking (optional, errors degrade gracefully)
- `RESEND_API_KEY` - Resend email API key (required for email reminders)
- `RESEND_FROM_EMAIL` - Sender email address (default: notifications@khanect.health)
- `WHATSAPP_TOKEN` - WhatsApp API token (required for WhatsApp reminders)
- `WHATSAPP_PHONE_NUMBER_ID` - WhatsApp phone number ID (required for WhatsApp reminders)
- `JOB_FAILURE_WEBHOOK_URL` - Webhook for job failure notifications (optional)

**Mobile Runtime:**
- `EXPO_PUBLIC_SUPABASE_URL` - Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `EXPO_PUBLIC_API_URL` - Web API endpoint (default: http://localhost:3000/api/v1/mobile)

**Build:**
- TypeScript configured in `apps/web/tsconfig.json` with:
  - Target: ES2017
  - Module resolution: bundler
  - Path aliases: `@/*` → `./src/*`, `@khanect/shared` → shared package
  - JSX: react-jsx
  - Strict mode enabled
  - Incremental builds enabled

- Tailwind CSS 4 configured with PostCSS
- Next.js 16 with Sentry integration (conditional on SENTRY_DSN)

**Monorepo:**
- Root workspace with `bun` as task runner
- Shared package at `packages/shared/` compiled with TypeScript
- Web app at `apps/web/` running Next.js 16
- Mobile patient app at `apps/mobile-patient/` using Expo
- Mobile staff app at `apps/mobile-staff/` using Expo

## Platform Requirements

**Development:**
- Node.js 22
- Bun runtime/package manager
- TypeScript 5.9.2 compiler

**Production:**
- Deployment: Next.js 16 compatible hosting (Vercel, AWS, etc.)
- Database: Supabase/PostgreSQL 15+
- Cache/Rate-limit: Upstash Redis
- Mobile: iOS 14+, Android 9.0+ (via Expo)
- Email: Resend service account
- SMS/WhatsApp: WhatsApp Business API account
- Error tracking: Sentry project (optional)

---

*Stack analysis: 2026-02-28*
