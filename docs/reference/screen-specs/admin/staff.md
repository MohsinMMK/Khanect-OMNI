# Admin Staff

- Route: `/_authenticated/_admin/staff`
- Route file: `apps/web-vite/app/routes/_authenticated._admin.staff.tsx`
- Lazy route file: `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx`
- Layout: Admin shell with sidebar

## Purpose

Admin staff management page for viewing, filtering, and managing hospital personnel across all roles.

## Key Components

### Main Components
- `StaffPersonaTabs` - Pill-style tabs for filtering by role (All, Admin, Provider, Fulfillment, Facilities)
- `StaffToolbar` - Search, view toggle (table/grid), filter button, and "Add Staff" button
- `StaffDataTable` - Data table with columns: ID, Name, Job Title, Email, Phone, Status, Nationality, Location, Actions
- `StaffGrid` - Card grid view alternative to table
- `ViewToggle` - Toggle between table and grid views
- `StaffViewSheet` - Side panel sheet for viewing staff details (opens on row/card click)
- `StaffEditSheet` - Side panel sheet for editing staff details

### Component Locations
- `apps/web-vite/app/components/staff/StaffPersonaTabs.tsx`
- `apps/web-vite/app/components/staff/StaffToolbar.tsx`
- `apps/web-vite/app/components/staff/StaffDataTable.tsx`
- `apps/web-vite/app/components/staff/StaffGrid.tsx`
- `apps/web-vite/app/components/staff/StaffCard.tsx`
- `apps/web-vite/app/components/staff/ViewToggle.tsx`
- `apps/web-vite/app/components/staff/StaffViewSheet.tsx`
- `apps/web-vite/app/components/staff/StaffEditSheet.tsx`
- `apps/web-vite/app/components/staff/StaffDetailSheet.tsx` — **exists but unused** by the admin route
- `apps/web-vite/app/components/staff/StaffSearchBar.tsx`
- `apps/web-vite/app/components/staff/StaffStatsCard.tsx`
- `apps/web-vite/app/components/staff/StaffStatusTabs.tsx`
- `apps/web-vite/app/components/staff/StaffTabs.tsx`
- `apps/web-vite/app/components/staff/StaffActions.tsx`
- `apps/web-vite/app/components/staff/index.ts` — barrel exports

## UI Components (shadcn/ui)

All UI components are from `@khanect/ui` (shared shadcn/ui package):

- `Tabs`, `TabsList`, `TabsTrigger` - Role filtering tabs (variant="default" for pill style)
- `Button` - Filter button, Add Staff button, action buttons
- `Input` - Search input field
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`, `TableHead` - Data table
- `Checkbox` - Row selection
- `Avatar`, `AvatarFallback` - User avatars with initials
- `Badge` - Role badges
- `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem` - Action menus
- `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription` - Staff detail side panel

## Icons

Phosphor icons from `@/components/icons/phosphor`:
- `Users` - All Staff tab
- `Shield` - Admin tab
- `Stethoscope` - Provider tab
- `Package` - Fulfillment tab
- `Building` - Facilities tab
- `MagnifyingGlass` - Search icon
- `List`, `GridFour` - View toggle icons
- `Faders` - Filter button icon
- `Plus` - Add Staff button icon
- `Heart` - Favorite action
- `DotsThree` - More actions menu
- `Pencil`, `Trash`, `Envelope` - Edit, Delete, Email actions
- `MapPin`, `Calendar` - Location and join date icons in detail sheet
- `X`, `Check`, `User`, `Briefcase` - Edit mode icons

## URL State

The page uses URL search params for state:
- `?persona=all|admin|provider|fulfillment|facilities` - Active role filter
- `?view=table|grid` - View mode

## Data Flow

1. Fetches staff data via `useSuspenseQuery(adminStaffListQuery())`
2. Enhances data with UI-specific fields (job_title, phone, status, nationality, location)
3. Filters by selected persona/role
4. Filters by search query
5. Renders either table or grid view based on `viewMode`
6. Clicking a staff row/card opens the `StaffViewSheet` with full staff information
7. Edit mode opens `StaffEditSheet`

## Features

- **Role-based filtering**: Filter staff by their role (Admin, Provider, Fulfillment, Facilities)
- **Search**: Real-time search by name, email, or role
- **View modes**: Toggle between table and card grid views
- **Selection**: Checkbox selection for bulk actions
- **Favorites**: Heart icon to mark favorite staff members
- **Actions**: Edit, Delete, Email via dropdown menu
- **Staff View Sheet**: Click any row or card to open a side panel with full staff details including contact info, status, nationality, and quick action buttons
- **Staff Edit Sheet**: Inline editing of staff details
- **Status indicators**: Colored dots for Active (green), Onboarding (blue), Terminated (red)
- **Nationality flags**: Country flag emojis displayed

## Staff View Sheet

The `StaffViewSheet` component slides in from the right side when a staff member is clicked:

- **Profile Header**: Avatar with initials, full name, job title, role badge, and status indicator
- **Contact Information**: Email, phone, and location with icon labels
- **Additional Details**: Nationality (with flag), join date, and department
- **Staff ID**: Displays full staff ID with access level badge
- **Actions Footer**: Email, Edit, and Delete buttons

## Staff Edit Sheet

The `StaffEditSheet` component provides inline editing:
- **Name Fields**: First name and last name
- **Job Title**: Text input
- **Status**: Dropdown select (Active/Onboarding/Terminated)
- **Contact**: Email and role inputs
- **Action Buttons**: Cancel (reverts changes) and Save (applies changes)

## Important Notes

- The admin route imports `StaffViewSheet` and `StaffEditSheet` — **not** `StaffDetailSheet`
- `StaffDetailSheet.tsx` exists in the components directory but is **unused** by the admin staff route
- The route defines its page component **inline** in `_authenticated._admin.staff.lazy.tsx`

## Related

- Staff data contracts: `packages/data-layer/src/contracts/staff.ts`
- Staff table component: `apps/web-vite/app/components/tables/staff-table.tsx`
