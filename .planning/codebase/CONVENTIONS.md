# Coding Conventions

**Analysis Date:** 2026-02-07

## Naming Patterns

**Files:**
- PascalCase for React components (`PatientCard.tsx`, `GreetingHeader.tsx`)
- camelCase for utilities (`utils.ts`, `client.ts`, `server.ts`)
- kebab-case for shadcn/ui components (`bento-grid.tsx`)
- `mock-data.ts` for data fixtures

**Functions:**
- camelCase for all functions (`getGreeting`, `getVitalStatus`, `formatDate`)
- `handle` prefix for event handlers (`handleSignOut`, `handleDragEnd`, `handleDragOver`)
- No special prefix for async functions

**Variables:**
- camelCase for variables (`collapsed`, `isDragging`, `pathname`)
- camelCase for constant objects (`accentColors`, `priorityColors`, `diagnosisColors`)
- No underscore prefix for private members

**Types:**
- PascalCase for interfaces, no `I` prefix (`StatsCardProps`, `PatientData`)
- PascalCase for type aliases (`TimelineEvent`, `KanbanTask`)
- Suffix `Props` for component props interfaces (`PatientCardProps`, `JobCardProps`)
- Suffix `Data` for data shapes (`PatientData`)

## Code Style

**Formatting:**
- No Prettier config (manual/editor defaults)
- 2-space indentation
- Single quotes in JS/TS imports
- Double quotes in JSX attributes
- Semicolons required
- Trailing commas in multiline objects/arrays

**Linting:**
- ESLint v9 flat config (`eslint.config.mjs`)
- Extends `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`
- Ignores `.next/`, `out/`, `build/`, `next-env.d.ts`
- Run: `bun run lint`

## Import Organization

**Order:**
1. Next.js imports (`next/link`, `next/navigation`, `next/font`)
2. React imports (`react`, `react-dom`)
3. External packages (`gsap`, `lucide-react`, `framer-motion`, `recharts`)
4. Internal modules via alias (`@/lib/utils`, `@/lib/supabase/client`, `@/context/TenantContext`)
5. Relative imports (`./`, `../`)

**Grouping:**
- No enforced blank lines between groups (varies by file)
- Named imports preferred: `import { Component } from '@/path'`

**Path Aliases:**
- `@/*` maps to `./src/*`
- No other aliases

## Error Handling

**Patterns:**
- `try/catch` in auth flows with `console.error`
- `if (error)` checks on Supabase responses
- `instanceof Error` for safe error message extraction
- No custom error classes

**Error Types:**
- Auth errors: logged to console, displayed via `setError` state
- Data fetch errors: logged to console, UI shows empty state
- No error boundaries implemented

## Logging

**Framework:**
- `console.error` for errors
- `console.log` occasionally for debugging
- No structured logging library

**Patterns:**
- Log at error boundaries only
- No production logging strategy

## Comments

**When to Comment:**
- Explain "why" for non-obvious logic: `// GSAP animation for sidebar toggle - ultra smooth`
- Section markers in JSX: `{/* Toggle Button */}`, `{/* Navigation */}`
- Avoid obvious comments

**JSDoc/TSDoc:**
- Not used
- Types serve as documentation via TypeScript interfaces

**TODO Comments:**
- Rarely used in current codebase

## Function Design

**Size:**
- Most components under 150 lines
- Several larger components (200-250 lines) that could be split
- Helper functions defined inside component body

**Parameters:**
- Destructured props in component signatures: `function Component({ prop1, prop2 }: Props)`
- Object parameters for complex data

**Return Values:**
- JSX return for components
- Early returns for guard clauses in utility functions

## Module Design

**Exports:**
- Named exports for components: `export function PatientCard() {}`
- `export interface` for props types shared across files
- Default exports not used (except where Next.js requires)

**Barrel Files:**
- `src/components/dashboard/index.ts` - re-exports dashboard widgets
- `src/components/layout/index.ts` - re-exports layout components
- `src/components/provider/index.ts` - re-exports provider widgets
- `src/components/dashboard/StatsCards/index.ts` - re-exports stat cards

**Client Directive:**
- `'use client'` at top of all interactive components
- Server components are default (no directive) in layouts

---

*Convention analysis: 2026-02-07*
*Update when patterns change*
