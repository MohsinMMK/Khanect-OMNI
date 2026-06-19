# Admin Screen Specs

> **Live map:** `graphify query "admin persona routes dashboard patients billing compliance"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify-navigation.md`](../graphify-navigation.md)

## Admin AI Assistant

### Purpose

Admin chat surface for the hospital assistant workflow.

### Composition

The AI assistant page is defined **inline** in the lazy route file. It includes:

- Page header: "AI Assistant" with subtitle "Ask questions and get help from the AI assistant"
- Chat message area with scrollable history
- Message bubbles (user = primary bg, assistant = muted bg)
- Input field with Enter-to-send
- Send button

### Current Behavior

The chat currently uses a **simulated placeholder response**:
- User messages are added to local state immediately
- After 1 second delay, a placeholder assistant response is appended:
  > "This is a placeholder response. AI integration will be implemented in a future phase."

## Admin API Docs

### Purpose

Admin-facing API documentation page with a static endpoint reference and a lightweight usage reference.

### Composition

The API docs page is defined **inline** in the lazy route file. It includes:

- Page header: "API Documentation" with subtitle "Reference documentation for the Khanect API"
- Authentication section with JWT bearer token example
- Base URL section
- Endpoints list with method badges and descriptions
- Coming Soon section for interactive OpenAPI/Swagger explorer

### Inline `Endpoint` Helper Component

Renders a single endpoint row with:
- Method badge (`GET` = secondary, `POST` = default, `PUT`/`PATCH` = outline, `DELETE` = destructive)
- Path as monospace code
- Description

Current endpoints documented:
- `GET /patients`
- `POST /patients`
- `GET /appointments`
- `POST /appointments`
- `GET /billing/invoices`
- `GET /compliance/items`

## Admin Billing

### Purpose

Admin billing workspace for invoice review, revenue summaries, payment ledger tracking, and insurance claims management.

### Composition

The billing page is defined **inline** in the lazy route file and consists of:

### Main Page (`BillingPage`)
- Page header: "Sales" with subtitle "Manage invoices and payments"
- `StatsCards` - Revenue and profit summary cards
- Tabbed interface with three tabs: **Bill**, **Payment Received**, **Claims**
- Error and warning alerts

### Tab: Bills
- `BillingTable` - Invoice list with payment actions
- `PaymentSheet` - Side sheet for recording payments
- `ExpandableInvoiceRow` - Expandable row component for invoice details

### Tab: Payment Received
- `PaymentLedgerTab` (inline helper component) - Fetches and displays payment ledger
- `PaymentLedgerTable` - Table of payment entries with export action

### Tab: Claims
- `ClaimsTab` (inline helper component) - Fetches and displays insurance claims
- `ClaimsTable` from `components/claims/` - List of insurance claims
- `CreateClaimSheet` from `components/claims/` - Form for creating new claims
- `ClaimDetailSheet` from `components/claims/` - Detail view for selected claim

## Admin Compliance

### Purpose

Admin compliance dashboard for DPDP, ABDM, consent, and related compliance monitoring.

### Composition

The compliance page is defined **inline** in the lazy route file. It includes:

- Page header: "Compliance" with subtitle "Monitor DPDP and ABDM compliance"
- Loading state card
- Warning alert (when present)
- Empty state when no compliance items exist
- Compliance item list with title, status badge, category, last checked date, and due date

### Status Badge Variants
- `compliant` â†’ `secondary`
- `non_compliant` â†’ `destructive`
- `in_progress` / other â†’ `outline`

## Admin Dashboard

### Purpose

Primary admin landing surface for operational overview. The dashboard displays hospital KPIs and operational charts in a fixed 4-column desktop grid with edit-mode support for rearranging, resizing, adding, and removing widgets.

## Admin Documents

### Purpose

Admin document base for uploaded files, templates, and document-category browsing.

### Composition

The documents page is defined **inline** in the lazy route file. It includes:

- Page header: "Documents" with subtitle "Manage patient and staff documents"
- Loading state card with skeleton content
- Warning alert (when present)
- Empty state card when no documents exist
- Document list with file name, uploader, date, size, and type badge

## Admin Patients

### Purpose

Admin patient workspace covering list management, patient registration, and detailed patient records.

## Admin Schedule

### Purpose

Shared schedule workspace reused across multiple personas, with the admin route acting as the hospital-wide schedule view.

## Admin Settings

### Purpose

Shared settings workspace for profile, appearance, and account preferences. Admin usage acts as the main settings reference surface.

### Composition

### Settings Page Structure

The settings page displays a left sidebar navigation and right content area:

**Left Sidebar Navigation** (`w-64`)
- Account, General, Appearance, Notifications, Reminders, Integrations, Upgrade to Pro
- Active state highlighting with `bg-muted`

**Right Content** (`max-w-2xl`)

#### 1. Account Settings Card
- Full name field (via `useAppForm` + `AppField`)
- Save changes button with loading state
- Error alert (destructive variant)
- Success confirmation alert

#### 2. Appearance Settings Card

**Theme Selector**
- Light, Dark, System theme cards with visual previews
- Instant application via `useTheme`

**Accent Color Selector**
- 4 color options: Blue, Green, Purple, Orange
- Visual preview circles using actual OKLCH color values
- Selected state: `border-primary ring-2 ring-primary ring-offset-2`
- Instant theme application via `data-theme` attribute
- Persists to localStorage

**Font Style Selector**
- 3 options: Default (sans), Rounded, Serif
- Visual preview with actual font rendering

#### 3. Placeholder Sections
- General, Notifications, Reminders, Integrations, Upgrade to Pro â€” all show "Coming Soon" placeholder cards

## Admin Staff

### Purpose

Admin staff management page for viewing, filtering, and managing hospital personnel across all roles.

## Admin Statistics

### Purpose

Tenant-scoped reporting hub for operational personas, department health, finance, and compliance. This is the sole admin reporting workspace â€” the former `/analytics` executive view has been merged in.
