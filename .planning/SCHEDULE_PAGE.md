# Schedule Page

> **Route:** `/schedule` | **Persona:** Admin (Dashboard)
> **Pattern:** Full-width weekly calendar grid with color-coded event cards

---

## Architecture

| # | File | Purpose |
|---|------|---------|
| 1 | `src/app/(dashboard)/schedule/page.tsx` | Page entry — state for `view`, `weekStart`, navigation helpers |
| 2 | `src/components/schedule/scheduleTypes.ts` | Types (`ScheduleEvent`, `EventVariant`, `EventType`), color config, grid constants, position/overlap calculators |
| 3 | `src/components/schedule/ScheduleHeader.tsx` | Greeting, date range pill with nav arrows, view toggle (Today/Week/Month), action buttons |
| 4 | `src/components/schedule/WeekColumnHeaders.tsx` | Day labels (MONDAY–SU) with DD/MM dates, today = dark pill, Sunday = pink text, week number gutter |
| 5 | `src/components/schedule/WeekGrid.tsx` | Scrollable time grid, time labels with centered vertical line, horizontal/vertical grid lines, event card positioning |
| 6 | `src/components/schedule/ScheduleEventCard.tsx` | Color-coded card with icon, title, location, time, participants, join button, tags, image, badge |
| 7 | `src/components/schedule/CurrentTimeIndicator.tsx` | Pink time badge in gutter + dashed line across grid, clamped to edges if outside 07:00–19:00 |
| 8 | `src/components/schedule/mockScheduleData.ts` | 20 mock events across 7 days |

## Grid Constants

| Constant | Value | Notes |
|----------|-------|-------|
| `SLOT_HEIGHT` | 88px | Per 30-min slot (h-22) |
| `SLOT_MINUTES` | 30 | Each slot duration |
| `FIRST_HOUR` | 7 | Grid starts 07:00 |
| `LAST_HOUR` | 19 | Grid ends 19:00 |
| `CARD_GAP` | 6px | Between stacked cards |
| `COLUMN_GAP` | 4px | Between day columns |

## Color Variants

| Variant | Card BG | Icon BG | Use Case |
|---------|---------|---------|----------|
| `yellow` | `bg-accent-yellow/30` | `bg-accent-yellow` | Emergency, planning |
| `pink` | `bg-accent-pink/30` | `bg-accent-pink` | Online visits, interns |
| `sky` | `bg-accent-sky/30` | `bg-accent-sky` | Results, online |
| `sage` | `bg-accent-sage/30` | `bg-accent-sage` | Follow-ups |
| `cream` | `bg-cream-dark` | `bg-white` | Diagnostics, generic |
| `dark` | `bg-sidebar` | `bg-white/20` | Articles (white text) |

## Key Behaviors

- **RightSidebar hidden** on `/schedule` (AppShell line 20)
- **Today button** resets to current week AND sets view back to `'week'`
- **Auto-scroll** to current time on mount (offset -100px)
- **Sticky column headers** with `bg-cream` background
- **Overlap detection** splits overlapping events into sub-columns
- **Time gutter** has centered vertical line with time labels on `bg-cream` background
- **Current time indicator** spans full width (gutter + grid) with pink badge + dashed line
- **Event cards** use `motion.div` for staggered fade+slide entrance

## Column Header Style

- Day pills: `rounded-2xl`, `max-w-[120px]`, uniform width
- Today: `bg-sidebar` dark pill, white text
- Non-today: `bg-white` pill
- Sunday: `text-accent-pink`
- Format: Day name on top, DD/MM below
- Week number: `W` + number in left gutter
