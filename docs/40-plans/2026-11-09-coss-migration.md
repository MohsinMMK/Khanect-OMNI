# coss Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make coss (coss ui, particles and kloq) the single source of truth for the Khanect Omni Health web app's components, theme, fonts, icons and patterns, in eight independently mergeable stages.

**Architecture:** The coss registry (`@coss/*`) installs into `packages/ui` (`@khanect/ui`) through the shadcn CLI. `packages/ui/src/styles/globals.css` becomes the only place theme tokens are defined, and `apps/web-vite` imports it instead of keeping its own copy. Each stage is its own PR to `master`, with CI green at the end of every stage. Production deploys once, after Stage 8.

**Tech Stack:** TanStack Start + Vite+ (`vp`), React 19.2.7, Tailwind CSS v4.3, `@base-ui/react` 1.9.0, shadcn CLI 4.x, coss ui, kloq, Cal Sans, Paper Mono, lucide-react.

**Spec:** [`docs/superpowers/specs/2026-11-09-coss-migration-design.md`](../superpowers/specs/2026-11-09-coss-migration-design.md). Research: [`docs/20-design/coss-research-2026-11-09.md`](../20-design/coss-research-2026-11-09.md).

## Global Constraints

- **Install sources:** only `https://coss.com/ui/r/{name}.json`, `https://coss.com/kloq/r/{name}.json` and `https://coss.com/qnot/r/{name}.json`. Never copy anything from `cosscom/coss` `packages/ui` or `apps/site` (AGPL).
- **Never run** `shadcn init @coss/style` or `shadcn add @coss/style`. Its font step breaks on Vite.
- **Base UI:** `@base-ui/react` is exactly `1.9.0` across the workspace.
- **Fonts:** Cal Sans for sans and headings, and Paper Mono for mono.
  - Cal Sans typography guide: Bold headings at 64/40/32/24 px; body at 20/16/14 px with 150% line height; no letter-spacing; `font-synthesis: none`; `font-optical-sizing: auto`.
- **Theme:** coss tokens copied verbatim from `https://coss.com/ui/r/style.json` (`cssVars.light`, `cssVars.dark`, `cssVars.theme`).
  - Radius is `0.625rem`.
  - Light and dark only, through the `.dark` class.
- **Breakpoint:** `md` is 800px, which is coss's `use-media-query` value.
- **Icons:** `lucide-react` (Stage 2 onward). No other icon library.
- **Rules that stay:** semantic tokens only (no hex in authenticated UI), `gap-*` over `space-*`, `render={...}` not `asChild`, tenant isolation untouched, SafeMessage errors.
- **kloq:** every instance is a viewer. Set `storage={false}`, `defaultEvents={[]}` and `designMode={false}`; turn off drag-create, move, resize, quick-add, the command palette, ICS export and Reset; set `displayTimeZone="Asia/Kolkata"` and `locale="en-IN"`.
- **Clinical status colors:** map one-for-one onto coss variants. Only what is red today becomes `destructive`/`error`. No new amber or green meanings.
- **Commits:** conventional style (`feat(ui):`, `refactor(web):`, and so on), ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Verify before claiming a stage done:**
  - `pnpm exec nx affected -t lint,typecheck,test,build --base=master`
  - `pnpm audit:official-ui:strict`
  - `node scripts/audit-versions.mjs --strict`
  - a browser check of login, dashboard, patients and schedule in light and dark

## Review Focus

1. **Dark mode.** The new translucent tokens (`--alpha(var(--color-white) / 6%)` borders and the `color-mix` backgrounds) must keep visible borders, inputs and focus rings on the dark canvas. Expected: cards, inputs and the sidebar are still distinguishable in dark mode. → Task 1.5 browser check, and Task 1.1 asserts that the dark tokens exist.
2. **Fonts missing from the production build.** If Cal Sans or Paper Mono are not emitted as assets, or the SSR HTML loads them late, every screen falls back to system-ui unnoticed. Expected: the built `dist` contains both woff2 files and the computed `font-family` on `body` starts with "Cal Sans". → Task 1.3.
3. **Viewports from 768 to 799px.** Moving `md` to 800px moves every `md:` layout switch and the sidebar's mobile/desktop switch together. Expected: no width where the sidebar is in desktop mode while the layout is in mobile mode. → Task 1.4 test.
4. **Base UI 1.6 → 1.9 behaviour changes** in Field validation, Select unmount and Form focus. Expected: existing forms still validate, show errors and keep focus where they do today. → Task 1.2 runs the full web suite plus the form-heavy specs.
5. **App CSS that depended on the old token values.** For example, the dashboard hairline `color-mix(... var(--muted-foreground) 5%, var(--background))` and the sheet overlay rules. Expected: they still render, because the token names are unchanged; only the values move. → Task 1.5 browser check of the dashboard.

---

## Roadmap

Each stage is one PR to `master`, merged when CI is green. Stages 2–8 each get a detailed task plan, appended to this file, right before they start. That plan is written against the code as it is after the previous stage merges.

| Stage | Deliverable | Visible change | Status |
|---|---|---|---|
| **1. Foundation** (detailed below) | coss tokens, Cal Sans + Paper Mono, Base UI 1.9.0, `components.json` registries, 800px breakpoint, one theme source | Whole app turns neutral coss with the new fonts | Done |
| **2. Icons** | All 169 Hugeicons files move to lucide-react; `app/components/icons/hugeicons.tsx` and `@hugeicons/*` are deleted; the audit stops banning lucide and starts banning `@hugeicons` | Icons only | Done |
| **3. Primitives** | Every `packages/ui` component is replaced by `shadcn add @coss/<name>`. Renames: menu, preview-card, group, otp-field, drawer, toast. The 23 unused components and those with no coss counterpart are removed. Toast moves to `toastManager` (36 files, about 67 calls), then `isolate` is added to the root wrapper in `__root.tsx` (deferred from Stage 1 because sonner renders in-tree), cmdk to coss Command, react-day-picker to `@daypicker/react`. Badge and Alert variants are mapped per the clinical-colour rule, and the audit is updated to the coss variants. | Component shapes and density | Done |
| **4. Shell and page kit** | `Sidebar variant="inset"` from `@coss/sidebar`. `page-kit.tsx` is rebuilt from coss Card, CardFrame, Frame and Table `variant="card"`. The Cal Sans typography guide is applied to page headings and body. The dashboard hairline CSS is replaced by coss Card. The global `p { color }` rule is dropped. | Layout chrome | Done |
| **5. Screens** | Each area (admin, provider, facilities, fulfillment, platform, voice) moves to coss particles wherever one fits. Tables follow the TanStack Table decision (upgrade to v9, or adapt the particles to v8). | Per screen | Done |
| **6. Scheduling on kloq** | `@kloq/kloq` sits in front of the existing schedule data as a read-only viewer. The custom Day/Week/Month timeline views and the dead `ShiftCalendar.tsx` are deleted. | Schedule screens | Done |
| **7. Auth and marketing** | Auth screens use the auth-card and OTP particles. The landing pages are rebuilt as neutral coss (brand hex palette removed), and the audit covers `landing/`. | Login and website | Done |
| **8. Rules and docs** | The `AGENTS.md` Design System section, `docs/20-design/*` and the final `audit-official-ui` rules all enforce coss. Then the production deploy. | None | Docs done; audit + deploy pending |

The audit rules change in the stage that needs them (Stages 2, 3 and 7), so CI stays green throughout. Stage 8 is the final consolidation.

---

## Stage 1: Foundation

Branch: `feat/coss-foundation`, cut from `master`. The spec, the research file and this plan go in as the branch's first commit.

### Task 1.1: The coss theme is the single token source

**Files:**
- Modify: `packages/ui/src/styles/globals.css`, replacing the whole token section (lines 1–120: imports, `@theme inline`, `:root` and `.dark`)
- Modify: `apps/web-vite/app/globals.css`, replacing lines 1–122 (imports through the `.dark` block); keep everything from line 124 onward
- Create: `packages/ui/src/styles/theme.test.ts`
- Create: `apps/web-vite/app/test/theme-single-source.test.ts`

**Interfaces:**
- **Produces:**
  - The token names every later stage uses. These are all existing shadcn names, plus `--destructive-foreground`, `--info`, `--info-foreground`, `--success`, `--success-foreground`, `--warning`, `--warning-foreground`, `--code`, `--code-foreground` and `--code-highlight`.
  - Each of those is exposed in `@theme inline` as `--color-<name>`.
  - `@khanect/ui/globals.css` is the one CSS entry the app imports.

- [ ] **Step 1: Write the failing tests**

`packages/ui/src/styles/theme.test.ts`, which reads `globals.css` as text with `fs` and splits it into the `:root { }` block and the `.dark { }` block:
- `test("light tokens are coss neutral")`:
  - `:root` contains `--primary: var(--color-neutral-800)`, `--background: var(--color-white)`, `--border: --alpha(var(--color-black) / 8%)`, `--info: var(--color-blue-500)`, `--success: var(--color-emerald-500)`, `--warning: var(--color-amber-500)`, `--destructive-foreground: var(--color-red-700)`, `--chart-1: var(--color-orange-600)`, `--sidebar: var(--color-neutral-50)`, `--code: var(--color-white)` and `--radius: 0.625rem`.
