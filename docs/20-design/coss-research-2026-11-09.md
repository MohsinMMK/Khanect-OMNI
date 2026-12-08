# coss (coss.com) research report: products, costs, free assets, and what it means for the Khanect Omni Health migration

**Research date:** 2026-11-09. Every fact below links to its source; the full list is at the end. Where a skeptic review found a scout's claim was wrong, this report uses the corrected value. Claims that could not be verified are marked **(unconfirmed)**.

---

## Summary for the product owner

- **coss.com is Cal.com, Inc.** It sells a paid, usage-billed communications API (email, SMS, scheduling, e-signatures and more). Alongside that it gives away MIT-licensed developer assets. The free assets are everything we would use for the web app:
  - **coss ui**: 57 components, 530 example patterns called "particles", one theme and default fonts.
  - **kloq**: a full calendar and scheduler.
  - **Origin UI**: the legacy predecessor of coss ui.
  - **qnot**: a query and filter builder.
  - The Cal Sans and Paper Mono fonts, agent skills and llms.txt files.
- **"KLOQ calendar component system" is kloq** (https://coss.com/kloq). It is a free, MIT-licensed React 19 / Tailwind v4 calendar from coss with day, week, month, agenda, year and resource-timeline views. It installs **only** through its shadcn registry; the advertised `npm install kloq` returns 404.
- **The UI side costs nothing.** Only the coss.com API platform is billed: Free $0, Pro $25/month, Scale $250/month, Enterprise from $2,000/month.
- **Do not put patient data into the paid coss API.** Data is processed mainly in the United States, there is no India region, PHI is barred without a written agreement, and the HIPAA BAA is Enterprise-only. That conflicts with the project's DPDP / BLR1 data-residency rule.
- **Decisions needed before we can make coss "nothing custom":**
  1. **Icons.** coss components and kloq use Lucide, which conflicts with our Hugeicons-only rule.
  2. **Fonts.** The coss default is Inter + Geist Mono, and coss.com's own brand uses Cal Sans + Paper Mono. We currently use IBM Plex Sans, Raleway and JetBrains Mono.
  3. **Status colours.** coss ships info/success/warning tokens, which conflicts with our "no clinical colour tokens" rule.
  4. **Gaps.** coss has nothing for charts, KPI/stat cards, stepper, timeline, tree or file upload, so those need an exception or a rebuild from coss primitives.

---

## 1. What coss is, and everything it offers

coss.com is "built by the team behind Cal.com". Every footer reads "© 2026 Cal.com, Inc.", and the About page says "Shipyard and kloq come from the same shop" (https://coss.com/about). The "More from coss.com" footer section lists exactly five non-API offerings: Shipyard, kloq, coss ui, Origin UI and qnot (https://coss.com). The legal entity is Cal.com, Inc., a Delaware corporation in San Francisco (https://coss.com/legal/terms).

The GitHub org `cosscom` has 8 public repos: ui, coss, shipyard, qnot, coss-go, coss-php, coss-laravel and homebrew-tap (https://api.github.com/orgs/cosscom/repos?per_page=100).

### 1a. Free design and developer assets

| Offering | URL | Free/paid | License | Notes |
|---|---|---|---|---|
| **coss ui** (component library and shadcn registry `@coss`) | https://coss.com/ui | Free | MIT (the whole cosscom/ui repo since PR #915, merged 2026-10-28) | "The official design system of Cal.com". 607 registry items. https://github.com/cosscom/ui has about 10.8k stars. |
| **coss ui Particles** (530 example patterns) | https://coss.com/ui/particles | Free | MIT | Installed as `@coss/p-<component>-<n>`. |
| **coss Chat UI** (`@coss/chat`, `@coss/chat-demo`, `@coss/composer`) | https://coss.com/ui/chat | Free | MIT | Presentation only; you supply transport and persistence. |
| **coss theme and fonts** (`@coss/style`, `@coss/colors-neutral`, `@coss/fonts`) | https://coss.com/ui/r/style.json | Free | MIT; fonts OFL | One neutral palette only. |
| **kloq** (the "KLOQ calendar") | https://coss.com/kloq | Free | MIT (packages/kloq/LICENSE, "Copyright (c) 2026 Sean Brydon") | Own registry `@kloq`. Not on npm. v0.1.0. |
| **kloq free tools** (5 browser tools) | https://coss.com/kloq/tools | Free | n/a | Spring easing, RRULE explainer, RRULE builder, quick-add parser, time-zone overlap. |
| **expo-kloq** (native SwiftUI / Jetpack Compose kloq) | https://github.com/cosscom/coss/tree/main/packages/expo-kloq | Free source, unpublished | MIT (package); the surrounding repo is AGPL-3.0 | Private package, not on npm, not in a registry. |
| **Origin UI (legacy)** | https://coss.com/origin | Free | MIT | Built on Radix, not Base UI. 646 items. "Limited support and maintenance". |
| **qnot** (query/filter builder plus a coss ui kit) | https://coss.com/qnot | Free | MIT packages (the qnot website is AGPL) | `@qnot/*` v0.1.0. Own registry with 19 items. |
| **Shipyard** | https://coss.com/shipyard | Free | MIT | Desktop app for running coding agents. Not a UI asset. |
| **Cal.com example app** (cosscom/ui `apps/examples/calcom`) | https://github.com/cosscom/ui/tree/main/apps/examples/calcom | Free source | MIT | Next.js 16 reference shell with mock data. Not installable and not deployed. |
| **Cal Sans** (font) | https://github.com/calcom/sans | Free | OFL-1.1 | Latest release v2.011 (2026-10-15). npm `cal-sans` 2.1.1. |
| **Paper Mono** (font) | https://github.com/paper-design/paper-mono | Free | OFL-1.1 (based on Geist Mono) | Not on npm (npm `paper-mono` is an unrelated package). |
| **coss ui Agent Skill** | https://coss.com/ui/docs/skills | Free | MIT | `npx skills add cosscom/ui` |
| **llms.txt** (ui, kloq, root) | https://coss.com/ui/llms.txt | Free | n/a | Every docs page also exists as `.md`. |

### 1b. Paid coss.com API platform

The platform code is AGPL-3.0 (https://github.com/cosscom/coss). The SDKs, CLI and MCP server are MIT.

| Product | URL | Usage price | Included in Free plan |
|---|---|---|---|
| Transactional email | https://coss.com/products/email | $0.40 / $0.30 / $0.22 per 1,000 recipients (bands at 1M and 10M) | 3,000 recipients a month |
| Marketing email | https://coss.com/products/marketing-email | billed as email | contacts capped at 1,000 per environment |
| Inbound email | https://coss.com/products/inbound-email | $0.40 to $0.22 per 1,000 | 3,000 a month and 1,000 MB |
| Email for platforms (sub-accounts) | https://coss.com/products/subaccounts | Scale and Enterprise only | sandbox sub-accounts only |
| SMTP relay | https://coss.com/products/smtp | billed as email | — |
| Inboxes for AI agents | https://coss.com/products/inboxes | $0.99 per 30 inbox-days (falling to $0.045) | 3 inboxes on every plan |
| SMS | https://coss.com/products/sms | US $0.0142 per segment; numbers $1.15 to $2.15 a month | sandbox only |
| Verify | https://coss.com/products/verify | $0.05 per verification, plus SMS | — |
| Sign | https://coss.com/products/sign | $0.50 per completed request | 5 a month |
| Forms | https://coss.com/products/forms | $1.00 per 1,000 submissions | 1,000 submissions and 1,000 MB |
| Scheduling (bookings API) | https://coss.com/products/scheduling | $0.10 per confirmed booking; extra hosts $0.99 per 30 host-days ("charged by the day from January 2027") | 100 bookings a month **and** 3 hosts |
| Hooks (webhooks as a service) | https://coss.com/products/hooks | $0.10 per 1,000 messages | 50,000 a month |
| Risk | https://coss.com/products/risk | $1.00 to $0.25 per 1,000 assessments; phone checks $0.01 each | 10,000 assessments; 100 phone checks |
| Rate limiting | https://coss.com/products/rate-limiting | part of every plan | — |
| SDKs (TS `coss` 0.12.0, Python, Go, Ruby, PHP, Java, .NET), `coss-cli` 0.7.0, `coss-mcp` 0.7.0, Claude Code plugin | https://coss.com/products/sdks, https://coss.com/docs/agents | Free (MIT) clients for a paid service | — |
| Free platform tools: SMS segment calculator, webhook signature verifier, DMARC checker | https://coss.com/products/tools | Free | — |

**Plans** (https://coss.com/pricing):

| Plan | Price | How it bills |
|---|---|---|
| Free | $0 | Allowances only. "Usage beyond it: Not available." |
| Pro | $25/month | The fee is usage credit; you pay the larger of the fee or your usage. |
| Scale | $250/month | Same credit model. |
| Enterprise | From $2,000/month, annual commitment | Includes HIPAA mode with a BAA, and SCIM. |

- Sandbox (`coss_test_`) keys are never billed. The one exception is real mail a sandbox environment receives, which is billed as received email (https://coss.com/docs/environments).
- No pricing exists for coss ui, kloq, qnot, Origin or Shipyard.
- **Two inconsistencies the scouts raised, now resolved:**
  - Scheduling on Free includes both 100 bookings and 3 hosts (https://coss.com/solutions/booking).
  - Pro "3 inboxes" is the included allowance and "1,000" is the cap. Inboxes 4 to 1,000 are billed against the credit.

### 1c. Related but not coss

**Cal.com Atoms** (`@calcom/atoms` 2.6.12) is in **maintenance mode**. Cal.com says the next generation "will be distributed as copy-and-paste components built on coss ui and API v2", but gives no date and no registry URL. Atoms require a Cal.com OAuth client (https://cal.com/docs/atoms/introduction.md). The coss ui roadmap also lists "atoms" as planned, with no date (https://coss.com/ui/docs/roadmap.md).

---

## 2. coss ui: stack, installation, theming

### 2a. Tech stack and versions

- **Base UI:** `@base-ui/react` pinned to exactly **1.9.0** in cosscom/ui `packages/ui/package.json` (bumped 2026-10-16, PR #893). npm latest is also 1.9.0. Most registry items leave it unpinned, but **`@coss/chat` pins `@base-ui/react@1.8.0`** (and `motion@14.0.0`) (https://github.com/cosscom/ui/blob/main/apps/ui/registry/registry-chat.ts).
- **Peer dependencies:** `react ^19.2.6`, `tailwindcss >=4.1.17 <5`, and `next ^16.3.8`. The `next` peer only matters for the internal `@coss/ui/fonts` package. None of the 59 `registry:ui` items import `next/*` (https://github.com/cosscom/ui/blob/main/packages/ui/package.json).
- **Other libraries:** class-variance-authority, clsx and tailwind-merge (`cn`); **lucide-react** (^0.555.0 in the repo); `@daypicker/react` 10 (Calendar); motion 14.0.0 (chat); tw-animate-css (devDependency of `@coss/style`).
- **API style:** close to shadcn, but uses `render` instead of `asChild`, `*Popup`/`*Panel` instead of `*Content` (legacy aliases often kept), and denser sizes (https://coss.com/ui/docs/radix-migration.md).

### 2b. Installation and registry setup

`@coss` is listed in shadcn's built-in registry directory: URL `https://coss.com/ui/r/{name}.json`, status healthy, 607 items (https://ui.shadcn.com/r/registries.json). The CLI therefore resolves `@coss/*` without a `registries` entry.

Commands from https://coss.com/ui/docs/get-started.md (`pnpm dlx` works the same way):

```bash
npx shadcn@latest init @coss/style            # new project: all components, theme, sidebar vars, fonts
npx shadcn@latest add @coss/ui                # existing project: all primitives
npx shadcn@latest add @coss/style             # full theme (colors, sidebar, fonts, base styles)
npx shadcn@latest add @coss/ui @coss/colors-neutral   # primitives + color tokens only
npx shadcn@latest add @coss/dialog --dry-run | --diff | --view
npx shadcn@latest search @coss -q "dialog"
```

- **`@coss/ui` does not contain every primitive.** It has 55 registryDependencies and leaves out `chat` and `segmented-control`. `segmented-control` still installs because `@coss/tabs` depends on it; `chat` must be added on its own (https://coss.com/ui/r/ui.json, https://coss.com/ui/r/tabs.json).
- **`@coss/style`** is a `registry:style` with `extends: "none"`. Its dependencies are `@base-ui/react`, `class-variance-authority` and `lucide-react`; its registryDependencies are `utils`, `@coss/ui` and `@coss/fonts` (https://coss.com/ui/r/style.json).

**components.json.** coss docs do not publish a components.json example. Optional explicit entries, with URLs taken from the registry directory and the kloq docs:

```json
{
  "registries": {
    "@coss": "https://coss.com/ui/r/{name}.json",
    "@kloq": "https://coss.com/kloq/r/{name}.json"
  }
}
```

The `@kloq` entry is **required**, because kloq is not in shadcn's directory. The `@coss` entry is optional for the CLI. Whether the shadcn MCP sees directory registries without an explicit entry is unconfirmed, so adding `@coss` too is the safe choice.

**Monorepo rules** (https://ui.shadcn.com/docs/monorepo.md): run `add` from the app path (`apps/web-vite`). Both `components.json` files must share `style`, `iconLibrary` and `baseColor`. Leave the Tailwind config empty for v4.

**Required Base UI setup** (https://coss.com/ui/docs/styling.md): put `isolate` on the app root wrapper and `relative` on `<body>` (for iOS Safari 26+).

### 2c. Theming and design language

**Colour tokens** (https://coss.com/ui/r/style.json):
- The palette is neutral Tailwind greys only.
  - Light: background white, foreground and primary neutral-800.
  - Dark: background is a 95% neutral-950 / white mix; primary is neutral-100.
- Borders, inputs and muted/secondary/accent fills are translucent: black at 4–10% in light mode, white at 4–8% in dark mode, built with `--alpha()`.
- **Extra tokens beyond shadcn:**
  - `--destructive-foreground`
  - `--info` (blue), `--success` (emerald), `--warning` (amber), each with a `-foreground`
  - `chart-1..5`: light orange-600, teal-600, cyan-900, amber-400, amber-500; dark blue-700, emerald-500, amber-500, purple-500, rose-500
  - `code`, `code-foreground`, `code-highlight`
  - the full `sidebar-*` set
- `@coss/colors-neutral` contains the same 25 light and 25 dark colour tokens, without chart, code, sidebar, radius or fonts.
- **Small drift:** the coss site's `globals.css` uses 96% for the dark background and popover, while the registry uses 95% and 98%. The registry is the published contract.

**Light/dark:** the `.dark` class with `@custom-variant dark (&:is(.dark *))`. No registry item depends on `next-themes`; only the coss site uses it.

**Radius:** `--radius: 0.625rem`. Our current preset is 0.45rem. coss's own site uses a subtractive scale (sm r−4px, md r−2px, lg r, xl r+4px), while the shadcn CLI generates a multiplier scale and **skips `--radius-*` tokens that already exist**. sm through xl come out the same; 2xl and above differ.

**Typography:**

| | Sans / heading | Mono | How it loads |
|---|---|---|---|
| Registry default (`@coss/fonts`) | Inter (`@fontsource-variable/inter`), with `--font-heading` aliased to sans | Geist Mono (the `geist` package) | CLI install |
| coss.com itself | **Cal Sans 2.010** (the "cossui" variable build, upright and italic) | **Paper Mono** | `next/font/local` (https://github.com/cosscom/ui/tree/main/packages/ui/src/fonts) |

- The Cal Sans typography guide (font-guide.md): headings at 64/40/32/24 px in Bold, body at 20/16/14 px with 150% line height, no letter-spacing, `font-synthesis: none`, `font-optical-sizing: auto`.
- For non-Next projects, Cal Sans can be loaded with `npm install cal-sans` and `@import "cal-sans";`.

**Icons:** registry components use **lucide-react** (180 of 607 items import it, using 112 distinct icons; only 127 declare it as a dependency). Two particles use `@remixicon/react`. No registry item uses Hugeicons, although coss.com's own site chrome does (https://github.com/cosscom/ui/blob/main/packages/ui/src/shared/icons.tsx).

**Density:**
- Button: xs 24, sm 28, default 32, lg 36, xl 40 px. These are desktop sizes; mobile is one step taller (`h-9 sm:h-8`), and coarse pointers get a 44px hit area.
- Input, Select and ToggleGroup: sm 28, default 32, lg 36 px.
- To keep shadcn heights, use `lg` (https://coss.com/ui/docs/radix-migration.md).

**Motion:**
- Skeleton shimmer (2s), caret-blink, and toast success-scale / error-shake keyframes, all with a reduced-motion guard.
- The tabs and segmented-control indicator slides over 200 ms.
- Chat uses `motion` and respects `useReducedMotion`.
- Origin's easings page lists 29 cubic-bezier classes as a motion reference (https://coss.com/origin/easings).

**Conventions** (coss skill styling rules):
- Semantic tokens only.
- `gap-*` preferred, though "intentional `space-y-*`" is allowed.
- Logical `ms-`/`me-`/`ps-`/`pe-`.
- `size-*`; no numeric icon size; `aria-hidden` on decorative icons.
- `data-slot` with `in-*` selectors instead of `group`.
- Ghost variant for cancel buttons in dialog footers.
- Never rewrite `--alpha()`.

---

## 3. Complete component list (57 registry:ui components)

All of these are free and MIT. Install any of them with `npx shadcn@latest add @coss/<name>`. The registry has 59 `registry:ui` items; two of them (`ui` and `fonts`) are bundles, which leaves 57 components. The docs count differently: llms.txt links 55 component pages, and get-started says the Agent Skill covers "53 primitives".

| Component | URL | Notes |
|---|---|---|
| Accordion | https://coss.com/ui/docs/components/accordion | `multiple` replaces `type`; defaultValue is an array; AccordionPanel. |
| Alert | https://coss.com/ui/docs/components/alert | Variants: default, info, success, warning, error. **No `destructive`.** |
| Alert Dialog | https://coss.com/ui/docs/components/alert-dialog | No Action/Cancel parts; use `AlertDialogClose render={<Button/>}`. |
| Autocomplete | https://coss.com/ui/docs/components/autocomplete | New compared with shadcn; supports async search. |
| Avatar | https://coss.com/ui/docs/components/avatar | AvatarGroup; size set with `--avatar-size`. |
| Badge | https://coss.com/ui/docs/components/badge | Variants: default, destructive, error, info, outline, secondary, success, warning. Sizes sm, default, lg. **No ghost or link.** |
| Breadcrumb | https://coss.com/ui/docs/components/breadcrumb | Uses Lucide chevrons. |
| Button | https://coss.com/ui/docs/components/button | Adds `destructive-outline`, sizes xs/xl/icon-sm/icon-lg/icon-xl/icon-xs, and a `loading` prop. |
| Calendar | https://coss.com/ui/docs/components/calendar | Built on `@daypicker/react` 10. Docs list a `buttonVariant` prop that the code does not implement. |
| Card | https://coss.com/ui/docs/components/card | CardPanel, CardFrame* family. **No size prop.** |
| Chat | https://coss.com/ui/docs/chat | 23 files; pins `@base-ui/react@1.8.0`; not part of the `@coss/ui` bundle. |
| Checkbox | https://coss.com/ui/docs/components/checkbox | Inline SVG icons. |
| Checkbox Group | https://coss.com/ui/docs/components/checkbox-group | Supports parent and nested checkboxes. |
| Collapsible | https://coss.com/ui/docs/components/collapsible | CollapsiblePanel. |
| Combobox | https://coss.com/ui/docs/components/combobox | Multi-select via chips; this replaces Origin's multiselect. |
| Command | https://coss.com/ui/docs/components/command | Built on Autocomplete and Dialog. **No cmdk.** Driven by an items array. |
| Composer | https://coss.com/ui/docs/components/composer | Chat/AI input with @mentions, /actions and :emoji. Not in llms.txt. |
| Context Menu | https://coss.com/ui/docs/components/context-menu | Added 2026-06-11. |
| Dialog | https://coss.com/ui/docs/components/dialog | DialogPopup, DialogPanel; bottom-sticks on mobile. |
| Drawer | https://coss.com/ui/docs/components/drawer | Built on Base UI Drawer (not vaul); snap points; DrawerMenu*. |
| Empty | https://coss.com/ui/docs/components/empty | Empty state. |
| Field | https://coss.com/ui/docs/components/field | **No** FieldGroup, FieldSeparator, FieldContent or FieldTitle. |
| Fieldset | https://coss.com/ui/docs/components/fieldset | Replaces FieldSet/FieldLegend. |
| Form | https://coss.com/ui/docs/components/form | Base UI Form with an `errors` map. No default layout since 2026-04-17. |
| Frame | https://coss.com/ui/docs/components/frame | coss-only page/table wrapper. |
| Group | https://coss.com/ui/docs/components/group | Replaces button-group (ButtonGroup* aliases kept). GroupSeparator is required between controls. |
| Input | https://coss.com/ui/docs/components/input | sm/default/lg; an undocumented `nativeInput` prop. |
| Input Group | https://coss.com/ui/docs/components/input-group | **No InputGroupButton**; put a Button inside the addon. |
| Kbd | https://coss.com/ui/docs/components/kbd | |
| Label | https://coss.com/ui/docs/components/label | |
| Menu | https://coss.com/ui/docs/components/menu | Replaces dropdown-menu (DropdownMenu* aliases kept). `onClick` replaces `onSelect`. |
| Meter | https://coss.com/ui/docs/components/meter | coss-only. |
| Number Field | https://coss.com/ui/docs/components/number-field | Includes scrub. |
| OTP Field | https://coss.com/ui/docs/components/otp-field | Replaces input-otp (removed 2026-04-14). |
| Pagination | https://coss.com/ui/docs/components/pagination | |
| Popover | https://coss.com/ui/docs/components/popover | PopoverPopup, PopoverTitle, PopoverDescription. |
| Preview Card | https://coss.com/ui/docs/components/preview-card | Replaces hover-card (HoverCard* aliases kept). |
| Progress | https://coss.com/ui/docs/components/progress | |
| Radio Group | https://coss.com/ui/docs/components/radio-group | `Radio` (RadioGroupItem is a legacy alias). |
| Scroll Area | https://coss.com/ui/docs/components/scroll-area | `fill`; `overscrollContain` is opt-in since 2026-07-31. |
| Segmented Control | https://coss.com/ui/docs/components/segmented-control | Render-prop component since 2026-10-20. Has a docs page. |
| Select | https://coss.com/ui/docs/components/select | Pass `items` on the root; SelectPopup; SelectButton. |
| Separator | https://coss.com/ui/docs/components/separator | |
| Sheet | https://coss.com/ui/docs/components/sheet | The coss skill calls it legacy: "replaced by Drawer". |
| Sidebar | https://coss.com/ui/r/sidebar.json | **No docs page (404).** Registry only. Variants sidebar/floating/inset. Mobile below 800px. |
| Skeleton | https://coss.com/ui/docs/components/skeleton | |
| Slider | https://coss.com/ui/docs/components/slider | The migration guide says always use arrays, but the skill shows scalar values (conflicting docs). |
| Spinner | https://coss.com/ui/docs/components/spinner | Lucide Loader2Icon. |
| Switch | https://coss.com/ui/docs/components/switch | Sized with `--thumb-size`. |
| Table | https://coss.com/ui/docs/components/table | `variant="card"`. |
| Tabs | https://coss.com/ui/docs/components/tabs | TabsTab/TabsPanel; underline variant; sizes. |
| Textarea | https://coss.com/ui/docs/components/textarea | Has sizes. |
| Toast | https://coss.com/ui/docs/components/toast | Base UI Toast (not sonner): `toastManager.add/close/promise`; anchored toasts. |
| Toggle | https://coss.com/ui/docs/components/toggle | |
| Toggle Group | https://coss.com/ui/docs/components/toggle-group | `multiple` replaces `type`. |
| Toolbar | https://coss.com/ui/docs/components/toolbar | coss-only. |
| Tooltip | https://coss.com/ui/docs/components/tooltip | TooltipPopup. |

**Also in the registry:**
- **Date Picker** is a docs-only pattern (Calendar + Popover + Button), not a registry item (https://coss.com/ui/docs/components/date-picker).
- **Hooks:** `use-media-query` (exports `useIsMobile`; its `md` breakpoint is 800px), `use-copy-to-clipboard`, `use-composer-editor`.
- **Libraries:** `utils`, `use-render`, `merge-props`, `csp-provider`, `direction-provider`, `composer-*`.
- **Fonts:** `font-sans`, `font-heading`, `font-mono`.

---

## 4. Particles, blocks and templates

- **Counts:** 530 particles in 55 component families, all `registry:block` (https://coss.com/ui/particles, https://coss.com/ui/r/registry.json). The only other block is `chat-demo`.
- **No page blocks or templates exist.** `/ui/blocks`, `/ui/templates`, `/blocks` and `/templates` all return 404. Composition stops at widget level.
- **Install:** `npx shadcn@latest add @coss/p-<component>-<n>` (pnpm, yarn and bun variants are shown on each particle card). Each particle's JSON is at `https://coss.com/ui/r/<name>.json`, and every card has an "Open in v0" link. Numbering has gaps: there is no p-button-25, p-group-21, p-input-group-25 or p-otp-field-5.
- **Filtering:** use `?tags=` with the 80 category tags (58 component categories plus 22 feature tags such as tanstack, zod, async, timezone, time, search, validation). Example: https://coss.com/ui/particles?tags=table,tanstack.

**Count per family:**
accordion 4, alert 7, alert-dialog 2, autocomplete 16, avatar 21, badge 20, breadcrumb 7, button 40, calendar 25, card 11, checkbox 5, checkbox-group 5, collapsible 1, combobox 20, command 2, composer 12, context-menu 8, date-picker 9, dialog 6, drawer 15, empty 1, field 18, fieldset 1, form 2, frame 4, group 22, input 19, input-group 28, kbd 1, menu 9, meter 4, navigation 3, number-field 11, otp-field 9, pagination 3, popover 4, preview-card 1, progress 3, radio-group 10, scroll-area 5, select 24, separator 1, sheet 3, skeleton 2, slider 23, spinner 1, switch 9, table 8, tabs 15, textarea 15, toast 13, toggle 8, toggle-group 9, toolbar 1, tooltip 4.

**Notable particles for the hospital app:**

| Need | Particles | Caveats |
|---|---|---|
| Data tables | p-table-1, 2, 5, 7 (static, Frame or CardFrame with `Table variant="card"`); **p-table-4 and p-table-8** (TanStack Table with sorting and pagination); p-table-3 and p-table-6 (row checkboxes) | The TanStack particles use the **TanStack Table v9 API**; the app is on `^8.21.3`. All 8 table particles hard-code palette status dots. |
| Forms | p-field-18 (complete form), p-field-2/4/5 (required, error, validity), p-form-2 (zod validation), p-number-field-10, p-fieldset-1 | The only schema example is Zod. Valibot is not mentioned anywhere. |
| Patient, drug or ICD search | p-autocomplete-12 (async), p-combobox-9/12/19/20 (multi-select) | |
| Scheduling | p-calendar-19 (time-slot appointment picker), p-calendar-25 (24-hour time input written into the Date), p-switch-7/8/9 (weekly availability editors), p-combobox-16/17 and p-select-13 (time zone pickers; they default to Europe/London) | Demo data is hard-coded. |
| Date fields | p-date-picker-3 (date of birth: labelled field, 1900 to today), p-date-picker-5 and p-calendar-17 (typed entry), p-calendar-21 (range presets for reports), p-date-picker-9 (two-month range) | |
| Auth | p-card-2, p-card-3 (auth cards), p-otp-field-*, p-input-9 (password toggle), p-input-group-26 (password strength) | p-card-2 imports `next/link`. |
| Settings | p-switch-3/4, p-checkbox-4, p-radio-group-4 (cards), p-frame-1..4, p-radio-group-7..9 (segmented) | |
| Feedback | p-toast-1..13 (promise, undo, deduplicated), p-alert-1..7, p-empty-1, p-skeleton-1/2 | |
| Dashboards | **None.** No stat, KPI or chart particles. | |

**Particle caveats:**
- 150 of 496 non-calendar particles import lucide-react, and **42 do so without declaring it** as a dependency.
- 16 particles import `next/link` without declaring it: p-badge-12, p-breadcrumb-1..7, p-button-17, p-card-2, p-command-2, p-context-menu-2, p-drawer-11, p-drawer-14, p-menu-5, p-pagination-2.
- 19 particles hard-code Tailwind palette colours and 2 use hex values.
- The `coss-particles` agent skill is stale. It reports 508 particles and is missing the whole composer family.

**Reference compositions outside the registry** (copy by hand only): the Cal.com example app has local particles DangerZone, FieldGrid, SettingsToggle, ImageCheckboxOption and ImageRadioOption, plus an `AppHeader` page-header pattern and a members page that puts TanStack Table v9 inside a CardFrame (https://github.com/cosscom/ui/tree/main/apps/examples/calcom). It is written for Next.js (34 files import `next/*`) and uses a simplified local sidebar fork.

---

## 5. Calendar and scheduling

### 5a. What exists

| Asset | Type | Purpose |
|---|---|---|
| `@coss/calendar` + 25 `p-calendar-*` + 9 `p-date-picker-*` | coss ui (Base UI, DayPicker 10) | Month date grids for form fields: DOB, appointment date, ranges, time and slot pickers |
| `p-switch-7/8/9`, timezone particles | coss ui particles | Doctor weekly availability and time zone settings |
| **kloq** (`@kloq/kloq`, `@kloq/calendar`, `@kloq/timeline`, `@kloq/utc-gutter`, `@kloq/zone-gutter`) | Own registry | Full event calendar and scheduler |
| expo-kloq | Unpublished source | Native mobile calendar |
| Origin event calendar (comp-542) | Legacy Radix | "Early alpha", "not recommended for production use" |
| coss.com Scheduling | Paid API | Bookings backend with embeds (`mountBooker`, `mountHostPortal`, `mountTeamPortal`) |

### 5b. "KLOQ calendar component system" = kloq

The evidence that the user meant kloq:
- https://coss.com/calendar returns a 308 redirect to `/kloq`.
- coss.com's root llms.txt lists "kloq: a React calendar component, with its own llms.txt" (https://coss.com/llms.txt).
- The package.json description reads "The calendar behind coss.com/kloq: hand-tuned drag interactions, coss ui components, a Figma-style design mode" (https://github.com/cosscom/coss/blob/main/packages/kloq/package.json).

The landing page sells it as "A calendar obsessed with micro-perfection" (v0.1.0).

**Features** (https://coss.com/kloq/llms.txt, https://coss.com/kloq/docs):
- **Views.** The site advertises six: day, n-day (2–14), week, month, agenda (30 days), year. The resource timeline (`view="timeline"`, with rooms, staff or machines as rows) is documented separately.
- **Interaction:** spring-physics drag to create, move and resize, with 15-minute snapping; about 50 key bindings; a ⌘K command palette; natural-language quick add (English only); ⌥D design mode.
- **Scheduling logic:** RRULE recurrence with this/following/all edit scopes; ICS import and export; `displayTimeZone` plus multi-zone gutters (Intl only); `constraints` (`minDate`, `maxDate`, `isSlotDisabled`, `canDrop`).
- **Data:** controlled or uncontrolled state; `onCommit` optimistic sync (a rejected change springs back); `onRangeChange` for lazy loading.
- **Customisation:** 10 slots; 19 themes (light and dark each).
- **17 doc examples**, including booking page, team calendar, room booking, shift roster, server sync, range fetching, custom per-tenant persistence and multi-timezone (https://coss.com/kloq/docs/examples).

**Install** (https://coss.com/kloq/docs/registry, https://coss.com/kloq/docs/installation):

```json
{ "registries": { "@kloq": "https://coss.com/kloq/r/{name}.json" } }
```
```bash
npx shadcn@latest add @kloq/kloq       # 195 MIT source files into components/kloq/
npx shadcn@latest add @kloq/calendar   # full-page block (also @kloq/timeline, utc-gutter, zone-gutter)
```
```tsx
import "@/components/kloq/styles/kloq.css";
```

- `npm install kloq` **does not work**: the npm registry returns 404 and the package is `"private": true`.
- npm dependencies: `@base-ui/react`, `class-variance-authority`, `clsx`, `lucide-react`, `tailwind-merge`.
- It vendors its own **modified** copies of 28 coss ui primitives, plus a portal container, under `components/kloq/ui/`. All 28 differ from the coss registry versions; for example, they use ScopedPortal and add Popover `padding` and `collisionAvoidance` props.
- About **67 distinct Lucide icons** are imported across 27 files.
- Peer dependency is `react ^19.3.0`; the app is on 19.2.7. A scan found no 19.3-only APIs, but kloq has never been run on 19.2 **(unconfirmed)**.
- Its tokens are hard-set on `[data-kloq-root]`, so host `:root` tokens do not flow into it. They match coss except ring, dark muted-foreground and the missing chart tokens.

### 5c. Fit for hospital appointment scheduling

**Strong fit for:**
- OPD booking (the booking-page pattern with constraints fed from doctor availability).
- Doctor and department calendars (the team-schedule pattern).
- OT, room and equipment booking (the timeline with `byResourceId`).
- Nurse and doctor rosters (the shift-roster pattern).
- Recurring clinics (RRULE).
- Server sync to the Go backend (`onCommit`), range fetching through TanStack Start server functions, and per-tenant persistence (`<Kloq key={tenant}>` plus a storage prefix).

**Limits:**
- No per-resource side-by-side columns in day or week views.
- Timeline lanes are flat (`parentId` grouping is ignored in v1).
- No virtualisation ("untested past a few hundred rows").
- No all-day lane in the timeline.
- UI copy is English only.
- The vendor's own compare page says "0.1.0, new, ~0 production installs" (https://coss.com/kloq/compare/fullcalendar).

**Patient-data-unsafe defaults that must be overridden:**
- It loads sample `SEED_EVENTS` and persists events to **localStorage** (`kloq:events:v2`).
- Theme, scheme, density and zoom also go to localStorage.
- `configureStorage` is global to the page.
- Design mode and the command palette are on by default.
- Copy writes ICS to the clipboard.
- Recommended settings: controlled `events`/`onEventsChange`, `storage={false}`, `defaultEvents={[]}`, `designMode={false}`, hide Reset, `displayTimeZone="Asia/Kolkata"`, `locale="en-IN"`, and set it on **every** instance.

**coss.com Scheduling (paid API)** is **not** suitable for patient data as offered:
- "Our Terms don't allow protected health information without a written agreement. A doctor, a patient and a time can be health data on their own" (https://coss.com/docs/scheduling/privacy).
- Processing is mainly in the US (https://coss.com/legal/dpa §6.1).
- The BAA is Enterprise-only.

Use kloq and the coss date particles on top of the existing Supabase and Go appointments service.

**expo-kloq** peers on Expo ~57.0.29, react 19.2.3 and react-native 0.86.3, which matches the mobile stack except the RN patch (we are on 0.86.2). It is unpublished, verified on iOS only, needs a dev build, and depends on the unpublished kloq workspace package.

---

## 6. Tooling

| Tool | Details | URL |
|---|---|---|
| coss ui registry index | 607 items (59 ui, 531 block, 2 style, 3 font, 9 lib, 3 hook) | https://coss.com/ui/r/registry.json |
| kloq registry index | 5 items; not in the shadcn directory | https://coss.com/kloq/r/registry.json |
| qnot registry index | 19 items; coss ui query builder: `pnpm dlx shadcn@latest add https://coss.com/qnot/r/query-builder.json` | https://coss.com/qnot/r/registry.json |
| Origin per-item JSON | `https://coss.com/origin/r/<name>.json` (index returns 404; install by full URL) | https://coss.com/origin |
| shadcn CLI | add/view/search/docs/info; `--dry-run`, `--diff`, `--view`; `migrate icons --from lucide --to hugeicons` (accepts paths and globs; has no dry-run) | https://ui.shadcn.com/docs/cli.md |
| MCP for UI | No coss ui MCP (https://coss.com/ui/docs/mcp returns 404). Use the shadcn MCP: `npx shadcn@latest mcp init --client claude` | https://ui.shadcn.com/docs/mcp.md |
| coss-mcp 0.7.0 / coss-cli 0.7.0 / Claude Code plugin / `npx skills add cosscom/coss` | **Paid API platform only**, not UI | https://coss.com/docs/agents.md |
| Agent skills | `npx skills add cosscom/ui` installs `coss` (55 primitive guides, migration and styling rules) and `coss-particles` (stale: says 508). Name collision with the `cosscom/coss` skill. | https://coss.com/ui/docs/skills |
| llms.txt | https://coss.com/ui/llms.txt (55 component links; composer and segmented-control missing; two broken links; `/ui/llms-full.txt` returns 404). kloq: https://coss.com/kloq/llms.txt and https://coss.com/kloq/llms-full.txt. Root: https://coss.com/llms.txt | |
| Figma | **None found.** `/ui/figma` and `/figma` return 404, and no docs page mentions Figma. | |
| coss ui changelog | Latest entry **2026-10-20** (Segmented Control became a component). Earlier: Avatar group 10-18; Tabs sizes 08-19; ScrollArea 07-31; DayPicker 10 07-26; Base UI 1.6.0 06-22; Context Menu 06-11; Form 04-17; otp-field 04-14; Table card 04-12; ToggleGroupItem 03-20. Most entries carry an agent migration prompt. The changelog lags the source (Base UI 1.9.0 is not mentioned). | https://coss.com/ui/docs/changelog |
| Repo activity | cosscom/ui last commit 2026-11-08; MIT relicense 2026-10-28; no GitHub releases or tags | https://github.com/cosscom/ui |
| Platform changelog | Latest 2026-11-05 ("own OAuth apps for Scheduling"); no coss ui or kloq entries | https://coss.com/changelog |
| Roadmap | "50+ primitives", more particles that will eventually replace Origin, "atoms" planned. Names no specific component and gives no dates. | https://coss.com/ui/docs/roadmap |
| Radix migration guide | The working URL is `/ui/docs/radix-migration`; the llms.txt link `radix-shadcn-migration.md` returns 404 | https://coss.com/ui/docs/radix-migration.md |

---

## 7. What this means for migrating our app (TanStack Start + React 19 + Tailwind v4 + Base UI shadcn)

### 7a. What maps directly

The app already uses Base UI with `render={...}`, so this is mostly a restyle and API alignment, not a rewrite.

| Current component | coss replacement |
|---|---|
| button, input, textarea, checkbox, switch, radio-group, slider, toggle, toggle-group, label | Same name (watch the new sizes and `multiple`) |
| field | `field` + `fieldset`; FieldGroup, FieldSeparator, FieldContent and FieldTitle need plain markup |
| input-group | Same name, minus InputGroupButton |
| select / combobox | Same name (`items` on the root; ComboboxContent becomes ComboboxPopup) |
| input-otp | `otp-field` (input-otp has zero app usages, so drop it) |
| dialog, alert-dialog, sheet, drawer, popover, tooltip, accordion, collapsible, scroll-area, separator, avatar, badge, kbd, alert, empty, skeleton, spinner, progress, breadcrumb, pagination, table, tabs, card, sidebar, context-menu | Same name |
| dropdown-menu | `menu` (aliases kept; 8 files use it) |
| hover-card | `preview-card` |
| button-group | `group` |
| sonner | `toast` (36 files import sonner; 67 `toast.xxx(` calls) |
| cmdk command | `command` (6 app files) |
| direction / use-mobile | `direction-provider` / `use-media-query` |
| New additions | autocomplete, number-field, checkbox-group, frame, toolbar, meter, segmented-control, form, chat, composer |

- **Shell:** `Sidebar variant="inset"` + `SidebarInset` is supported. The defaults differ: `rounded-xl` and `shadow-sm/5` in coss versus our `rounded-2xl` and `shadow-sm`.
- **Dependencies:** bump `@base-ui/react` from ^1.6.0 to **1.9.0**. None of the 1.7–1.9 changelog entries are marked breaking, but behaviour changed in Field validation, Select unmount and Form focus. Switch `react-day-picker` (already **^10.0.1**) to `@daypicker/react` at 2 import sites. vaul is not a web dependency.

### 7b. Gaps where coss has nothing

| Need | Today | Options |
|---|---|---|
| **Chart** (Recharts) | Used in 5 files + 8 direct `recharts` imports | Keep as a documented exception. It works with coss `--chart-1..5`; the palette changes from taupe to saturated multi-hue. |
| **KPI / stat cards, PageHeader, page-kit** | PageHeader 61 files, PageSurface 62, DataCard 11, StatCard 6 | Rebuild as compositions: AppHeader-style header, CardFrame + Table `variant="card"`, Card. **No coss stat pattern exists.** |
| item | 2 files | Rebuild from Frame, Card or Group (fit not checked). |
| aspect-ratio, carousel, resizable, menubar, navigation-menu, native-select, bento-grid; attachment, bubble, marker, message, message-scroller | No JSX use | Drop; adopt `@coss/chat` if chat is needed later. |
| Stepper, timeline, tree, checkbox-tree, file dropzone, image cropper, banner, navbar | Not in coss ui | Origin has them but they are Radix-based. Origin's `use-file-upload` hook imports only React, so it is reusable. Anything else is custom work. |
| Filter builder | — | qnot coss ui kit. No Supabase/PostgREST codec; use SQL in server functions plus a `tenant_id` predicate and `emptyQuery: "throw"`. |

### 7c. Icons

coss ui, particles, chat, kloq and qnot all depend on **lucide-react**. Our AGENTS.md rule is "Hugeicons only", enforced by `audit-official-ui`.

- **Option A: adopt Lucide.** This is true to "coss as single source of truth". Pin one version; the repo uses ^0.555.0, the coss monorepo and kloq use 1.54.0, and npm latest is 1.70.0.
- **Option B: keep Hugeicons.** The shadcn codemod converted the core primitives cleanly in a simulation, but left **75 of 217** Lucide-importing coss and kloq files still importing Lucide. About 66 icons have no mapping and about 26 are used in patterns the codemod cannot rewrite. That would need a hand-kept map, re-applied on every re-pull.

### 7d. Fonts

Pick one of two coss font sets:
- Registry default Inter + Geist Mono.
- coss.com brand Cal Sans (`cal-sans` npm or self-hosted cossui woff2) + Paper Mono (self-hosted, keep OFL.txt).

On TanStack Start the shadcn font items misbehave:
- They write `'Inter'`, but fontsource registers `'Inter Variable'`.
- `@import "geist"` will not resolve under Vite (the package exports only `next/font` JS); use `@fontsource-variable/geist-mono` instead.
- A dry run showed the font step merging `@apply font-sans font-mono` so the **root font becomes monospace**. In a real run this is inferred from shadcn source.

Avoid all of this by using `add @coss/ui @coss/colors-neutral` and wiring fonts by hand.

### 7e. Risks and required policy changes

1. **Policy conflicts.** coss's info/success/warning tokens and Badge variants violate "no clinical color tokens". The audit actually uses a **denylist**, not an allowlist: it blocks `success`/`warning` and emerald/amber classes but not `info`/`error`. coss also allows intentional `space-y`, while our audit bans it. Update `scripts/audit-official-ui.mjs`.
2. **CLI overwrite behaviour.** A real `add @coss/style` (or `colors-neutral`) **overwrites** the taupe `:root`/`.dark` values and the radius. The `--dry-run` CSS preview is wrong because it takes the Tailwind v3 path. It would overwrite 42 `packages/ui` components. `composer.tsx` lands in `packages/ui` but its `@/lib/composer-editor` import lands in `apps/web-vite`, which breaks.
3. **Version pins.** `@coss/chat` pins Base UI 1.8.0, which could downgrade the workspace; pin 1.9.0 at the workspace level. TanStack Table particles need v9: `getIsSomePageRowsSelected()` now returns true at full selection, and Shift range selection is on by default (5 files affected).
4. **Breakpoint mismatch.** `use-media-query` treats `md` as 800px while Tailwind's `md:` is 768px, so 768–799px is inconsistent. Set `--breakpoint-md: 800px` or align the constant.
5. **React Compiler.** The app's `babel:` option is probably ignored by `@vitejs/plugin-react` 6.0.2; the existing build shows no compiler output **(unconfirmed)**. Separately, kloq has 60 functions the compiler skips and has never run under the compiler upstream; consider `"use no memo"` or excluding it.
6. **Duplicate primitives.** kloq's 28 modified UI copies duplicate `@khanect/ui`, which goes against the DRY preference.
7. **Licensing.** Copy only from coss.com/ui/r, kloq/r, or the MIT-exempt packages in cosscom/coss. Copying `cosscom/coss` `packages/ui` or `apps/site` brings in AGPL §13 obligations.
8. **Data residency.** Do not send patient data to any paid coss API. India SMS has no published price.

---

## 8. Open questions and unconfirmed facts

- Will `kloq` and `expo-kloq` be published to npm? The docs say `npm install kloq`, but npm returns 404 and the package is private. The upstream repo `cosscom/calendar` is not public.
- Does kloq work on React 19.2.7 (the peer is ^19.3.0)? Does its compiled drag engine behave under React Compiler? Can its UI copies be pointed at `@khanect/ui`?
- Does kloq pick up app tokens once its `[data-kloq-root]` colour block is removed? Is a per-resource-column day view, or lane grouping, planned?
- Does the shadcn MCP see `@coss` without an explicit components.json entry?
- What exact error does `@import "geist"` produce under Vite, and what does a real (non-dry) `add` write to CSS on Tailwind v4?
- Which counts as "the coss font": Inter + Geist Mono or Cal Sans + Paper Mono? This is a product decision.
- Lucide or Hugeicons? Does coss officially support a Hugeicons variant? None is published.
- Are chart, stat/KPI, stepper, upload, timeline or tree particles planned? The roadmap is non-specific and undated.
- When will the coss ui-based "next generation Atoms" ship? No date, registry URL or package name has been announced.
- Does the coss Scheduling team portal (`createForManager`) need Scale in live environments **(unconfirmed)**? Is there a cap of 10 Scheduling allowed origins, https-only **(unverifiable)**?
- Does coss offer India data residency or a DPDP-compatible DPA? None is stated.
- Is the app's React Compiler actually active? This needs a fresh build.
- Contrast and colour-blind safety of the coss chart palette have not been checked.
- Does `npx coss-cli init --agents` exist? The docs show `--no-agents`.
- Paper Mono and Cal Sans: cosscom/ui ships the woff2 files without OFL.txt (cosscom/coss includes it); the file sizes differ between repos, and the reason is not stated.

---

## Sources

- https://coss.com
- https://coss.com/about
- https://coss.com/llms.txt
- https://coss.com/llms-full.txt
- https://coss.com/sitemap.xml
- https://coss.com/calendar
- https://coss.com/pricing (https://coss.com/pricing.md)
- https://coss.com/docs/billing
- https://coss.com/docs/spend
- https://coss.com/docs/environments
- https://coss.com/docs/hipaa
- https://coss.com/docs/agents
- https://coss.com/docs/mcp.md
- https://coss.com/docs/cli.md
- https://coss.com/products/platform
- https://coss.com/products/security
- https://coss.com/products/email
- https://coss.com/products/marketing-email
- https://coss.com/products/inbound-email
- https://coss.com/products/subaccounts
- https://coss.com/products/smtp
- https://coss.com/products/inboxes
- https://coss.com/products/sms
- https://coss.com/docs/sms/countries-and-pricing
- https://coss.com/products/verify
- https://coss.com/products/sign
- https://coss.com/products/forms
- https://coss.com/products/scheduling
- https://coss.com/docs/scheduling/embedding
- https://coss.com/docs/scheduling/privacy
- https://coss.com/docs/scheduling/routing
- https://coss.com/solutions/booking
- https://coss.com/products/hooks
- https://coss.com/products/risk
- https://coss.com/products/rate-limiting
- https://coss.com/products/sdks
- https://coss.com/products/tools
- https://coss.com/compare
- https://coss.com/changelog
- https://coss.com/legal/dpa
- https://coss.com/legal/terms
- https://coss.com/legal/privacy
- https://coss.com/ui
- https://coss.com/ui/docs
- https://coss.com/ui/docs/get-started.md
- https://coss.com/ui/docs/styling.md
- https://coss.com/ui/docs/radix-migration.md
- https://coss.com/ui/docs/skills.md
- https://coss.com/ui/docs/changelog.md
- https://coss.com/ui/docs/roadmap.md
- https://coss.com/ui/docs/chat.md
- https://coss.com/ui/docs/components/composer.md
- https://coss.com/ui/docs/components/calendar.md
- https://coss.com/ui/docs/components/date-picker.md
- https://coss.com/ui/docs/components/segmented-control.md
- https://coss.com/ui/docs/components/table.md
- https://coss.com/ui/docs/components/toast.md
- https://coss.com/ui/docs/hooks/use-media-query
- https://coss.com/ui/llms.txt
- https://coss.com/ui/particles
- https://coss.com/ui/chat
- https://coss.com/ui/r/registry.json
- https://coss.com/ui/r/style.json
- https://coss.com/ui/r/colors-neutral.json
- https://coss.com/ui/r/ui.json
- https://coss.com/ui/r/fonts.json
- https://coss.com/ui/r/font-sans.json
- https://coss.com/ui/r/font-mono.json
- https://coss.com/ui/r/calendar.json
- https://coss.com/ui/r/sidebar.json
- https://coss.com/ui/r/chat.json
- https://coss.com/ui/r/chat-demo.json
- https://coss.com/ui/r/composer.json
- https://coss.com/ui/r/badge.json
- https://coss.com/ui/r/button.json
- https://coss.com/ui/r/tabs.json
- https://coss.com/ui/r/use-media-query.json
- https://coss.com/ui/r/p-calendar-19.json
- https://coss.com/ui/r/p-table-4.json
- https://coss.com/ui/r/p-form-2.json
- https://coss.com/kloq
- https://coss.com/kloq/demo
- https://coss.com/kloq/docs
- https://coss.com/kloq/docs/installation
- https://coss.com/kloq/docs/registry
- https://coss.com/kloq/docs/views
- https://coss.com/kloq/docs/timeline
- https://coss.com/kloq/docs/resources
- https://coss.com/kloq/docs/constraints
- https://coss.com/kloq/docs/persistence
- https://coss.com/kloq/docs/theming
- https://coss.com/kloq/docs/examples
- https://coss.com/kloq/docs/examples/booking-page
- https://coss.com/kloq/docs/examples/custom-persistence
- https://coss.com/kloq/tools
- https://coss.com/kloq/compare/fullcalendar
- https://coss.com/kloq/llms.txt
- https://coss.com/kloq/llms-full.txt
- https://coss.com/kloq/r/registry.json
- https://coss.com/kloq/r/kloq.json
- https://coss.com/origin
- https://coss.com/origin/easings
- https://coss.com/origin/event-calendar
- https://coss.com/origin/r/button.json
- https://coss.com/origin/r/comp-542.json
- https://coss.com/qnot
- https://coss.com/qnot/coss-ui-query-builder
- https://coss.com/qnot/docs/guides/shadcn.md
- https://coss.com/qnot/docs/guides/server.md
- https://coss.com/qnot/r/registry.json
- https://coss.com/qnot/r/query-builder.json
- https://coss.com/shipyard
- https://ui.shadcn.com/r/registries.json
- https://ui.shadcn.com/docs/directory.md
- https://ui.shadcn.com/docs/cli.md
- https://ui.shadcn.com/docs/mcp.md
- https://ui.shadcn.com/docs/monorepo.md
- https://github.com/shadcn-ui/ui/blob/main/packages/registry/src/updaters/update-fonts.ts
- https://github.com/shadcn-ui/ui/blob/main/packages/registry/src/updaters/update-css-vars.ts
- https://github.com/shadcn-ui/ui/blob/main/packages/registry/src/add-components.ts
- https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/src/migrations/migrate-icons.ts
- https://api.github.com/orgs/cosscom/repos?per_page=100
- https://github.com/cosscom/ui
- https://github.com/cosscom/ui/pull/915
- https://github.com/cosscom/ui/blob/main/LICENSE
- https://github.com/cosscom/ui/blob/main/packages/ui/package.json
- https://github.com/cosscom/ui/blob/main/packages/ui/src/styles/globals.css
- https://github.com/cosscom/ui/tree/main/packages/ui/src/fonts
- https://github.com/cosscom/ui/blob/main/packages/ui/src/shared/icons.tsx
- https://github.com/cosscom/ui/blob/main/apps/ui/registry/registry-chat.ts
- https://github.com/cosscom/ui/blob/main/apps/ui/registry/registry-categories.ts
- https://github.com/cosscom/ui/blob/main/apps/ui/app/particles/particle-card.tsx
- https://github.com/cosscom/ui/tree/main/apps/ui/skills
- https://github.com/cosscom/ui/blob/main/apps/ui/skills/coss-particles/SKILL.md
- https://github.com/cosscom/ui/tree/main/apps/examples/calcom
- https://github.com/cosscom/ui/blob/main/apps/origin/README.md
- https://github.com/cosscom/coss
- https://github.com/cosscom/coss/blob/main/README.md
- https://github.com/cosscom/coss/blob/main/packages/kloq/package.json
- https://github.com/cosscom/coss/blob/main/packages/expo-kloq/package.json
- https://github.com/cosscom/qnot
- https://github.com/cosscom/shipyard
- https://github.com/calcom/sans
- https://github.com/paper-design/paper-mono
- https://github.com/origin-space/event-calendar
- https://registry.npmjs.org/kloq
- https://registry.npmjs.org/@base-ui/react
- https://registry.npmjs.org/@daypicker/react
- https://registry.npmjs.org/@tanstack/react-table
- https://registry.npmjs.org/geist/latest
- https://registry.npmjs.org/cal-sans/latest
- https://registry.npmjs.org/coss
- https://cal.com/docs/atoms/introduction.md
- https://daypicker.dev/upgrading
- https://tanstack.com/table/latest/docs/framework/react/guide/migrating
- https://react.dev/reference/react-compiler/directives/use-no-memo