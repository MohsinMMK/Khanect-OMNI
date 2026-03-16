# Provider Patients Screen Specification

> **Route:** `/provider/patients`, `/provider/patients/:id`  
> **Layout:** `UniversalLayout persona="provider"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-16

---

## Overview

Patient list and detail views for providers showing only their assigned patients. Simplified from admin view with focus on clinical information relevant to the provider's care responsibilities.

---

## Architecture

```
ProviderPatientsPage
├── PageHeader
│   ├── Title ("My Patients")
│   └── Patient count
├── Search & Filter Bar
│   ├── Search input
│   └── Status filters
└── Patient List
    └── PatientCard × N
        ├── Avatar
        ├── Name + demographics
        ├── Condition
        ├── Last visit
        └── Action: View details

ProviderPatientDetailPage
├── PatientHeader
│   ├── Back button
│   ├── Patient name
│   └── Quick actions
├── Layout Grid (grid-cols-[320px_1fr])
│   ├── Left Sidebar
│   │   ├── PatientProfileCard
│   │   ├── VitalsSummary
│   │   └── UpcomingAppointments
│   └── Main Content
│       ├── ActiveVisitTab (default)
│       │   ├── VisitSummary
│       │   ├── VitalsChart
│       │   └── NotesEditor
│       └── HistoryTab
│           └── PastVisitsList
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `Patients Page` | `src/app/(provider)/provider/patients/page.tsx` |
| `Patient Detail Page` | `src/app/(provider)/provider/patients/[id]/page.tsx` |

---

## Layout Specifications

### Patient List Grid

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {patients.map(patient => (
    <PatientCard key={patient.id} {...patient} />
  ))}
</div>
```

| Breakpoint | Columns |
|------------|---------|
| Mobile | 1 |
| Tablet | 2 |
| Desktop | 3 |

### PatientCard

```tsx
<Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer">
  <CardContent className="p-4">
    <div className="flex items-start gap-4">
      <Avatar className="h-12 w-12">
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-foreground truncate">{name}</h3>
        <p className="text-sm text-muted-foreground">{age} • {gender}</p>
        <p className="text-sm text-muted-foreground truncate">{condition}</p>
        <Badge variant="outline" className="mt-2">{status}</Badge>
      </div>
    </div>
  </CardContent>
</Card>
```

### Patient Detail Layout

```tsx
<div className="grid grid-cols-[320px_1fr] gap-6">
  <aside className="sticky top-24 space-y-6">
    <PatientProfileCard />
    <VitalsSummary />
    <UpcomingAppointments />
  </aside>
  <main>
    <Tabs defaultValue="active">
      <TabsList>
        <TabsTrigger value="active">Active Visit</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
      </TabsList>
      <TabsContent value="active">...</TabsContent>
      <TabsContent value="history">...</TabsContent>
    </Tabs>
  </main>
</div>
```

---

## Key Differences from Admin Patient View

| Feature | Admin | Provider |
|---------|-------|----------|
| Patient scope | All patients | Assigned only |
| Sidebar | Full info cards | Vitals + upcoming |
| Tabs | Clinical + Visit | Active + History |
| Edit permissions | Full | Clinical notes only |
| Focus | Administrative | Clinical care |

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds |
| `border-border` | Default borders |
| `border-primary/50` | Hover state |
| `text-foreground` | Primary text |
| `text-muted-foreground` | Secondary text |

---

## Related Files

| File | Purpose |
|------|---------|
| `provider/patients/page.tsx` | Patient list |
| `provider/patients/[id]/page.tsx` | Patient detail |

---

## Modification Checklist

- [ ] Filter patients by provider assignment
- [ ] Simplify sidebar for clinical focus
- [ ] Add notes editor for active visit
- [ ] Run `pnpm nx run web:build` to verify