- `test("dark tokens are coss neutral")`:
  - `.dark` contains `--primary: var(--color-neutral-100)`, `--border: --alpha(var(--color-white) / 6%)`, `--background: color-mix(in srgb, var(--color-neutral-950) 95%, var(--color-white))` and `--chart-1: var(--color-blue-700)`.
- `test("theme exposes coss color utilities")`:
  - `@theme inline` contains `--color-info: var(--info)`, `--color-success: var(--success)`, `--color-warning: var(--warning)`, `--color-destructive-foreground: var(--destructive-foreground)` and `--color-code: var(--code)`.
- `test("no taupe preset remains")`:
  - The file does not contain `oklch(0.147 0.004 49.3)`, `Raleway`, `IBM Plex`, `JetBrains` or `--radius: 0.45rem`.

`apps/web-vite/app/test/theme-single-source.test.ts`, which reads `app/globals.css`:
- `test("app imports the ui theme instead of copying it")`: the file contains `@import "@khanect/ui/globals.css";` and contains none of `--background:`, `--primary:`, `@import "tailwindcss"` or `@theme inline`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm --dir packages/ui exec vp test run src/styles/theme.test.ts`
Expected: FAIL. `:root` still has the taupe `oklch` values.

Run: `cd apps/web-vite && pnpm exec vp test run app/test/theme-single-source.test.ts`
Expected: FAIL. There is no `@import "@khanect/ui/globals.css"`.

- [ ] **Step 3: Rewrite the token section of `packages/ui/src/styles/globals.css`**

- **Imports:** keep `@import "tailwindcss";`, `@import "tw-animate-css";` and `@import "shadcn/tailwind.css";`. Font imports come in Task 1.3.
- **Dark variant:** keep `@custom-variant dark (&:is(.dark *));`.
- **`:root`, `.dark` and radius:** copy the `:root` and `.dark` values verbatim from `https://coss.com/ui/r/style.json` (`cssVars.light` and `cssVars.dark`; `radius` sits in `light`).
- **`@theme inline`:** map every token to `--color-<name>`, exactly as the existing block does for shadcn names, adding the ten new names listed under Produces.
- **Radius scale:** use coss's subtractive scale from MIT `https://github.com/cosscom/ui/blob/main/packages/ui/src/styles/globals.css`: `--radius-sm: calc(var(--radius) - 4px)`, `--radius-md: calc(var(--radius) - 2px)`, `--radius-lg: var(--radius)`, `--radius-xl: calc(var(--radius) + 4px)`. Take `2xl` and larger exactly as that file defines them.
- **Font tokens:** keep the `--font-*` lines as they are; Task 1.3 replaces them.
- **Base layer:** keep it as is.

- [ ] **Step 4: Point the app at the shared theme**

In `apps/web-vite/app/globals.css`:
- Replace lines 1–122 with:
  ```css
  @import "@khanect/ui/globals.css";
  @source "../../../packages/ui/src";
  ```
- Keep the app-only `@layer base` rules from line 124 onward. Delete the `h1`–`h6` rule (`font-normal tracking-tight`), because it contradicts the Cal Sans guide (Bold, no letter-spacing).
- Keep the `p { color: var(--muted-foreground) }` rule until Stage 4.

- [ ] **Step 5: Run both tests and confirm they pass**

Run the two commands from Step 2. Expected: PASS.

- [ ] **Step 6: Run the full web suite and build**

Run: `pnpm --filter @khanect/web-vite run test:run && cd apps/web-vite && pnpm exec vp build`
Expected: all tests pass, and the build succeeds with no unresolved CSS import.

- [ ] **Step 7: Commit**

```bash
git add packages/ui/src/styles apps/web-vite/app/globals.css apps/web-vite/app/test/theme-single-source.test.ts
git commit -m "feat(ui): adopt coss neutral theme as the single token source"
```

### Task 1.2: Base UI 1.9.0 and coss/kloq registries

**Files:**
- Modify: `packages/ui/package.json` (`@base-ui/react` set to `1.9.0`)
- Modify: root `package.json` (add `pnpm.overrides` entry `"@base-ui/react": "1.9.0"`)
- Modify: `packages/ui/components.json` and `apps/web-vite/components.json`
- Create: `apps/web-vite/app/test/components-json.test.ts`

**Interfaces:**
- **Produces:** the `@coss/<name>` and `@kloq/<name>` namespaces that the `shadcn add` commands in Stages 3–7 use.

- [ ] **Step 1: Write the failing test**

`components-json.test.ts` loads both `components.json` files with `fs` and asserts:
- `test("both configs register coss and kloq")`: in each file, `registries["@coss"] === "https://coss.com/ui/r/{name}.json"`, `registries["@kloq"] === "https://coss.com/kloq/r/{name}.json"`, and `@magicui` is absent.
- `test("both configs agree for the monorepo CLI")`: `style`, `iconLibrary` and `tailwind.baseColor` are equal across the two files, `iconLibrary === "lucide"` and `tailwind.baseColor === "neutral"`.

- [ ] **Step 2: Run the test and confirm it fails**

Run: `cd apps/web-vite && pnpm exec vp test run app/test/components-json.test.ts`
Expected: FAIL. `@coss` is missing and `iconLibrary` is `"hugeicons"`.

- [ ] **Step 3: Edit both `components.json` files**

- Set `iconLibrary: "lucide"` and `tailwind.baseColor: "neutral"`.
- Set `registries` to exactly the two entries above.
- Leave `style`, `aliases`, `menuColor` and `menuAccent` unchanged. `@coss/*` items resolve by namespace, not by `style`.

- [ ] **Step 4: Pin Base UI and install**

- Set `@base-ui/react` to `1.9.0` in `packages/ui/package.json`.
- Add the `pnpm.overrides` entry in the root `package.json`.
- Run `pnpm install`.

- [ ] **Step 5: Confirm a single Base UI version**

Run: `pnpm why @base-ui/react --recursive`
Expected: only `1.9.0` appears.

- [ ] **Step 6: Run the test, the full web suite and the ui suite**

Run: `cd apps/web-vite && pnpm exec vp test run app/test/components-json.test.ts && cd ../.. && pnpm --filter @khanect/web-vite run test:run && pnpm --dir packages/ui run test`
Expected: PASS. Any form, select or field failure here is a Base UI 1.6 → 1.9 behaviour change (Review Focus 4). Fix the call site to the 1.9 API; do not loosen the test.

- [ ] **Step 7: Commit**

```bash
git add package.json pnpm-lock.yaml packages/ui/package.json packages/ui/components.json apps/web-vite/components.json apps/web-vite/app/test/components-json.test.ts
git commit -m "build(ui): pin Base UI 1.9.0 and register coss and kloq registries"
```

### Task 1.3: Cal Sans and Paper Mono

**Files:**
- Modify: `packages/ui/package.json`: add `cal-sans` `2.1.1` (exact); remove `@fontsource-variable/ibm-plex-sans` and `@fontsource-variable/raleway`
- Modify: `apps/web-vite/package.json`: remove all three `@fontsource-variable/*` packages
- Create: `packages/ui/src/fonts/paper-mono/PaperMono[wght].woff2` and `packages/ui/src/fonts/paper-mono/OFL.txt`, both downloaded from `https://github.com/paper-design/paper-mono` (`fonts/webfonts/PaperMono[wght].woff2` and `OFL.txt`)
- Create: `packages/ui/src/fonts/paper-mono.css`
- Modify: `packages/ui/src/styles/globals.css` (font imports, `--font-*` tokens, base layer)
- Delete: `apps/web-vite/app/fonts.ts`, and its `import "./fonts";` in `apps/web-vite/app/client.tsx`
- Modify: `packages/ui/src/styles/theme.test.ts` (add font tests)

**Interfaces:**
- **Produces:**
  - Font families `"Cal Sans"` and `"Paper Mono"`.
  - Utilities `font-sans`, `font-heading` and `font-mono`. `font-heading` stays as an alias of sans, so existing `font-heading` classes keep working.

- [ ] **Step 1: Write the failing tests** (in `theme.test.ts`)

- `test("fonts are Cal Sans and Paper Mono")`:
  - `@theme inline` contains `--font-sans: "Cal Sans", ui-sans-serif, system-ui, sans-serif`, `--font-heading: var(--font-sans)` and `--font-mono: "Paper Mono", ui-monospace, monospace`.
  - The file contains `@import "cal-sans";` and `@import "../fonts/paper-mono.css";`.
- `test("base layer follows the Cal Sans guide")`:
  - The base layer contains `font-synthesis: none` and `font-optical-sizing: auto`.
  - It contains a `code, kbd, samp, pre` rule using `var(--font-mono)`.
