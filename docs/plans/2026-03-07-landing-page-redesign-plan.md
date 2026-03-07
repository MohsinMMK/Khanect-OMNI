# Landing Page Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the generic web homepage with the approved clinical, buyer-led landing page using the repo's shadcn Base UI system and existing tokenized visual language.

**Architecture:** Keep `apps/web/src/app/page.tsx` as the route entrypoint and move the landing-page composition into a dedicated `marketing` feature module so the public homepage stays organized and easy to extend. Build the page from existing shadcn/Base UI primitives and static product-preview sections, then verify with a focused render test plus web lint, typecheck, and manual breakpoint QA.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS v4, shadcn `base-nova`, Base UI, Vitest, Testing Library

---

### Task 1: Create the marketing feature entrypoint and smoke test

**Files:**
- Create: `apps/web/src/features/marketing/components/landing-page.tsx`
- Create: `apps/web/src/features/marketing/components/landing-page.test.tsx`
- Modify: `apps/web/src/app/page.tsx`

**Step 1: Write the failing render test**

Create `apps/web/src/features/marketing/components/landing-page.test.tsx` with a first-pass smoke test that renders `LandingPage` and asserts the approved conversion structure exists.

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LandingPage } from "./landing-page";

describe("LandingPage", () => {
  it("renders the buyer-led CTA hierarchy and core sections", () => {
    render(<LandingPage />);

    expect(
      screen.getByRole("button", { name: /contact sales/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /book a demo/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText(/one platform for visibility/i)).toBeInTheDocument();
    expect(screen.getByText(/multi-tenant control/i)).toBeInTheDocument();
  });
});
```

**Step 2: Run the test to verify it fails**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: FAIL because `LandingPage` does not exist yet.

**Step 3: Create the route-level composition**

Add a new server component at `apps/web/src/features/marketing/components/landing-page.tsx` that exports `LandingPage`, then update `apps/web/src/app/page.tsx` to return `<LandingPage />`.

```tsx
import { LandingPage } from "@/features/marketing/components/landing-page";

export default function Home() {
  return <LandingPage />;
}
```

**Step 4: Re-run the test**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: PASS once the minimal structure exists.

**Step 5: Commit**

```bash
git add apps/web/src/app/page.tsx apps/web/src/features/marketing/components/landing-page.tsx apps/web/src/features/marketing/components/landing-page.test.tsx
git commit -m "feat(web): scaffold landing page redesign"
```

### Task 2: Build the header and hero with the primary product mosaic

**Files:**
- Modify: `apps/web/src/features/marketing/components/landing-page.tsx`
- Create: `apps/web/src/features/marketing/components/landing-header.tsx`
- Create: `apps/web/src/features/marketing/components/landing-hero.tsx`
- Create: `apps/web/src/features/marketing/components/landing-product-mosaic.tsx`
- Reference: `apps/web/src/components/ui/button.tsx`
- Reference: `apps/web/src/components/ui/card.tsx`
- Reference: `apps/web/src/components/ui/badge.tsx`

**Step 1: Extend the test with hero expectations**

Add assertions for the top navigation, the buyer-led headline, and the hero trust cues.

```tsx
expect(screen.getByRole("navigation")).toBeInTheDocument();
expect(
  screen.getByRole("heading", {
    name: /operate a modern hospital with less friction/i,
    level: 1,
  }),
).toBeInTheDocument();
expect(screen.getByText(/role-based workflows/i)).toBeInTheDocument();
```

**Step 2: Run the test to verify it fails**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: FAIL because the new hero content has not been added yet.

**Step 3: Implement the hero stack**

Create `landing-header.tsx`, `landing-hero.tsx`, and `landing-product-mosaic.tsx`. Use `Button`, `Badge`, and full `Card` composition. Keep the left side narrative-first and build the right side as a layered interface mosaic that previews leadership, provider, fulfillment, and facilities surfaces.

**Step 4: Re-run the test**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: PASS with the new hero structure rendered.

**Step 5: Commit**

```bash
git add apps/web/src/features/marketing/components/landing-page.tsx apps/web/src/features/marketing/components/landing-header.tsx apps/web/src/features/marketing/components/landing-hero.tsx apps/web/src/features/marketing/components/landing-product-mosaic.tsx apps/web/src/features/marketing/components/landing-page.test.tsx
git commit -m "feat(web): add landing hero and product mosaic"
```

### Task 3: Add the operating thesis and leadership proof section

**Files:**
- Modify: `apps/web/src/features/marketing/components/landing-page.tsx`
- Create: `apps/web/src/features/marketing/components/landing-operating-thesis.tsx`
- Create: `apps/web/src/features/marketing/components/landing-leadership-slice.tsx`
- Reference: `apps/web/src/components/ui/card.tsx`
- Reference: `apps/web/src/components/ui/separator.tsx`

**Step 1: Extend the test with mid-page narrative assertions**

Add assertions for the operating-thesis section and the leadership slice section heading.

```tsx
expect(screen.getByText(/one platform for visibility, clinical flow/i)).toBeInTheDocument();
expect(
  screen.getByRole("heading", { name: /leadership visibility/i, level: 2 }),
).toBeInTheDocument();
```

**Step 2: Run the test to verify it fails**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: FAIL because the operating-thesis and leadership sections do not exist yet.

**Step 3: Implement the sections**

Create `landing-operating-thesis.tsx` for the three-outcome narrative block and `landing-leadership-slice.tsx` for the command-center product slice. Use semantic tokens, `Card` shells, and a scan-first metric layout that borrows the app's dashboard language without copying dashboard screens wholesale.

**Step 4: Re-run the test**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: PASS with the new sections present.

**Step 5: Commit**

```bash
git add apps/web/src/features/marketing/components/landing-page.tsx apps/web/src/features/marketing/components/landing-operating-thesis.tsx apps/web/src/features/marketing/components/landing-leadership-slice.tsx apps/web/src/features/marketing/components/landing-page.test.tsx
git commit -m "feat(web): add landing operating thesis and leadership slice"
```

### Task 4: Add the clinical, fulfillment, and facilities workflow sections

**Files:**
- Modify: `apps/web/src/features/marketing/components/landing-page.tsx`
- Create: `apps/web/src/features/marketing/components/landing-clinical-slice.tsx`
- Create: `apps/web/src/features/marketing/components/landing-operations-slice.tsx`
- Reference: `apps/web/src/components/ui/card.tsx`
- Reference: `apps/web/src/components/ui/badge.tsx`

**Step 1: Extend the test with workflow proof assertions**

Add assertions for the provider workflow heading and the fulfillment/facilities section heading.

```tsx
expect(
  screen.getByRole("heading", { name: /clinical workflow/i, level: 2 }),
).toBeInTheDocument();
expect(
  screen.getByRole("heading", { name: /fulfillment and facilities/i, level: 2 }),
).toBeInTheDocument();
```

**Step 2: Run the test to verify it fails**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: FAIL because the workflow slices have not been added yet.

**Step 3: Implement the workflow sections**

Create `landing-clinical-slice.tsx` and `landing-operations-slice.tsx`. The clinical section should emphasize provider speed, patient context, and reduced switching cost. The operations section should cover diagnostics, pharmacy, and facilities execution with queue states, task completion, and evidence-style UI details such as photo proof.

**Step 4: Re-run the test**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: PASS with all workflow sections rendered.

**Step 5: Commit**

```bash
git add apps/web/src/features/marketing/components/landing-page.tsx apps/web/src/features/marketing/components/landing-clinical-slice.tsx apps/web/src/features/marketing/components/landing-operations-slice.tsx apps/web/src/features/marketing/components/landing-page.test.tsx
git commit -m "feat(web): add landing workflow sections"
```

### Task 5: Add the platform trust, role strip, and final CTA sections

**Files:**
- Modify: `apps/web/src/features/marketing/components/landing-page.tsx`
- Create: `apps/web/src/features/marketing/components/landing-platform-trust.tsx`
- Create: `apps/web/src/features/marketing/components/landing-role-strip.tsx`
- Create: `apps/web/src/features/marketing/components/landing-final-cta.tsx`
- Modify: `apps/web/src/app/layout.tsx`

**Step 1: Extend the test with trust and closing assertions**

Add assertions for the trust section, the role strip labels, and the closing CTA block.

```tsx
expect(screen.getByText(/multi-tenant control/i)).toBeInTheDocument();
expect(screen.getByText(/auditability/i)).toBeInTheDocument();
expect(screen.getByText(/leadership/i)).toBeInTheDocument();
expect(screen.getAllByRole("button", { name: /contact sales/i }).length).toBeGreaterThan(1);
```

**Step 2: Run the test to verify it fails**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: FAIL because the trust and closing sections are still missing.

**Step 3: Implement the final sections**

Create `landing-platform-trust.tsx`, `landing-role-strip.tsx`, and `landing-final-cta.tsx`. Update `apps/web/src/app/layout.tsx` metadata so the homepage title and description better match the new buyer-led landing message.

**Step 4: Re-run the test**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: PASS with all approved sections and CTA hierarchy in place.

**Step 5: Commit**

```bash
git add apps/web/src/app/layout.tsx apps/web/src/features/marketing/components/landing-page.tsx apps/web/src/features/marketing/components/landing-platform-trust.tsx apps/web/src/features/marketing/components/landing-role-strip.tsx apps/web/src/features/marketing/components/landing-final-cta.tsx apps/web/src/features/marketing/components/landing-page.test.tsx
git commit -m "feat(web): add landing trust and close sections"
```

### Task 6: Polish responsiveness, motion, and final verification

**Files:**
- Modify: `apps/web/src/features/marketing/components/landing-page.tsx`
- Modify: `apps/web/src/features/marketing/components/landing-hero.tsx`
- Modify: `apps/web/src/features/marketing/components/landing-product-mosaic.tsx`
- Verify: `apps/web/src/app/page.tsx`
- Verify: `apps/web/src/app/layout.tsx`
- Verify: `apps/web/src/features/marketing/components/landing-page.test.tsx`

**Step 1: Refine responsive layout and reduced-motion behavior**

Tighten breakpoint behavior so the hero mosaic simplifies cleanly on tablet and collapses to one dominant panel per section on mobile. Keep hover and reveal treatment subtle, and ensure any motion respects `prefers-reduced-motion`.

**Step 2: Run the focused landing test**

Run: `pnpm --dir apps/web exec vitest run src/features/marketing/components/landing-page.test.tsx`

Expected: PASS

**Step 3: Run web validation**

Run:

```bash
pnpm nx run web:typecheck
pnpm nx run web:test
pnpm nx run web:lint
```

Expected: All pass with no landing-page regressions.

**Step 4: Run manual breakpoint QA**

Run: `pnpm nx run web:dev`

Expected:
- Desktop hero immediately communicates the buyer story
- Tablet layout remains readable without awkward overlap
- Mobile CTA targets remain touch-safe and UI panels stay legible
- The page looks like part of the product, not a disconnected marketing site

**Step 5: Commit**

```bash
git add apps/web/src/app/page.tsx apps/web/src/app/layout.tsx apps/web/src/features/marketing/components
git commit -m "feat(web): redesign landing page"
```
