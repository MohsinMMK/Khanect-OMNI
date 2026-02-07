# Technology Stack

**Analysis Date:** 2026-02-07

## Languages

**Primary:**
- TypeScript ^5 - All application code (`.ts`, `.tsx`)

**Secondary:**
- CSS - Styling via Tailwind CSS v4 (`globals.css`, design tokens)
- JavaScript - Config files (`sync-agents.js`, `eslint.config.mjs`)

## Runtime

**Environment:**
- Bun - Package manager and runtime
- Node.js compatible (Next.js server)
- Target: ES2017 (per `tsconfig.json`)

**Package Manager:**
- Bun
- Lockfile: `bun.lock` present

## Frameworks

**Core:**
- Next.js 16.1.6 - Full-stack React framework (App Router)
- React 19.2.3 - UI library
- Tailwind CSS ^4 - Utility-first styling

**Testing:**
- None configured

**Build/Dev:**
- TypeScript ^5 - Type checking
- ESLint ^9 - Linting (`eslint-config-next/core-web-vitals` + `typescript`)
- `@tailwindcss/postcss` ^4 - PostCSS processing

## Key Dependencies

**Critical:**
- `@supabase/supabase-js` ^2.93.3 - Database access and auth
- `@supabase/ssr` ^0.8.0 - Server-side session management (cookie-based)
- `next-themes` ^0.4.6 - Dark/light theme toggle

**UI:**
- shadcn/ui (Radix UI primitives) - Component library (avatar, button, card, dialog, etc.)
- `lucide-react` ^0.563.0 - Icon library
- `framer-motion` ^12.29.2 - Page transitions and component animations
- `gsap` ^3.14.2 - Advanced animations (sidebar toggle, detail panels)
- `recharts` ^3.7.0 - Data visualization charts

**Interaction:**
- `@dnd-kit/core` ^6.3.1 + `@dnd-kit/sortable` ^10.0.0 - Drag-and-drop (Kanban board)
- `cmdk` ^1.1.1 - Command palette (`Cmd+K`)
- `sonner` ^2.0.7 - Toast notifications

**Utilities:**
- `class-variance-authority` ^0.7.1 - Component variant styling
- `clsx` ^2.1.1 + `tailwind-merge` ^3.4.0 - Class name merging (`cn()` utility)

## Configuration

**Environment:**
- `.env.local` - Supabase credentials (gitignored)
- Required vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- No `.env.example` template exists

**Build:**
- `next.config.ts` - Image remote patterns (Unsplash)
- `tsconfig.json` - Strict mode, `@/*` path alias to `./src/*`
- `eslint.config.mjs` - ESLint flat config (v9+)

## Platform Requirements

**Development:**
- Any platform with Bun installed
- No Docker or external services needed for local dev

**Production:**
- Vercel-ready (Next.js App Router)
- Supabase cloud instance (Mina Database)

---

*Stack analysis: 2026-02-07*
*Update after major dependency changes*