- `test("paper mono is self-hosted with its license")`:
  - `fs.existsSync` is true for both files under `src/fonts/paper-mono/`.
  - `paper-mono.css` declares `font-family: "Paper Mono"` with `font-weight: 100 800` and `font-display: swap`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm --dir packages/ui exec vp test run src/styles/theme.test.ts`
Expected: the three new tests FAIL.

- [ ] **Step 3: Add the fonts**

- Download the two Paper Mono files into `packages/ui/src/fonts/paper-mono/`.
- Write `paper-mono.css`: one `@font-face`, upright, with `src: url("./paper-mono/PaperMono[wght].woff2") format("woff2")`. Paper Mono ships no italic, so there is no italic face.
- In `globals.css`:
  - Add the two `@import` lines after `shadcn/tailwind.css`.
  - Set the three `--font-*` tokens to the values in Step 1.
  - Add `font-synthesis: none; font-optical-sizing: auto;` to `html`.
  - Add the `code, kbd, samp, pre { font-family: var(--font-mono); }` rule, which is coss `style.json`'s base css.
- Update the dependencies and delete `app/fonts.ts` and its import.
- Run `pnpm install`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `pnpm --dir packages/ui exec vp test run src/styles/theme.test.ts`
Expected: PASS.

- [ ] **Step 5: Confirm the fonts ship in the build** (Review Focus 2)

Run: `cd apps/web-vite && pnpm exec vp build && ls -R dist | grep -E "CalSansVF.*\.woff2|PaperMono.*\.woff2"`
Expected: both woff2 files are listed.

- [ ] **Step 6: Commit**

```bash
git add packages/ui apps/web-vite/package.json apps/web-vite/app/client.tsx pnpm-lock.yaml
git rm apps/web-vite/app/fonts.ts
git commit -m "feat(ui): switch fonts to Cal Sans and Paper Mono"
```

### Task 1.4: 800px breakpoint and Base UI root setup

**Files:**
- Modify: `packages/ui/src/styles/globals.css` (`@theme inline`: `--breakpoint-md: 800px`)
- Modify: `packages/ui/src/hooks/use-mobile.ts` (`MOBILE_BREAKPOINT = 800`; replaced by coss `use-media-query` in Stage 3)
- Create: `packages/ui/src/hooks/use-mobile.test.ts`
- Modify: `apps/web-vite/app/routes/__root.tsx`:
  - `<body className="relative">` in both `<html>` branches (lines 92 and 115)
  - add `isolate` to the root wrapper `div` on line 117
- Modify: `packages/ui/src/styles/theme.test.ts`

**Interfaces:**
- **Produces:** `useIsMobile(): boolean` returns true below 800px. This is the same signature as today, so the sidebar keeps working.

- [ ] **Step 1: Write the failing tests**

`use-mobile.test.ts`, run under jsdom:
- Set `window.innerWidth` and stub `window.matchMedia`.
- Render a tiny probe component with `createRoot` inside `act` from `react`. `packages/ui` has no Testing Library, and adding it just for this test isn't worth it.

The tests:
- `test("799px is mobile")`: expect `true`.
- `test("800px is desktop")`: expect `false`.

Add to `theme.test.ts`:
- `test("md breakpoint matches coss use-media-query")`: `@theme inline` contains `--breakpoint-md: 800px`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm --dir packages/ui exec vp test run src/hooks/use-mobile.test.ts src/styles/theme.test.ts`
Expected: FAIL. 799 is treated as desktop, and the breakpoint token is missing.

- [ ] **Step 3: Implement**

- Set the breakpoint token and `MOBILE_BREAKPOINT = 800`.
- Add `relative` to `<body>` and `isolate` to the wrapper. coss styling docs require both for Base UI popups on iOS Safari 26 and later.

- [ ] **Step 4: Run the tests and confirm they pass**

