# Fulfillment Requisitions

- Route: `/requisitions`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.requisitions.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.requisitions.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Ward requisition form for requesting medications and supplies. Fulfillment staff (or ward staff with fulfillment access) can submit requisitions that enter the fulfillment queue.

## Page Composition

All composition lives inline in the lazy route file.

### Header

```
h1 — "Ward Requisitions"
p — "Request medications and supplies for a ward or bed"
[Request medication] — scroll-to-form button
```

### Requisition Form

`Card` with `id="requisition-form"` containing a TanStack Form (`@tanstack/react-form`):

| Field | Type | Label | Default |
|-------|------|-------|---------|
| `wardName` | text | Ward | "" |
| `bedName` | text | Bed | "" |
| `itemName` | text | Search medication or supply | "" |
| `sku` | text | SKU | "" |
| `quantity` | number | Quantity | 1 |
| `urgency` | select | Urgency | "routine" |
| `notes` | text | Notes | "" |

Urgency options: Routine, Urgent, STAT.

### Submission

- Submit button: `Button type="submit"` with loading state (`createQueueItemMutation.isPending`)
- On success: `toast.success("Request sent to pharmacy")` + `form.reset()`
- On error: `toast.error("Failed to send request")`
- Creates a queue item via `useCreateQueueItemMutation(webRuntime)` with `type: "requisition"`

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

### Submitting
Button shows "Sending…" while mutation is pending.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.requisitions.lazy.tsx` | Inline page component |
| `@tanstack/react-form` | Form state management |
| `@khanect/data-layer` — `useCreateQueueItemMutation` | Requisition creation |
| `@khanect/ui` — `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Button`, `Input`, `Label`, `NativeSelect` |
| `sonner` — Toast notifications |

## Related Docs

- [`./queue.md`](./queue.md) — Fulfillment queue (where requisitions appear)
