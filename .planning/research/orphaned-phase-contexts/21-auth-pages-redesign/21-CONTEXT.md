# Phase 21: Auth Pages Redesign - Context

**Gathered:** 2026-03-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Redesign login and signup pages with a split-panel layout, shadcn-compliant form structure (FieldGroup + Field), react-hook-form + zod validation, proper error/loading UX, and a shared auth layout. No new auth flows — existing `signInWithPassword` and `signUpWithTenant` services are unchanged.

</domain>

<decisions>
## Implementation Decisions

### Layout
- **D-01:** Split-panel layout — left: brand color panel (emerald/teal OKLCH token), right: form
- **D-02:** Left panel: text-based wordmark ("Khanect Omni"), tagline at Claude's discretion, no image asset
- **D-03:** Left panel background: solid brand color (emerald/teal from existing OKLCH tokens)
- **D-04:** Mobile: left panel hidden completely — form-only on small screens
- **D-05:** Shared `(auth)/layout.tsx` owns the split-panel shell — both login and signup use it

### Auth Layout
- **D-06:** Both login and signup pages share `(auth)/layout.tsx`
- **D-07:** Left brand panel lives in layout (identical on both pages — consistent)
- **D-08:** Minimal copyright footer in layout: "© 2026 Khanect"

### Password & UX
- **D-09:** Password show/hide toggle on both login and signup — Phosphor `Eye`/`EyeSlash` inside `InputGroup` + `InputGroupAddon`
- **D-10:** "Forgot password?" link in login form → `/forgot-password` (page TBD)
- **D-11:** `?message=` URL param shown as `Alert` (info variant) above login form
- **D-12:** Submit loading state: Phosphor spinner icon + `disabled` on button (no text change)

### Form Validation
- **D-13:** react-hook-form + zod for both pages
- **D-14:** Form layout uses `FieldGroup` + `Field` (shadcn base-nova requirement)
- **D-15:** Login schema: email format required, password min 6 chars
- **D-16:** Signup schema: fullName min 2 chars, email format, password min 6, tenantId required
- **D-17:** Error display timing: hybrid — show on blur after first submit attempt
- **D-18:** No password strength indicator — min length only
- **D-19:** Server errors shown via `Alert` (destructive variant), not raw divs
- **D-20:** Fix `SelectValue` render-props bug in signup (function child doesn't work)

### Claude's Discretion
- Tagline copy for brand panel
- Exact brand color token to use (emerald vs teal vs sky — pick the most prominent)
- Footer exact layout/styling
- Spinner icon implementation detail

</decisions>

<specifics>
## Specific Ideas

- Use Phosphor `Eye` and `EyeSlash` for password toggle (project icon library is phosphor)
- `InputGroup` + `InputGroupAddon` for password field with icon button
- `Alert` from shadcn for both error and info message states (needs to be installed)
- `FieldGroup` + `Field` replaces all raw `div` + `Label` form structures
- shadcn `form` component (react-hook-form wrapper) for validation integration

</specifics>

<canonical_refs>
## Canonical References

### Shadcn rules
- `docs/reference/README.md` — UI/design system reference
- `.claude/skills/shadcn/rules/forms.md` — FieldGroup, Field, InputGroup, validation states
- `.claude/skills/shadcn/rules/composition.md` — Alert, Button loading, Card composition
- `.claude/skills/shadcn/rules/icons.md` — data-icon, Phosphor usage

### Auth services (unchanged)
- `apps/web/src/features/auth/services/clientAuthService.ts` — signInWithPassword, signUpWithTenant
- `apps/web/src/features/auth/services/clientTenantService.ts` — fetchActiveTenants

### Existing pages (to replace)
- `apps/web/src/app/(auth)/login/page.tsx`
- `apps/web/src/app/(auth)/signup/page.tsx`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `@/components/ui/input-group` — already installed, use for password toggle
- `@/components/ui/select` — already installed, used in signup
- `@/components/ui/card` — already installed, may be used for form container on right panel
- `@/components/ui/skeleton` — already installed, use for tenant loading state
- `@/components/ui/sonner` — already installed, for toast if needed

### Not Installed (need to add)
- `alert` — for error + info message banners
- `form` — react-hook-form wrapper from shadcn

### Established Patterns
- Icon library: `phosphor` — import from `@phosphor-icons/react`
- Tailwind v4, base-nova style, Base UI primitives (`render` not `asChild`)
- Semantic OKLCH tokens: `emerald`, `sky`, `teal` variants in globals.css
- `cn()` from `@/lib/utils` for conditional classes

### Integration Points
- `(auth)/layout.tsx` — create new (doesn't exist yet)
- Both pages become leaner — layout owns the shell, pages own the form only

</code_context>

<deferred>
## Deferred Ideas

- `/forgot-password` page implementation — link added now, page is future work
- Password strength indicator — explicitly out of scope
- Social/SSO login buttons — future phase
- CAPTCHA/rate limiting UI — future phase

</deferred>

---

*Phase: 21-auth-pages-redesign*
*Context gathered: 2026-03-21*