Same command as Step 2. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/ui/src apps/web-vite/app/routes/__root.tsx
git commit -m "feat(ui): align md breakpoint to coss 800px and add Base UI root setup"
```

### Task 1.5: Stage 1 verification and PR

**Files:** none new.

- [ ] **Step 1: Full verification**

Run: `pnpm exec nx affected -t lint,typecheck,test,build --base=master && pnpm audit:official-ui:strict && node scripts/audit-versions.mjs --strict`
Expected: everything passes. `audit-official-ui` does not flag token-only changes.

- [ ] **Step 2: Browser check** (Review Focus 1, 2, 3, 5)

- Start the `web-vite` preview and sign in.
- Visit `/dashboard`, `/patients` and `/schedule` in light and dark mode. Check that:
  - borders, inputs, focus rings and the sidebar edge are visible in dark mode;
  - `getComputedStyle(document.body).fontFamily` starts with `"Cal Sans"`;
  - `code`/`kbd` elements render in Paper Mono.
- Resize to 790px and 810px. Check that the sidebar switches between mobile and desktop exactly at 800px, together with the page layout.
- Screenshot each screen for the PR.

- [ ] **Step 3: Open the PR**

Push `feat/coss-foundation` and open a PR to `master` titled `feat(ui): coss foundation — theme, fonts, Base UI 1.9, registries`. In the body, link the spec and this plan, include the screenshots, and end with the attribution line. Bind the PR with the ccd_pr tools.

---

## Stage 2: Icons (Hugeicons → lucide-react)

Branch: `feat/coss-icons`, cut from `feat/coss-foundation`. The PR is stacked on #13 and is retargeted once #13 merges.

**Icon map:** [`scripts/codemods/hugeicons-to-lucide.map.json`](../../scripts/codemods/hugeicons-to-lucide.map.json), committed in Task 2.2. It was produced by a mapping workflow (one mapper per chunk reading real call sites, plus a skeptic per chunk), and every value was then checked against the `lucide-react@1.70.0` exports.
- `wrapper`: the 148 exports of `app/components/icons/hugeicons.tsx`, each mapped to a lucide `…Icon` name.
- `ui`: the 20 Hugeicons that `packages/ui` imports directly.
- `callSiteOverrides`: three per-file splits where one wrapper name carries two meanings:
  - `ClipboardText` becomes `CopyIcon` on copy buttons.
  - `ChatCircle` becomes `BellIcon` on the Alerts nav items.
  - `CaretUpDown` becomes `ArrowUpDownIcon` on table sort indicators.
- **14 deliberate meaning fixes**, where today's glyph was a stand-in: Bell→`BellIcon`, BookOpen→`BookOpenIcon`, Brain→`BrainIcon`, Briefcase→`BriefcaseIcon`, Fingerprint→`FingerprintIcon`, Heart→`HeartIcon`, Heartbeat→`HeartPulseIcon`, Hospital→`HospitalIcon`, Info→`InfoIcon`, PhoneDisconnect→`PhoneOffIcon`, Play→`PlayIcon`, ShieldCheck→`ShieldCheckIcon`, Pulse→`GaugeIcon` (BP), UsersThree→`IdCardLanyardIcon` (Staff). The final review added per-site icon fixes covered by `apps/web-vite/app/test/icon-meaning.test.ts`.

**Stage 2 global constraints (in addition to the plan's Global Constraints):**
- **Imports:** `import { XIcon } from "lucide-react"` directly, using the `…Icon` export names (the coss convention). No app-level icon wrapper.
- **Version:** `lucide-react` is exactly `1.70.0` in both `@khanect/ui` and `apps/web-vite`.
- **Removed props:** `weight` props are deleted. The wrapper already ignored them and lucide has no equivalent. `strokeWidth={2}` is lucide's default and may be dropped.
- **End state:** no `@hugeicons/*` dependency, import or file remains anywhere in `apps/web-vite` or `packages/ui`.

**Stage 2 review focus:**
1. **One name, two meanings.** The three known splits are handled. Any other call site where the mapped icon misleads in context, for example a warning shown as a bell, is a bug.
2. **Icons passed as values,** such as `icon: Bell` in nav configs, widget registries and the command palette. They must be renamed, not only the JSX tags. → Task 2.2's codemod tests.
3. **Visual size.** Lucide glyphs fill their 24px box differently from Hugeicons. The browser check compares the sidebar, dashboard and patients toolbar for icons that are visibly too large or too small.

### Task 2.1: The UI audit enforces Lucide

**Files:**
- Modify: `scripts/audit-official-ui.mjs`. Export `RULES` and `findViolations(text: string): { id: string }[]`, and keep the CLI behaviour. Remove the `lucide` rule. Add these rules:
  - `hugeicons-import`, matching `/from ["']@hugeicons\//`
  - `icon-wrapper-import`, matching `/from ["'][^"']*components\/icons\/hugeicons["']/`
- Create: `scripts/audit-official-ui.test.mjs` (`node:test`)
- Modify: `.github/workflows/ci.yaml` line 97, to also run `node --test scripts/audit-official-ui.test.mjs`

- [ ] **Step 1: Write the failing tests**
  - `test("lucide imports are allowed")`: `findViolations('import { XIcon } from "lucide-react"')` returns `[]`.
  - `test("hugeicons imports are banned")`: `from "@hugeicons/react"` and `from "@hugeicons/core-free-icons"` each yield `hugeicons-import`.
  - `test("the old icon wrapper is banned")`: `from "@/components/icons/hugeicons"` yields `icon-wrapper-import`.
  - `test("existing token rules still apply")`: `"bg-emerald-500"` still yields a violation.
- [ ] **Step 2:** Run `node --test scripts/audit-official-ui.test.mjs`. Expected: FAIL, because `findViolations` is not exported.
- [ ] **Step 3:** Implement as described under Files.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5:** Commit: `ci(ui): audit enforces lucide icons instead of banning them`.

### Task 2.2: Codemod `scripts/codemods/hugeicons-to-lucide.mjs`

**Files:**
- Create: `scripts/codemods/hugeicons-to-lucide.mjs`. CLI: `node scripts/codemods/hugeicons-to-lucide.mjs <dir>...`. It exports `transformSource(fileName: string, text: string, map): string` and throws on conflicts.
- Create: `scripts/codemods/hugeicons-to-lucide.test.mjs` (`node:test`)
- Commit: `scripts/codemods/hugeicons-to-lucide.map.json`, already generated.

**Interfaces:**
- **Produces:** `transformSource`. Task 2.3 runs the CLI over `apps/web-vite/app` and Task 2.4 over `packages/ui/src`.

**Approach:**
- Use the TypeScript compiler API, from the `typescript` the repo already has. For each import specifier taken from the wrapper module, call a `LanguageService`'s `findRenameLocations` on its local name, with `providePrefixAndSuffixTextForRename: true`. This renames every reference, including shorthand properties and values such as `icon: Bell`, without touching unrelated identifiers.
- Then rewrite the import into `lucide-react`, merging it into any existing `lucide-react` import in the file.
- Apply `callSiteOverrides` by file path.
- For `packages/ui`, rewrite `<HugeiconsIcon icon={Name} …rest />` to `<LucideName …rest />`, drop `strokeWidth={2}`, and remove the `@hugeicons/*` imports.
- In both modes, remove `weight` JSX attributes from renamed icons.
- Map the wrapper's type exports `Icon` and `HugeiconsCompatibilityIcon` to `LucideIcon`, and `IconProps` and `HugeiconsCompatibilityProps` to `LucideProps`.

- [ ] **Step 1: Write the failing tests.** Each test feeds an input string and checks the exact output string.
  - `test("renames JSX usage and rewrites the import")`: `import { Bell } from "@/components/icons/hugeicons"` together with `<Bell className="size-4" />` becomes `import { BellIcon } from "lucide-react"` with `<BellIcon className="size-4" />`.
  - `test("renames icons passed as values")`: `{ label: "Alerts", icon: Bell }` becomes `icon: BellIcon`.
  - `test("keeps object keys stable for shorthand properties")`: `({ Bell })` becomes `({ Bell: BellIcon })`.
  - `test("merges into an existing lucide-react import")`.
  - `test("drops weight props")`: `<Check weight="bold" />` becomes `<CheckIcon />`.
  - `test("maps wrapper type exports")`: `import type { Icon }` becomes `import type { LucideIcon } from "lucide-react"`.
  - `test("applies call-site overrides by file")`: in `.../components/ai/AIChatPanel.tsx`, `ClipboardText` becomes `CopyIcon`.
  - `test("rewrites HugeiconsIcon elements in ui components")`: `<HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4" />` becomes `<CheckIcon className="size-4" />`.
  - `test("throws on a local name collision")`: a file that already declares `BellIcon` throws `/collision.*BellIcon/`.
  - `test("throws on an unmapped icon")`: an unmapped name throws `/unmapped/`.
- [ ] **Step 2:** Run `node --test scripts/codemods/hugeicons-to-lucide.test.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `transformSource` and the CLI. The CLI must report counts per file and exit non-zero if any file throws.
- [ ] **Step 4:** Run the same command. Expected: PASS, 10/10.
- [ ] **Step 5:** Commit: `build(web): add hugeicons-to-lucide codemod and verified icon map`.

### Task 2.3: Move the web app to Lucide

**Files:**
- Modify: the ~160 files under `apps/web-vite/app` that import the wrapper (codemod output).
- Modify by hand: `components/shell/LogoutButton.test.tsx:12` and `components/staff/StaffCard.test.tsx:59`. Their `vi.mock("@/components/icons/hugeicons", …)` becomes `vi.mock("lucide-react", …)` with the new `…Icon` keys.
- Delete: `app/components/icons/hugeicons.tsx` and `app/test/hugeicons.test.ts`.
- Modify: `apps/web-vite/package.json`. Add `lucide-react` `1.70.0` (exact). Remove `@hugeicons/react` and `@hugeicons/core-free-icons`.
- Create: `apps/web-vite/app/test/icons-lucide-only.test.ts`

- [ ] **Step 1: Write the failing test.**
  - `test("no app file imports Hugeicons or the old wrapper")`: walk `app/**/*.{ts,tsx}` and assert that no file matches `/from ["']@hugeicons\//` or `/components\/icons\/hugeicons["']/`.
  - `test("web app depends on lucide-react 1.70.0 and not hugeicons")`: read `package.json`.
- [ ] **Step 2:** Run `cd apps/web-vite && pnpm exec vp test run app/test/icons-lucide-only.test.ts`. Expected: FAIL, about 160 files.
- [ ] **Step 3:** Run `node scripts/codemods/hugeicons-to-lucide.mjs apps/web-vite/app`, then make the hand edits, deletions and dependency changes, then `pnpm install`.
- [ ] **Step 4:** Run the test (expected PASS), then `cd apps/web-vite && pnpm exec tsc --noEmit`, `pnpm exec vp lint` and `pnpm --filter @khanect/web-vite run test:run`. Expected: all green.
- [ ] **Step 5:** Commit: `refactor(web): replace Hugeicons with lucide-react`.

### Task 2.4: Move `packages/ui` to Lucide

**Files:**
- Modify: the 22 `packages/ui/src/components/*.tsx` files that import `@hugeicons/*` (codemod in ui mode).
- Modify: `packages/ui/package.json`. Add `lucide-react` `1.70.0` (exact). Remove both `@hugeicons/*` packages.
- Create: `packages/ui/src/components/icons-lucide-only.test.ts`, the same scan as Task 2.3 over `packages/ui/src`.

- [ ] **Step 1:** Write the test.
- [ ] **Step 2:** Run `pnpm --dir packages/ui exec vp test run src/components/icons-lucide-only.test.ts`. Expected: FAIL, 22 files.
- [ ] **Step 3:** Run `node scripts/codemods/hugeicons-to-lucide.mjs packages/ui/src`, then update the dependencies and run `pnpm install`.
- [ ] **Step 4:** Run `pnpm --dir packages/ui run test`, `typecheck` and `lint`, and the full web suite. Expected: all green.
- [ ] **Step 5:** Commit: `refactor(ui): replace Hugeicons with lucide-react`.

### Task 2.5: Rules, verification and PR

**Files:**
- Modify: the `AGENTS.md` Design System section. Change the Icons bullet to: "lucide-react only (coss ui convention), imported directly as `…Icon` names — no Hugeicons, Phosphor or Radix icons." Change the Key Folders and Design System references to the icon wrapper accordingly.
- Modify: every `docs/20-design/*.md` mention of Hugeicons (`grep -rln -i hugeicons docs/20-design`).

- [ ] **Step 1:** Make the doc edits.
- [ ] **Step 2: Full verification.**
  - Run `pnpm exec nx affected -t lint,typecheck,test,build --base=master`, `pnpm audit:official-ui:strict`, `node --test scripts/audit-official-ui.test.mjs scripts/codemods/hugeicons-to-lucide.test.mjs`, and `grep -rn "@hugeicons" apps/web-vite packages/ui --include=*.ts --include=*.tsx --include=package.json`.
  - Expected: everything green and the grep empty.
- [ ] **Step 3: Browser check** of `/dashboard`, `/patients`, `/schedule`, the sidebar and the command palette, in light and dark mode, against Stage 2 review focus 1–3. Take screenshots for the PR.
- [ ] **Step 4:** Push `feat/coss-icons` and open a PR with base `feat/coss-foundation`, titled `refactor(ui): coss icons — Hugeicons → lucide-react`. List the 14 meaning fixes and the 3 call-site splits in the body.

---

## Stage 3: Primitives (every `@khanect/ui` component is the coss registry version)

Branch: `feat/coss-primitives`, cut from `feat/coss-icons`. The PR is stacked on #14 and retargeted once it merges.

**Inventory** (from a TypeScript scan of `apps/web-vite/app` and `packages/ui/src`, 2026-11-10):
- The coss registry ships 57 `registry:ui` components. coss keeps legacy aliases for most renamed parts (`DialogContent`, `SheetContent`, `SelectContent`, `TabsTrigger`, `DropdownMenu*`, `ButtonGroup`, `HoverCard*`, `CardContent`, …).
- Parts the app uses that coss does **not** ship: `FieldGroup`/`FieldContent`/`FieldLegend`/`FieldSeparator`/`FieldSet` (2 files), `InputGroupButton` (1), `Item*` (2), `NativeSelect` (9 files; the research note said 0, which was wrong), `CalendarDayButton` (1), `Card size` (9), the cmdk-based Command parts (3), Alert `destructive` (11) and TabsList `line` (1).
- sonner: 35 files, 63 calls (`toast.success` 37, `toast.error` 28, `toast.info` 2), all with a plain message argument. One `<Toaster>` in `AppShell.tsx`.

**Stage 3 global constraints (in addition to the plan's Global Constraints):**
- `packages/ui/src/components` holds exactly the coss `registry:ui` components except `chat`, `composer` and the `ui`/`fonts` bundles (55 files), plus `chart.tsx` (the documented Recharts exception). Each is installed with `pnpm --dir packages/ui exec shadcn add @coss/<name> --overwrite --yes` and never hand-edited. The hooks are coss's `use-media-query` and `use-copy-to-clipboard`; `use-mobile` is removed.
- Call sites use coss's **canonical** names (`DialogPopup`, `SheetPopup`→Drawer, `SelectPopup`, `TabsTab`/`TabsPanel`, `CardPanel`, `Menu*`, `Group`, `PreviewCard*`, `TooltipPopup`, `PopoverPopup`, `CollapsiblePanel`, `AccordionPanel`, `RadioGroupItem`→`Radio`). The legacy aliases stay in the registry files but the app does not use them.
- No `sonner`, `cmdk`, `react-day-picker`, `input-otp` dependency or import remains in `apps/web-vite` or `packages/ui`.
- Clinical colours: Alert `destructive` → `error`. Badge keeps `destructive`/`secondary`/`outline`/`default` as today; no call site gains `success`, `warning` or `info` (the audit's existing bans stay until Stage 8).
- The sidebar primitive is replaced here, like every other primitive. Stage 4 keeps the shell and page-kit composition work.

**Stage 3 review focus:**
1. **Select labels.** Base UI's `SelectValue` shows the raw value unless the root gets `items`. Every Select (and every former NativeSelect) must show its label, never a value like `__all_providers__`. → per-file call-site work, plus a test that each `<Select` in the app passes `items`.
2. **Sheet → Drawer.** Side panels keep opening from the right, keep scrolling long content, keep their close control and keep focus inside while open.
3. **Toasts.** Every former `toast.success/error/info` still shows, with the same text and type, and the provider renders once.
4. **Command palettes.** Keyboard filtering, groups, Enter-to-run and shortcuts still work in the global and patient palettes.
5. **Forms.** Field/Fieldset rebuilds keep labels bound to their controls and errors announced.

### Task 3.1: Guards (RED)

**Files:**
- Create `packages/ui/src/components/coss-registry.test.ts`: the components directory equals the allowed set above; `src/index.ts` exports each of them and nothing removed; no file imports `sonner`, `cmdk`, `react-day-picker` or `input-otp`; `package.json` has none of those dependencies and has `@daypicker/react`.
- Create `apps/web-vite/app/test/coss-primitives.test.ts`: no app file imports `sonner`, `cmdk`, `react-day-picker`, or a removed component path (`sheet`, `dropdown-menu`, `hover-card`, `button-group`, `input-otp`, `native-select`, `item`, `sonner`, `direction`, `use-mobile`); no app file imports a legacy alias name from `@khanect/ui`; every `<Select` element passes `items`.
- Modify `scripts/audit-official-ui.mjs` (+ its test): add `sonner-import`, `cmdk-import`, `react-day-picker-import` rules.

- [ ] Write the tests; run them. Expected: FAIL.

### Task 3.2: Install coss into `packages/ui`

- [ ] Run the `shadcn add @coss/<name> --overwrite --yes` for the 55 components and two hooks; delete every other component file and `use-mobile`; rewrite `src/index.ts`; swap dependencies (`@daypicker/react` in, `sonner`/`cmdk`/`react-day-picker`/`input-otp`/`embla-carousel-react`/`react-resizable-panels`/`next-themes` out where unused).
- [ ] Check `git diff packages/ui/src/styles/globals.css`: only additions the registry items declare (toast keyframes and the like) may land; tokens stay as Stage 1 set them.
- [ ] Replace `badge.test.tsx`, `button.test.tsx`, `card.test.tsx` with tests of the coss behaviour the app relies on (Badge variants, Button `loading`, Card slots).
- [ ] `pnpm --dir packages/ui run typecheck && pnpm --dir packages/ui run test`. Expected: green, and the Task 3.1 ui test passes.

### Task 3.3: Canonical names codemod

- [ ] Create `scripts/codemods/coss-canonical-names.mjs` (+ `node:test` tests), built like the Stage 2 codemod on the TypeScript rename service: for each import from `@khanect/ui` whose name is a legacy alias, rename it and every reference to the canonical name, merging imports. It throws on collisions.
- [ ] Run it over `apps/web-vite/app`.

### Task 3.4: Call-site migration (one workflow, files partitioned so no two agents touch a file)

Per file, every applicable item:
- `toast.<type>(msg)` → `toastManager.add({ type: "<type>", title: msg })` from `@khanect/ui`.
- Sheet → `Drawer position="right"` with `DrawerPopup`/`DrawerHeader`/`DrawerTitle`/`DrawerDescription`/`DrawerPanel`/`DrawerFooter`.
- Select roots get `items`; `NativeSelect` becomes coss `Select` with `items`.
- Card `size` removed; Alert `destructive` → `error`; TabsList `line` → `underline`; Field parts rebuilt with `Fieldset`/`FieldsetLegend` and plain `div`s; `InputGroupButton` → `Button` inside `InputGroupAddon`; `Item*` rebuilt from `Frame`/`Card`.
- Command palettes (`CommandPalette.tsx`, `PatientCommandPalette.tsx`) → the items-driven coss Command; Calendar call sites → coss `Calendar`.
- Shared wiring done first, inline: `<ToastProvider position="bottom-right">` replaces `<Toaster>` in `AppShell.tsx`, and `isolate` is added to the root wrapper in `__root.tsx`.
- Tests that mock `sonner` or query cmdk/sheet markup are updated to the coss behaviour.
- [ ] Gate: `cd apps/web-vite && pnpm exec tsc --noEmit`, `pnpm exec vp lint`, the Task 3.1 tests and the full web suite are green.

### Task 3.5: Review, verification and PR

- [ ] Whole-branch review workflow (lenses: Select labels, Drawer behaviour, toasts, command palettes, forms, call-site API misuse), one adversarial verifier per finding; fix confirmed findings with a failing test first.
- [ ] Full verification per the Global Constraints, plus a browser check (light and dark) of dashboard, patients (filters drawer, edit drawer), schedule (filter Selects), the command palette, a toast, and a dialog form.
- [ ] Update `AGENTS.md` (Badges and UI package bullets) and `docs/20-design` references to removed components.
- [ ] Push `feat/coss-primitives`; open a PR with base `feat/coss-icons`, titled `refactor(ui): coss primitives — registry components, toast, command, drawer`.

---

## Stage 4: Shell and page kit

Branch: `feat/coss-shell`, cut from `feat/coss-primitives`. The PR is stacked on #15.

**Reference:** coss's Cal.com example app (`cosscom/ui` `apps/examples/calcom`, MIT):
- `AppHeader`: `flex items-start justify-between gap-4`, with a bold `font-heading` title, a muted `text-sm` description and an actions row.
- The members page puts `Table variant="card"` inside a `CardFrame`.
- The inset content padding is `px-4 py-6 md:p-6 xl:px-10`.

The coss `sidebar` primitive already landed in Stage 3 (`variant="inset"` is in use).

**Inventory (2026-11-10):**
- `PageSurface` is used in 62 files, `PageHeader` in 61, `DataCard` in 11 (7 of them wrap a table), `StatCard`/`StatCardGrid` in 5, and `PageSection` in 5.
- 14 dashboard files use the bespoke `DashboardCardShell` / `dashboard-surface.ts`. Those are the Luma-era `rounded-4xl` and `bg-muted/30` surfaces, with the `color-mix` hairline in `globals.css`.
- 129 of 445 `<p>` elements get their muted colour only from the global `p { color: var(--muted-foreground) }` rule.
- 24 headings use `tracking-tight`.

**Stage 4 global constraints (in addition to the plan's Global Constraints):**
- **Page kit:** `page-kit.tsx` keeps its public API (`PageSurface`, `PageHeader`, `PageSection`, `StatCard`, `StatCardGrid`, `ContentCard`, `DataCard`) as thin compositions of coss parts, with layout classes only:
  - `PageHeader` follows `AppHeader`. Its `h1` is Cal Sans Bold at 24px (`font-heading text-2xl font-bold`, no letter-spacing), and the description is `text-sm text-muted-foreground`.
  - `DataCard` becomes `CardFrame` + `CardFrameHeader`/`CardFrameTitle`/`CardFrameDescription`/`CardFrameAction`. Its body is either a `Card` > `CardPanel`, or, with `layout="table"`, a `Table variant="card"` placed directly in the frame.
  - `StatCard`/`StatCardGrid` are a plain coss `Card` (no gradient wash, no shadow override).
  - The `appearance` prop goes away.
- **Dashboard:** `DashboardCardShell` and `KpiMetricCard` become `CardFrame` (header, inner `Card`, footer). `dashboard-surface.ts` and the dashboard hairline CSS are deleted.
- **Shell:** the content stack uses coss's inset padding (`px-4 py-6 md:p-6 xl:px-10`). The sidebar CSS overrides in `globals.css` (collapsed-rail tint, `display: block !important` fallback) are removed if the coss sidebar renders correctly without them.
- **Base styles:** `p { color }` is dropped. Every `<p>` that relied on it gets an explicit `text-muted-foreground`, applied by codemod so rendering is unchanged.
- **Typography:** no `tracking-tight`/`tracking-tighter` in authenticated UI (Cal Sans guide: no letter-spacing). The audit enforces this.

**Stage 4 review focus:**
1. **Page headings and descriptions look the same weight everywhere.** No page loses its title, description or actions on mobile.
2. **Dashboard widgets:** drag-and-drop, resize, edit mode, the info tooltip and the stretched link still work inside the `CardFrame` version.
3. **Tables in `DataCard`** still scroll horizontally on narrow screens, and their row actions still work.
4. **No text changes colour** when the `p` rule goes: muted text stays muted, and coloured text stays coloured.

### Task 4.1: Guards (RED)
- `page-kit.test.tsx`:
  - `PageHeader` renders an `h1` with `font-bold` and `font-heading` and no `tracking-*`.
  - `DataCard` renders `data-slot="card-frame"` with a `card-frame-header`.
  - `DataCard layout="table"` puts its child directly in the frame.
  - `StatCard` has no `bg-linear-to-t` or `shadow-xs`.
- `app/test/coss-shell.test.ts`:
  - `globals.css` has no `p {` colour rule, no `dashboard-card` selectors, and no sidebar `!important` overrides.
  - `dashboard-surface.ts` is gone.
  - No app file uses `rounded-4xl`.
- Audit: a `tracking-tight` rule (authenticated UI).

### Task 4.2: Muted-paragraph codemod
- `scripts/codemods/explicit-muted-paragraphs.mjs` (+ tests). For each JSX `<p>` without a text-colour utility, add `text-muted-foreground`:
  - to the string `className`;
  - into a `cn(...)` / template expression as the first argument;
  - or as a new `className` attribute.
  It runs over `apps/web-vite/app` including `landing/`, since the global rule applied there too. Then drop the `p` rule.

### Task 4.3: Page kit, shell and base CSS
- Rebuild `page-kit.tsx`, the `AppShell` padding and the `globals.css` cleanup, and remove `tracking-tight`.

### Task 4.4: Dashboard and table call sites (workflow, disjoint files)
- Move `DashboardCardShell`, `KpiMetricCard` and the widgets to `CardFrame`.
- The 7 table `DataCard`s become `layout="table"` with `Table variant="card"`.
- Remove the `rounded-4xl` remnants.

### Task 4.5: Review, verification and PR
- Run the review workflow and fix pass.
- Run full verification and a browser check (light and dark) of the dashboard (including edit mode), patients, staff, billing and schedule.
- Push `feat/coss-shell`. Open the PR with base `feat/coss-primitives`, titled `refactor(web): coss shell and page kit`.

---

## Stage 5: Screens by area

Branch: `feat/coss-screens`, cut from `feat/coss-shell`. The PR is stacked on #16.

**Decision: TanStack Table v9.** `@tanstack/react-table` 9 is stable on npm (`latest` 9.3.1), and the coss table particles (`p-table-4`, `p-table-8`) and the Cal.com members page are written against it. The 7 TanStack tables in `components/tables/` move to v9 and follow those particles, so the particles are used as written instead of being adapted to v8. The v9 behaviour changes the research flagged are kept explicit in tests:
- `getIsSomePageRowsSelected()` returns true at full selection;
- shift range selection is on by default.

**Scope.** Every authenticated screen area: patient, staff, billing/claims/insurance, statistics/analytics, compliance, referrals, AI, engagement, lab/alerts, fulfillment, facilities, platform, provider, plus shared shell bits (error components, notifications, tasks, settings).
- Out of scope: `components/schedule/**` and the schedule routes (Stage 6 replaces them with kloq), and the auth and landing pages (Stage 7).

**Inventory (2026-11-10)**, counted by `surfaces.mjs` over that scope (the scope counts below exclude Stage 6/7 files):
- About 880 hand-built-surface signals in total: bordered rounded boxes, `bg-*/N` washes, `border-*/N`, custom shadows, `color-mix`, arbitrary `text-[Npx]` and uppercase labels.
- Hard cases in scope:
  - raw `<button>` in 24 files;
  - raw `<input>` in 11 files;
  - raw `<table>` in 1 file;
  - `text-[Npx]` in 16 files;
  - `color-mix` in 2 files;
  - custom shadows in 5 files.
- The four operations worklists (facilities, platform, insurance/TPA, supply chain) are near-copies.

**Stage 5 global constraints (in addition to the plan's Global Constraints):**
- **Particles first.** Where a coss particle matches the need (`https://coss.com/ui/r/p-<family>-<n>.json`), the screen follows its composition. The particle source is the pattern; screens import parts only from `@khanect/ui` and do not install particles into `packages/ui`. Useful families:
  - `table` (4 and 8 with TanStack);
  - `frame` (settings sections);
  - `field` / `form`;
  - `date-picker`;
  - `empty`;
  - `alert`;
  - `switch` (3 and 4, settings toggles);
  - `radio-group` (4, option cards);
  - `toast`;
  - `avatar`;
  - `badge`.
- **No hand-built surfaces.** Cards, panels, list rows, pills, KPI tiles and settings rows use coss parts (`Card`, `CardFrame`, `Frame`/`FramePanel`, `Badge`, `Empty`, `Group`, `Toolbar`, `Table`) with layout classes only.
  - Clinical tints that mark abnormal or critical values keep their current colour (`destructive`).
  - Everything else drops its `bg-*/N` wash and custom border.
- **Hard bans** in scope, enforced by test:
  - raw `<button>`, `<input>` (except `type="file"`/`"hidden"`) and `<table>`;
  - `text-[Npx]` sizes;
  - `color-mix(` in TSX;
  - `shadow-sm|md|lg|xl|2xl`.
- **One worklist.** The four operations worklists become one shared `OperationsWorklist` composition, configured by columns and data hook.
- **Behaviour and data unchanged.** Tenant isolation, server functions, routes, test ids and accessible names stay as they are.

**Stage 5 review focus:**
1. **Tables on v9.** Sorting, pagination, row selection (including the v9 changes), column visibility and row actions behave as before.
2. **Clinical colours.** Abnormal vitals, critical alerts and overdue items keep their red, and nothing gains green or amber.
3. **Dense screens** (fulfillment queue, facilities board, patient record) stay readable at 1280px and usable at 375px.
4. **Interactive rows** that were raw `<button>`s keep keyboard access and focus styles as coss `Button`s.

### Task 5.1: Guards and the shared worklist
- `app/test/coss-screens.test.ts` (RED): enforces the hard bans over the scope.
- `OperationsWorklist`: one component plus tests. The four worklists become thin configurations of it.

### Task 5.2: TanStack Table v9
- Bump to `@tanstack/react-table@9.3.1`.
- Move the 7 tables to the v9 API and the `p-table-4`/`p-table-8` composition (CardFrame, `Table variant="card"`, coss sort headers, Pagination, Checkbox).
- Keep their tests green and add tests for sorting, pagination and selection.

### Task 5.3: Screen areas (one workflow, disjoint file groups)
Patient, staff, billing/claims, statistics/analytics, compliance/referrals/AI/engagement/lab/alerts, fulfillment, facilities, platform/provider/shell bits. Each group writes its tests first, and the gate is that the guard passes for its files.

### Task 5.4: Review, verification and PR
- Run the review workflow and fix pass.
- Run full verification, and a browser check (light and dark) of one screen per area.
- Open the PR with base `feat/coss-shell`, titled `refactor(web): coss screens`.

---
## Stage 6: Scheduling on kloq

Branch: `feat/coss-schedule`, cut from `feat/coss-screens`. The PR is stacked on #17.

**What kloq is (research, 2026-11-10).** `@kloq/kloq` copies about 195 MIT files into the repo: the views, a drag engine, ⌘K, design mode, a recurrence builder, its own copies of 29 coss parts in `ui/`, and `styles/kloq.css`. Its only dependencies are React, Base UI, lucide, cva, clsx and tailwind-merge. It is roughly 147 KB gzipped and cannot be tree-shaken. **It has no viewer mode.**
- The plan's kloq rule maps onto real props only in part: `storage={false}`, `designMode={false}`, `commandPalette={false}`, `displayTimeZone`, `locale`.
- Drag-create, paste, duplicate, quick-create and the context-menu actions have no off switch. With controlled `events` and no `onEventsChange` they cannot change data, but the UI still runs them.
- Clicking an event opens kloq's own editor panel, which includes ICS export.
- `onEventClick` does not fire from month, agenda or timeline views.
- `kloq.css` redefines every coss token inside `[data-kloq-root]` and the `--radius-*` scale globally.
- `watchSystemScheme()` toggles `dark` on `<html>` when the OS scheme changes.
- Event colours are Tailwind accent palettes: blue, violet, emerald, amber, rose.

**Decision: kloq behind one viewer wrapper, plus three recorded vendor patches.**
- kloq is installed from `apps/web-vite`, so it lands in `app/components/kloq/`, not `packages/ui`. It is vendored source that is never edited, except for these three patches:
  1. drop the `watchSystemScheme` effect;
  2. strip the token, theme and radius overrides from `kloq.css`, so the calendar inherits the coss tokens;
  3. point `lib/event-palette.ts` at semantic tokens:
     - `blue` → `primary`, for normal events;
     - `rose` → `destructive`, for red, which today means only cancelled;
     - the other keys → `muted`.
- A test (`app/test/kloq-vendor.test.ts`) fails if a kloq update undoes any patch.
- App code reaches kloq only through `components/schedule/ScheduleCalendar.tsx`, which owns the viewer rules:
  - controlled `events`, always an array, every item `readOnly: true`, with no `onEventsChange`, `onCommit`, `onUndo` or `onRedo`;
  - `storage={false}`, `defaultEvents={[]}`, `designMode={false}`, `commandPalette={false}`, `keymap={{ create: null, shortcuts: null }}`, `displayTimeZone="Asia/Kolkata"`, `locale="en-IN"`, and `scheme` from the app theme;
  - the `EventPanel` slot replaced by a hand-off that calls `onOpenEvent(id)`, so every view opens our `AppointmentDetailSheet`;
  - capture-phase guards that block pointer-down and double-click on grid surfaces, the context menu, and edit keys: ⌘/Ctrl+V/X/D/C/Z/Y, Backspace, Delete, ⌥+arrows, ⌥D. ⌘C is blocked so that patient data never reaches the clipboard;
  - client-only rendering behind a Skeleton, and lazy-loaded where it sits in the shell.
- The guards, audits, lint and icon tests exclude `components/kloq/**` as vendored. The Stage 5 hard bans now cover the schedule screens.

**Scope.**
- **Admin and provider schedule (`SchedulePageContent`):** kloq replaces `DayTimelineView`, `WeekTimelineView`, `MonthTimelineView` and `CurrentTimeIndicator`. `ScheduleHeader` keeps the view, date and filter controls, which drive kloq's controlled `view`/`date`.
- **Facilities and fulfillment schedules:** a kloq week view replaces the hand-built week grids.
- **OT schedule:** a kloq timeline with one lane per theatre. The page still uses its placeholder data, which has no server function yet. The raw date input and the dead Book/Staff buttons go.
- **Right sidebar:** a kloq day view replaces the mini time grid. The agenda list uses coss parts.
- **Removed:** `ShiftCalendar.tsx` (dead), and the `STATUS_META` card, ring and wash classes.
- **Cleaned up:** `ScheduleHeader`, `ScheduleStats` and `AppointmentDetailSheet` move onto coss parts under the Stage 5 hard bans.

**Stage 6 review focus:**
1. **Nothing edits.** No gesture or key in any view changes data, opens kloq's editor, or puts patient data on the clipboard.
2. **Theme.** In light and dark mode the calendar uses the coss tokens, the app's `rounded-*` scale is unchanged, and the OS scheme never flips the app theme.
3. **Every view opens our sheet.** Day, week, month and timeline all open `AppointmentDetailSheet`, and the status actions still work.
4. **Time zone.** Events land at the right IST time and the date nav is right around midnight IST.
5. **Red only for cancelled.**

### Task 6.1: Install, patches and guards (RED first)
- Write `kloq-vendor.test.ts` (patches present; kloq imported only from `ScheduleCalendar`) and extend `coss-screens.test.ts` to the schedule screens. Both start RED.
- Run `pnpm --dir apps/web-vite exec shadcn add @kloq/kloq`. Apply the three patches, and add the kloq stylesheet to the app's CSS.
- Exclude `components/kloq/**` from the audits, lint and icon guard.

### Task 6.2: `ScheduleCalendar` and the event mapping
- `toKloqEvents(events, resolvePatient)` maps each event to `start = scheduledAt`, `end = + durationMinutes`, `readOnly: true`, and `color: "rose"` for cancelled or `"blue"` otherwise.
- `ScheduleCalendar` follows the viewer recipe above. Its tests cover the guards, the hand-off to our sheet, the mapping and the controlled view/date.

### Task 6.3: Screens (agents with disjoint files)
- Admin/provider page, the facilities, fulfillment and OT routes, and the right sidebar.
- Delete the old views and `ShiftCalendar`, and update the source tests that name them.

### Task 6.4: Review, verification and PR
- Review the three areas and fix test-first.
- Full verification, plus a browser check of the schedule in light and dark at 1280px and 375px.
- Open the PR with base `feat/coss-screens`, titled `feat(web): schedule on kloq`.

---

## Stage 7: Auth and marketing

Branch: `claude/festive-nash-f26cd6`, cut from `master` after PR #18 (Stages 1–6) merged.

**Inventory (2026-12-02).**
- **Auth** (`routes/_auth.*`): login, signup, account-inactive, unauthorized and the ABDM consent page all render inside one `Card` in `_auth.lazy.tsx`, beside `AuthProductPanel`, a brand-teal (`#003c33`) panel. The pages hand-build their header, an "or" divider, the password toggle (an absolutely positioned `Button` over an `Input`) and tinted boxes (`rounded-lg border bg-muted`, `bg-primary/10` icon circles).
- **Dead links:** the login page's "Forgot password?" goes to `/forgot-password`, which has no route. Signup sends `/login?message=…`, but the login page never reads it.
- **No OTP screen** exists. The owner chose (2026-12-02) to give the OTP particle a real home: password reset by a 6-digit code at `/forgot-password`. This fixes the dead link instead of adding a new sign-in path.
- **Landing** (`components/landing/*`, the `index`, `website.*` and `request-demo` routes): 4 files, about 1,020 lines. They hard-code the brand palette (`#003c33` teal, `#ffad9b`/`#ff7759` coral, `#17171c`/`#071829` near-black, `#eeece7` sand, plus greys), use bespoke hero type (`text-[clamp(4rem,11vw,9.5rem)]`, `leading-[0.88]`, `tracking-[-0.055em]`), and hand-build their controls: a raw `<button>` highlight switcher, a raw `<input>`/`<textarea>` demo form, a CSS hover dropdown, a hand-built mobile overlay with a body-scroll lock, and `rounded-[22px]` surfaces.
- **App CSS:** `globals.css` keeps the `.landing-root` variables, `.website-console-card` and about 20 unused landing keyframes and `land-*` classes.
- **Guards:** `audit-official-ui.mjs`, `coss-screens.test.ts`, `button-heights.test.ts`, `coss-primitives.test.ts` and `coss-shell.test.ts` all skip `landing/`, and the first three skip the auth routes too.

**Stage 7 constraints (in addition to the plan's Global Constraints and the Stage 5 hard bans):**
- **Particles are the pattern.** As in Stage 5, a particle's source is the composition to follow. Screens import parts only from `@khanect/ui`; particles are not installed into `packages/ui`. Sources, fetched from `https://coss.com/ui/r/<name>.json`:
  - `p-card-2` (auth card with a header action) and `p-card-3` (auth card with a header and footer separated by borders);
  - `p-otp-field-3` (6 slots in two groups with a separator) and `p-otp-field-7` (invalid state and `FieldError`);
  - `p-input-9` (password field with a visibility toggle in an `InputGroup` and a Tooltip);
  - `p-menu-5` (menu of links) and `p-drawer-11` (mobile menu drawer from the left).
  - `next/link` in `p-card-2`, `p-menu-5` and `p-drawer-11` becomes TanStack Router `Link`.
  - `p-input-group-26` (password strength) is not adopted: it colours strength red, orange, amber and green, and a recovery form does not need a strength meter.
- **Neutral coss marketing.** Pages use `background`, `card`, `muted`, `foreground`, `muted-foreground`, `border` and `primary` only. No hex, no palette class, no `rounded-[Npx]`, no arbitrary `leading-[…]`/`tracking-[…]`, no `clamp()` type.
- **Cal Sans guide on the website,** set once in `components/landing/marketing-kit.tsx`:
  - `MarketingHeading` levels 1–3: bold, `text-[2.5rem] md:text-[4rem]` (40/64 px), `text-[2rem] md:text-[2.5rem]` (32/40 px) and `text-2xl` (24 px), with `leading-tight` and no letter-spacing.
  - `MarketingText` sizes `lead | body | small`: 20/16/14 px at 150% line height (`text-xl/normal`, `text-base/normal`, `text-sm/normal`).
  - `MarketingSection` gives every section the same width and padding, so no page repeats them.
- **One logo.** `KhanectLogo` (the "K" mark plus the "Khanect" wordmark) is used by the website nav, the website footer and the auth layout. Copy stays word for word, except where an old string described the removed brand surface.
- **Behaviour unchanged,** except for the password reset the owner chose. Supabase sign-in, sign-up, tenant lookup, redirects and the consent placeholder flow stay as they are. The request-demo form still does not submit; it gains real labels.
- **Errors follow SafeMessage.** The recovery flow never shows raw Supabase errors and never reveals whether an email has an account.

**Stage 7 review focus:**
1. **Account enumeration.** Asking for a code shows the same message whether or not the email exists.
2. **Recovery session.** After the password changes, the recovery session is signed out and the user signs in again.
3. **Keyboard and screen readers.** The OTP slots announce their position, pasting a full code fills every slot, the "Forgot password?" link is reachable by Tab (it was `tabIndex={-1}`), and the nav menu and drawer work by keyboard.
4. **Dark mode** on every website section (the old pages forced light, with `bg-white`).
5. **375px** for the nav drawer, the hero and the auth card.

**Infra follow-up (not in this stage).** In `infra/k8s/supabase/gotrue.yaml`, GoTrue has no SMTP settings and no recovery template. For the code to arrive by email, production needs SMTP plus `GOTRUE_MAILER_TEMPLATES_RECOVERY` pointing at a template that includes `{{ .Token }}`. The default template sends only a link.

### Task 7.1: Shared compositions (test-first)
- `components/brand/KhanectLogo.tsx`: the mark and wordmark, as a TanStack `Link` to `/`. Its test checks the accessible name and the target.
- `components/auth/AuthCard.tsx` (`p-card-2` + `p-card-3`): `Card` → `CardHeader` (`border-b`) with `CardTitle` (the page `h1`), `CardDescription` and an optional `CardAction`, then `CardPanel`, then an optional `CardFooter` (`border-t`). Its tests check the heading and that the action and footer are optional.
- `components/auth/PasswordInput.tsx` (`p-input-9`): `InputGroup` + `InputGroupInput` + a ghost `icon-xs` toggle `Button` inside a Tooltip. Its tests check the type toggle, the accessible name, and that input props pass through.
- `components/auth/VerificationCodeField.tsx` (`p-otp-field-3`/`-7`): `Field` + `FieldLabel` + `OTPField length={6}` in two groups of 3 with an `OTPFieldSeparator`, numeric input mode, per-slot `aria-label`s, `aria-invalid` and a `FieldError`. Its tests check the slot labels, typing to completion, `onValueComplete` and the invalid state.
- `lib/auth/password-recovery.ts`: `requestRecoveryCode`, `verifyRecoveryCode` and `setNewPassword` over the Supabase client. Each returns `{ ok: true } | { ok: false, message }` with fixed safe messages: the same result for unknown and known emails; one message for an invalid or expired code; a "choose a stronger password" message for `weak_password`; a generic fallback otherwise. Unit tests cover every branch and the sign-out after a successful change.

### Task 7.2: Auth screens
- `_auth.lazy.tsx`: `WebsiteNav` on top, then a two-column layout at `lg`. The left column is a neutral intro (the old panel's copy, set with the marketing kit) above the neutral `ProductConsoleMockup`; the right column holds the `Outlet`. The card moves into each page, as `AuthCard`. `AuthProductPanel` is deleted.
- Login: `AuthCard` with a "Sign up" `CardAction` (the `p-card-2` pattern) and a `PasswordInput`. "Forgot password?" becomes a TanStack `Link` to `/forgot-password`, reachable by keyboard. The hand-made "or" divider goes. The login route validates a `notice` search key (`check-email` | `password-updated`) and shows fixed copy in an `Alert`, so no URL text is ever rendered. Signup sends `notice: "check-email"`.
- Signup: `AuthCard`, coss `Field`/`FieldLabel` and `PasswordInput`. Validation and the tenant `Select` are unchanged.
- `/forgot-password` (new `_auth.forgot-password.tsx` + `.lazy.tsx`) runs three steps in one `AuthCard`:
  1. **Email:** `requestRecoveryCode`, then always move on to the code step with the neutral message.
  2. **Code:** `VerificationCodeField`, which verifies on complete or on submit. It offers "Resend code" with a 60-second cooldown (GoTrue's recovery rate limit) and "Use a different email".
  3. **New password:** `PasswordInput` twice, at least 6 characters (the same rule as login) and matching. Then `setNewPassword`, which signs out, and a redirect to `/login?notice=password-updated`.
- Account-inactive, unauthorized and consent: `AuthCard`. The reason box becomes an `Alert`. The consent ID and the approved/denied states use `Alert`/`Empty` (`EmptyMedia variant="icon"`) instead of tinted circles.
- Tests: `login-form.test.tsx` keeps its contracts and adds the notice map and the keyboard-reachable link. A new `forgot-password` test renders the flow with a mocked client: the email step, the code step, a wrong code, resend with its cooldown, the password mismatch and success.

### Task 7.3: Landing pages
- `marketing-kit.tsx` as above, with a test that the heading sizes are the guide's and that nothing sets letter-spacing.
- `WebsiteNav`: `KhanectLogo`, desktop groups as coss `Menu`s whose `MenuLinkItem`s render TanStack `Link`s (`p-menu-5`), "Sign in" as a ghost `Button` and "Request demo" as a primary `Button` (both `render={<Link/>}`), and the mobile menu as a left `Drawer` (`p-drawer-11`). The scroll listener and body-scroll lock go, because coss Drawer owns scroll locking. The header is `border-b bg-background/95 backdrop-blur`.
- `LandingPage`: the hero and sections on the marketing kit. The highlight switcher becomes vertical coss `Tabs` (`TabsList`/`TabsTab`/`TabsPanel`), the proof and role teasers coss `Card`s, the "workflow proof" band a `Card` grid on `bg-muted`, and the role links outline `Button` links. The copy is unchanged.
- `ProductMockups`: `ProductConsoleMockup` and `HospitalPhotoCard` become coss `Card` / `CardFrame` compositions, with `Badge variant="outline"` for "Live operations" and "ABDM ready" and lists of rows with `border-t`. No traffic-light dots.
- `WebsitePages`: `WebsiteFrame`, `PageHero` and the footer on the kit. Module and role cards are `Card`s, tags are `Badge variant="outline"`, the trust list is a `Card` with `CheckIcon` rows, and the request-demo form is `Form` + `Field` + `FieldLabel` + `Input` + `Textarea` + `Button` (still not submitting).
- `globals.css`: drop `.landing-root`, `.website-console-card`, the `land-*` classes and every keyframe that nothing references.
- Tests: `public-root-route.test.tsx` keeps its copy contracts (the word budgets stay) and loses the `landing-root` assertion. New render tests cover the nav (menus and drawer links, the sign-in and demo links), the highlight tabs (switching panels) and the demo form's labels.

### Task 7.4: Guards and audit
- `coss-screens.test.ts`, `button-heights.test.ts`, `coss-primitives.test.ts` and `coss-shell.test.ts` drop their `landing/` and `_auth.` exclusions. The Stage 5 hard bans now cover every screen except vendored kloq.
- New `app/test/coss-marketing.test.ts` over `components/landing/**`, `components/auth/**`, `components/brand/**`, the `_auth.*`, `index*`, `website.*` and `request-demo` routes: no `next/link`, no `rounded-[`, no `leading-[`/`tracking-[`, no `clamp(`, no hex, and `globals.css` has no `land-`/`landing-`/`website-console` rules.
- `scripts/audit-official-ui.mjs`: remove `landing` from `EXCLUDE_DIR_NAMES` and the per-file `landing/` skip; add a `next-link-import` rule and an `arbitrary-tracking` rule (`tracking-[`). The clean message no longer says "landing excluded".

### Task 7.5: Verification and docs
- `pnpm exec nx run-many -t lint,typecheck,test,build --projects=@khanect/web-vite,@khanect/ui`, `pnpm audit:official-ui:strict`, `node scripts/audit-versions.mjs --strict`.
- Browser check of `/login`, `/signup`, `/forgot-password` (email and code steps), `/`, `/website/platform` and `/request-demo` in light and dark at 1280px, plus the nav drawer at 375px.
- Roadmap: Stage 7 → Done. Update the `AGENTS.md` Design System bullet that still says landing is pending.

**Stage 7 outcome (2026-12-02).** Done on `claude/festive-nash-f26cd6`. Deviations found in the browser check:
- The platform page's module tags are a `CheckIcon` list, not `Badge`s: a no-wrap `Badge` overflowed at 375px.
- The landing highlight `Tabs` stack the list above the panel below `lg` (coss Tabs is `flex-row` when vertical, which overflowed at 375px).
- The recovery email field is `type="text" inputMode="email"`, so the valibot message shows instead of the browser's native one.
- Still open: the request-demo form does not submit (no endpoint), and the GoTrue SMTP and recovery-template change above.
