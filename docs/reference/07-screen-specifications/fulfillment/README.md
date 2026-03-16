# Fulfillment Persona Screen Specifications

> **Persona:** Pharmacy / Lab / Supply Chain Staff  
> **Layout:** `UniversalLayout persona="fulfillment"`  
> **Last Updated:** 2026-03-16

---

## Overview

The Fulfillment persona is designed for pharmacy technicians, lab technicians, and supply chain staff to manage medication dispensing, lab sample processing, and inventory fulfillment through a Kanban-style workflow.

---

## Screen Inventory

| Screen | Route | File | RightSidebar |
|--------|-------|------|--------------|
| **Fulfillment Board** | `/fulfillment` | `fulfillment/page.tsx` | ❌ No |
| **Queue** | `/queue` | `queue/page.tsx` | ❌ No |
| **Inventory** | `/inventory` | `inventory/page.tsx` | ❌ No |
| **Alerts** | `/alerts` | `alerts/page.tsx` | ❌ No |
| **Schedule** | `/fulfillment/schedule` | `fulfillment/schedule/page.tsx` | ❌ No |
| **Settings** | `/fulfillment/settings` | `fulfillment/settings/page.tsx` | ❌ No |

---

## Navigation Structure

### Sidebar Groups

```
┌─────────────────────────────┐
│  ◇◇◇ Omni              ⊞   │
├─────────────────────────────┤
│ GENERAL                     │
│  ▪ Board                    │
│  ▪ Queue                    │
│  ▪ Inventory                │
│  ▪ Alerts                   │
│  ▪ Schedule                 │
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ ⚙ Settings              │ │
│ │ → Sign Out              │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ 👤 My Account         › │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

### Icon Mapping

| Item | Icon (Remix) |
|------|-------------|
| Board | `RiHomeLine` / `RiHomeFill` |
| Queue | `RiFileTextLine` / `RiFileTextFill` |
| Inventory | `RiFolderOpenLine` / `RiFolderOpenFill` |
| Alerts | `RiChat3Line` / `RiChat3Fill` |
| Schedule | `RiCalendarScheduleLine` / `RiCalendarScheduleFill` |

---

## Key Features

| Feature | Description |
|---------|-------------|
| Kanban Board | Drag-and-drop task management |
| WIP Limits | Work-in-progress constraints |
| SLA Tracking | Service level agreement monitoring |
| Bulk Actions | Multi-select and batch operations |
| Queue View | Tabular list view of all tasks |
| Inventory Alerts | Stock level monitoring |
| Audit Trail | Complete transition history |

---

## Task Types

| Type | Icon | Description |
|------|------|-------------|
| RX (Pharmacy) | `Pill` | Medication dispensing |
| Lab | `FlaskConical` | Lab sample processing |
| Supply | `Package` | Supply fulfillment |
| Service | `Package` | Service requests |

---

## Component Library

See individual component specs in `./components/`:

- `kanban-board.md` - Main Kanban interface
- `kanban-card.md` - Draggable task card
- `kanban-column.md` - Status column
- `service-queue.md` - Tabular queue view
- `inventory-alerts.md` - Stock monitoring

---

## Shared Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `FulfillmentSidebar` | `components/shared/layout/FulfillmentSidebar.tsx` | Left navigation |
| `TopNavBar` | `components/shared/layout/TopNavBar.tsx` | Top header |

---

## Modification Checklist

- [ ] Maintain drag-and-drop functionality
- [ ] Verify WIP limit enforcement
- [ ] Test bulk action workflows
- [ ] Ensure SLA calculations accurate
- [ ] Check audit trail logging
- [ ] Run `pnpm nx run web:build` to verify

---

## Related Files

| File | Purpose |
|------|---------|
| `src/app/(fulfillment)/layout.tsx` | Fulfillment layout |
| `src/features/fulfillment/components/KanbanBoard.tsx` | Kanban board |
| `src/features/fulfillment/components/KanbanCard.tsx` | Task cards |
| `src/features/fulfillment/lib/board-domain.ts` | Domain logic |
| `src/features/fulfillment/lib/board-adapter.ts` | Data adapter |

---

## Screen Specifications

- `fulfillment-board.md` - Kanban dashboard
- `queue.md` - List view
- `inventory.md` - Stock management
- `alerts.md` - Alert center
