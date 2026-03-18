# STRUCTURE.md - Khanect OMNI Directory Structure

> **File Organization Document** — Directory tree, key locations, and naming conventions.
> Last updated: 2026-03-18

---

## 1. Repository Root

```
D:\Khanect OMNI/
├── apps/                          # Application packages
│   ├── web/                       # Next.js 16 dashboard
│   ├── mobile-patient/            # Expo 55 patient app
│   └── mobile-staff/              # Expo 55 staff app
├── packages/                      # Shared packages
│   ├── api-client/                # tRPC schemas + contracts
│   └── shared/                    # Utilities, validators, types
├── services/                      # Backend services
│   └── backend/                   # Go + Encore monolith
├── config/                        # Configuration files
│   └── openfga/                   # Authorization model
├── supabase/                      # Shared Supabase resources
│   └── migrations/                # 28 shared migrations
├── infra/                         # Infrastructure as code
│   ├── docker/                    # Docker configurations
│   ├── k8s/                       # Kubernetes manifests
│   └── terraform/                 # Terraform modules
├── docs/                          # Documentation
│   ├── reference/                 # Design system reference
│   ├── auth/                      # Auth architecture
│   └── security/                  # Security guides
├── scripts/                       # Build & utility scripts
├── .agents/                       # Agent configuration
│   └── skills/                    # Reusable agent skills
├── .planning/                     # Planning documents
│   └── codebase/                  # Architecture docs (this dir)
├── package.json                   # Root package (pnpm workspace)
├── pnpm-workspace.yaml            # Workspace definition
├── nx.json                        # Nx configuration
├── tsconfig.base.json             # Shared TypeScript config
└── vitest.config.ts               # Root test configuration
```

---

## 2. Web Application (`apps/web/`)

### 2.1 Directory Tree

```
apps/web/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── (auth)/                # Auth route group
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   ├── (dashboard)/           # Admin route group
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── patients/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── schedule/page.tsx
│   │   │   ├── billing/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── statistics/page.tsx
│   │   │   ├── staff/page.tsx
│   │   │   ├── documents/page.tsx
│   │   │   ├── analytics/page.tsx
│   │   │   └── ai-assistant/page.tsx
│   │   ├── (provider)/            # Provider route group
│   │   │   ├── layout.tsx
│   │   │   └── provider/
│   │   │       ├── page.tsx
│   │   │       ├── patients/page.tsx
│   │   │       ├── patients/[id]/page.tsx
│   │   │       ├── schedule/page.tsx
│   │   │       └── settings/page.tsx
│   │   ├── (facilities)/          # Facilities route group
│   │   │   ├── layout.tsx
│   │   │   └── facilities/
│   │   │       ├── page.tsx
│   │   │       ├── alerts/page.tsx
│   │   │       ├── history/page.tsx
│   │   │       ├── map/page.tsx
│   │   │       ├── schedule/page.tsx
│   │   │       └── settings/page.tsx
│   │   ├── (fulfillment)/         # Fulfillment route group
│   │   │   ├── layout.tsx
│   │   │   ├── fulfillment/page.tsx
│   │   │   ├── fulfillment/schedule/page.tsx
│   │   │   ├── fulfillment/settings/page.tsx
│   │   │   ├── inventory/page.tsx
│   │   │   ├── queue/page.tsx
│   │   │   └── alerts/page.tsx
│   │   ├── api/                   # API routes
│   │   │   ├── trpc/[trpc]/route.ts
│   │   │   ├── ai/chat/route.ts
│   │   │   ├── health/route.ts
│   │   │   ├── live/route.ts
│   │   │   └── ready/route.ts
│   │   ├── auth/callback/route.ts
│   │   ├── layout.tsx             # Root layout
│   │   ├── page.tsx               # Landing page
│   │   ├── error.tsx              # Error boundary
│   │   └── global-error.tsx       # Global error
│   │
│   ├── components/                # Shared components
│   │   ├── ui/                    # Base UI primitives
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── table.tsx
│   │   │   ├── autocomplete.tsx
│   │   │   ├── command.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── calendar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── breadcrumb.tsx
│   │   │   ├── bento-grid.tsx
│   │   │   ├── combobox.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input-group.tsx
│   │   │   ├── label.tsx
│   │   │   ├── menu.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── responsive-chart-container.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── sonner.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── toggle.tsx
│   │   │   ├── toggle-group.tsx
│   │   │   ├── tooltip.tsx
│   │   │   └── button-variants.ts
│   │   │
│   │   ├── shared/                # Shared composite components
│   │   │   ├── layout/            # Layout system
│   │   │   │   ├── UniversalLayout.tsx      # Main layout
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── TopNavBar.tsx
│   │   │   │   ├── RightSidebarDrawer.tsx
│   │   │   │   ├── SharedSidebar.tsx
│   │   │   │   ├── AdminCalendarSidebar.tsx
│   │   │   │   ├── ProviderSidebar.tsx
│   │   │   │   ├── ProviderCalendarSidebar.tsx
│   │   │   │   ├── FacilitiesSidebar.tsx
│   │   │   │   ├── FulfillmentSidebar.tsx
│   │   │   │   ├── CalendarSidebar.tsx
│   │   │   │   ├── AnalyticsLayout.tsx
│   │   │   │   ├── PageTransition.tsx
│   │   │   │   ├── sidebar-config.ts
│   │   │   │   └── __tests__/
│   │   │   │
│   │   │   └── providers/         # React providers
│   │   │       └── ThemeProvider.tsx
│   │   │
│   │   ├── icons/                 # Icon components
│   │   │   └── phosphor.tsx
│   │   │
│   │   ├── config/                # Config UI components
│   │   │   ├── ConfigPanel.tsx
│   │   │   ├── ConfigPreview.tsx
│   │   │   ├── FeatureFlagPanel.tsx
│   │   │   └── LanguageSelector.tsx
│   │   │
│   │   └── error-fallback.tsx
│   │
│   ├── features/                  # Feature modules
│   │   ├── auth/
│   │   │   ├── context/
│   │   │   │   └── TenantContext.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useSignOut.ts
│   │   │   ├── lib/
│   │   │   │   └── rbac.ts
│   │   │   ├── services/
│   │   │   │   ├── clientAuthService.ts
│   │   │   │   └── clientTenantService.ts
│   │   │   ├── types/
│   │   │   │   └── auth.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── billing/
│   │   │   └── components/
│   │   │       ├── BillingClientIslands.tsx
│   │   │       ├── BillingPage.tsx
│   │   │       ├── BillingStatCard.tsx
│   │   │       ├── InvoiceTable.tsx
│   │   │       ├── LatestTransactions.tsx
│   │   │       ├── RevenueDonut.tsx
│   │   │       └── WaitingBills.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   ├── analytics/
│   │   │   │   ├── bento/
│   │   │   │   ├── StatsCards/
│   │   │   │   ├── ClinicalWorklistPanel.tsx
│   │   │   │   ├── CommandPalette.tsx
│   │   │   │   ├── DashboardPageClient.tsx
│   │   │   │   ├── GreetingHeader.tsx
│   │   │   │   ├── MiniCalendar.tsx
│   │   │   │   ├── PatientList.tsx
│   │   │   │   ├── RightSidebar.tsx
│   │   │   │   ├── StatsBentoCards.tsx
│   │   │   │   ├── Timeline.tsx
│   │   │   │   ├── TopHeader.tsx
│   │   │   │   └── VisitDetails.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useDashboardControlTowerData.ts
│   │   │   │   └── useTimelineEvents.ts
│   │   │   ├── lib/
│   │   │   │   ├── dashboard-control-tower.ts
│   │   │   │   ├── reference-date.ts
│   │   │   │   └── timeline-events.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── documents/
│   │   │   └── components/
│   │   │       └── DocumentsPage.tsx
│   │   │
│   │   ├── facilities/
│   │   │   └── components/
│   │   │       ├── JobCard.tsx
│   │   │       ├── JobStream.tsx
│   │   │       ├── PhotoProofUpload.tsx
│   │   │       └── PriorityAlert.tsx
│   │   │
│   │   ├── fulfillment/
│   │   │   ├── components/
│   │   │   │   ├── InventoryAlerts.tsx
│   │   │   │   ├── KanbanBoard.tsx
│   │   │   │   ├── KanbanCard.tsx
│   │   │   │   ├── KanbanColumn.tsx
│   │   │   │   └── ServiceQueue.tsx
│   │   │   ├── lib/
│   │   │   │   ├── board-adapter.ts
│   │   │   │   └── board-domain.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── marketing/
│   │   │   └── components/
│   │   │       └── landing-*.tsx (12 files)
│   │   │
│   │   ├── patients/
│   │   │   ├── components/
│   │   │   │   ├── clinical/
│   │   │   │   │   ├── HealthBodySystems.tsx
│   │   │   │   │   ├── HeartRateChart.tsx
│   │   │   │   │   ├── RecentDocuments.tsx
│   │   │   │   │   ├── RecentFiles.tsx
│   │   │   │   │   └── WeightChart.tsx
│   │   │   │   ├── sidebar/
│   │   │   │   │   ├── AllergiesCard.tsx
│   │   │   │   │   ├── DiagnosisHistory.tsx
│   │   │   │   │   ├── PatientAllergiesCard.tsx
│   │   │   │   │   ├── PatientHistoryCard.tsx
│   │   │   │   │   ├── PatientInfoCard.tsx
│   │   │   │   │   ├── PatientProfileCard.tsx
│   │   │   │   │   └── placeholders.tsx
│   │   │   │   ├── visit/
│   │   │   │   │   ├── ExaminationCard.tsx
│   │   │   │   │   ├── LabResults.tsx
│   │   │   │   │   └── VisitSummary.tsx
│   │   │   │   └── PatientHeader.tsx
│   │   │   ├── lib/
│   │   │   │   └── patientApi.ts
│   │   │   ├── pages/
│   │   │   │   ├── NewPatientPageContent.tsx
│   │   │   │   ├── PatientDetailsPageContent.tsx
│   │   │   │   └── PatientsIndexPageContent.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── provider/
│   │   │   └── components/
│   │   │       ├── PatientCard.tsx
│   │   │       ├── PatientCardStack.tsx
│   │   │       ├── ProviderRightSidebar.tsx
│   │   │       ├── SmartAlerts.tsx
│   │   │       └── TaskStream.tsx
│   │   │
│   │   ├── schedule/
│   │   │   ├── components/
│   │   │   │   ├── CurrentTimeIndicator.tsx
│   │   │   │   ├── DayTimelineView.tsx
│   │   │   │   ├── MonthCalendarView.tsx
│   │   │   │   ├── MonthTimelineView.tsx
│   │   │   │   ├── ScheduleEventCard.tsx
│   │   │   │   ├── ScheduleHeader.tsx
│   │   │   │   ├── WeekColumnHeaders.tsx
│   │   │   │   ├── WeekGrid.tsx
│   │   │   │   ├── WeekTimelineView.tsx
│   │   │   │   ├── mockScheduleData.ts
│   │   │   │   └── scheduleTypes.ts
│   │   │   ├── lib/
│   │   │   │   ├── scheduleApi.ts
│   │   │   │   └── scheduleData.ts
│   │   │   ├── pages/
│   │   │   │   └── SchedulePageContent.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── settings/
│   │   │   ├── components/
│   │   │   │   ├── appearance/
│   │   │   │   │   └── AppearanceTab.tsx
│   │   │   │   ├── notifications/
│   │   │   │   │   └── NotificationsTab.tsx
│   │   │   │   ├── profile/
│   │   │   │   │   └── ProfileTab.tsx
│   │   │   │   ├── security/
│   │   │   │   │   └── SecurityTab.tsx
│   │   │   │   ├── system/
│   │   │   │   │   └── SystemTab.tsx
│   │   │   │   ├── SettingsHeader.tsx
│   │   │   │   └── SettingsTabs.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useColorTheme.ts
│   │   │   ├── pages/
│   │   │   │   └── SettingsPageContent.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── staff/
│   │   │   └── components/
│   │   │       └── StaffPageContent.tsx
│   │   │
│   │   └── statistics/
│   │       ├── components/
│   │       │   ├── clinical/
│   │       │   ├── financial/
│   │       │   ├── operations/
│   │       │   ├── overview/
│   │       │   ├── StatisticsActiveTab.tsx
│   │       │   ├── StatisticsControls.tsx
│   │       │   ├── StatisticsHeader.tsx
│   │       │   └── StatisticsTabs.tsx
│   │       └── lib/
│   │           └── statistics-route-state.ts
│   │
│   ├── lib/                       # Service modules
│   │   ├── abdm/
│   │   │   ├── adapter.ts
│   │   │   ├── fhir-mapper.ts
│   │   │   └── fhir-mapper.test.ts
│   │   │
│   │   ├── auth/
│   │   │   ├── auth-fetch.ts
│   │   │   ├── client.ts
│   │   │   ├── index.ts
│   │   │   ├── jwt.ts
│   │   │   ├── openfga.ts
│   │   │   ├── openfga.test.ts
│   │   │   ├── openfga-observability.ts
│   │   │   ├── require-tenant-access.ts
│   │   │   ├── role-capabilities.ts
│   │   │   ├── session-provider.tsx
│   │   │   ├── store.ts
│   │   │   ├── token.ts
│   │   │   ├── token.test.ts
│   │   │   ├── token-manager.ts
│   │   │   └── useAuth.ts
│   │   │
│   │   ├── compliance/
│   │   │   ├── audit/
│   │   │   │   └── audit-logger.ts
│   │   │   └── consent/
│   │   │       ├── consent-manager.ts
│   │   │       └── types.ts
│   │   │
│   │   ├── config/
│   │   │   └── env.ts
│   │   │
│   │   ├── errors/
│   │   │   ├── boundary.tsx
│   │   │   ├── correlation.ts
│   │   │   ├── index.ts
│   │   │   ├── messages.ts
│   │   │   ├── retry.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── features/
│   │   │   ├── component-registry.tsx
│   │   │   ├── feature-flags.tsx
│   │   │   ├── i18n.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── index.ts
│   │   │   ├── use-debounce.ts
│   │   │   ├── use-local-storage.ts
│   │   │   ├── use-media-query.ts
│   │   │   └── use-smart-query.ts
│   │   │
│   │   ├── jobs/
│   │   │   └── trigger.ts
│   │   │
│   │   ├── mobile/
│   │   │   ├── alerts/service.ts
│   │   │   ├── patients/service.ts
│   │   │   ├── schedule/service.ts
│   │   │   ├── scan/service.ts
│   │   │   ├── sync/
│   │   │   │   ├── delta-sync.ts
│   │   │   │   └── types.ts
│   │   │   ├── tasks/service.ts
│   │   │   ├── upload/chunked-upload.ts
│   │   │   ├── wards/service.ts
│   │   │   ├── openfga-caller-context.test.ts
│   │   │   ├── rate-limit.ts
│   │   │   └── rate-limit.test.ts
│   │   │
│   │   ├── notifications/
│   │   │   └── push.ts
│   │   │
│   │   ├── observability/
│   │   │   └── api-telemetry.ts
│   │   │
│   │   ├── redis/
│   │   │   └── client.ts
│   │   │
│   │   ├── schedule/
│   │   │   ├── authorization.ts
│   │   │   ├── authorization.test.ts
│   │   │   ├── index.ts
│   │   │   ├── mapper.ts
│   │   │   ├── mapper.test.ts
│   │   │   ├── service.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── supabase/
│   │   │   ├── browser-auth-recovery.ts
│   │   │   ├── client.test.ts
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── service-role.ts
│   │   │
│   │   ├── trpc/
│   │   │   ├── client.ts
│   │   │   ├── query-client.ts
│   │   │   └── react.tsx
│   │   │
│   │   ├── utils.ts
│   │   └── utils.test.ts
│   │
│   ├── server/                    # Server-only code
│   │   └── trpc/
│   │       ├── context.ts
│   │       ├── router.ts
│   │       ├── trpc.ts
│   │       └── routers/
│   │           ├── abdm.ts
│   │           ├── dashboard.ts
│   │           ├── mobile.ts
│   │           └── schedule.ts
│   │
│   ├── middleware/
│   │   └── index.ts
│   │
│   ├── contexts/
│   │   └── CommandPaletteContext.tsx
│   │
│   ├── hooks/
│   │   └── use-mobile.ts
│   │
│   ├── jobs/
│   │   ├── appointment-reminders.ts
│   │   └── pdf-generator.ts
│   │
│   ├── test/
│   │   ├── setup.ts
│   │   ├── next-config.test.ts
│   │   ├── icon-migration.test.ts
│   │   ├── recharts-container-usage.test.ts
│   │   ├── billing-route-boundaries.test.ts
│   │   ├── statistics-route-boundaries.test.ts
│   │   ├── integration/
│   │   │   ├── auth.test.ts
│   │   │   └── routing.test.ts
│   │   └── security/
│   │       └── phase22-security.test.ts
│   │
│   ├── __tests__/
│   │   └── lib/
│   │       └── auth/
│   │           └── token-manager.test.ts
│   │
│   └── proxy.ts / proxy.test.ts
│
├── public/                        # Static assets
├── .eslintrc.json
├── .env.local
├── components.json                # shadcn config
├── next.config.ts
├── next-env.d.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## 3. Mobile Applications

### 3.1 Patient App (`apps/mobile-patient/`)

```
apps/mobile-patient/
├── src/
│   ├── app/                       # Expo Router
│   │   ├── (tabs)/                # Tab navigation
│   │   │   ├── _layout.tsx
│   │   │   ├── index.tsx          # Home screen
│   │   │   ├── appointments.tsx
│   │   │   ├── records.tsx
│   │   │   ├── messages.tsx
│   │   │   └── profile.tsx
│   │   ├── _layout.tsx            # Root layout
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   ├── booking.tsx
│   │   └── voice-call.tsx
│   │
│   ├── components/
│   │   ├── providers/
│   │   │   └── QueryProvider.tsx
│   │   └── voice/
│   │       ├── BookingConfirmation.tsx
│   │       └── VoiceButton.tsx
│   │
│   ├── contexts/
│   │   └── VoiceContext.tsx
│   │
│   ├── hooks/
│   │   └── useVoiceRoom.ts
│   │
│   ├── db/                        # SQLite/WatermelonDB
│   │   ├── database.ts
│   │   ├── schema.ts
│   │   ├── syncQueue.ts
│   │   ├── appointmentRepository.ts
│   │   ├── contentRepository.ts
│   │   └── index.ts
│   │
│   ├── lib/
│   │   ├── api.ts
│   │   ├── supabase.ts
│   │   ├── push.ts
│   │   ├── auth/
│   │   │   ├── auth-client.ts
│   │   │   ├── token-storage.ts
│   │   │   ├── token.ts
│   │   │   └── useAuth.ts
│   │   ├── sync/
│   │   │   ├── worker.ts
│   │   │   ├── reconciliationTelemetry.ts
│   │   │   └── __tests__/
│   │   └── trpc/
│   │       └── client.ts
│   │
│   ├── stores/
│   │   ├── authStore.ts
│   │   └── voiceStore.ts
│   │
│   ├── config/
│   │   └── audio.ts
│   │
│   └── types/
│       └── voice.ts
│
├── app.json                       # Expo config
├── package.json
└── tsconfig.json
```

### 3.2 Staff App (`apps/mobile-staff/`)

Similar structure to patient app with staff-specific screens and components.

---

## 4. Shared Packages (`packages/`)

### 4.1 API Client (`packages/api-client/`)

```
packages/api-client/
├── src/
│   ├── index.ts
│   ├── schemas.ts                 # Zod schemas for all inputs
│   ├── mobile-contract.ts         # tRPC contract for mobile
│   └── types.ts
├── package.json
└── tsconfig.json
```

**Key Exports:**
- Input validation schemas (Zod)
- tRPC router type definitions
- Mobile app contract types

### 4.2 Shared (`packages/shared/`)

```
packages/shared/
├── src/
│   ├── index.ts
│   ├── validators/                # Shared validation logic
│   ├── env-loader/                # Environment loading
│   ├── constants/                 # Shared constants
│   └── types/                     # Shared TypeScript types
├── package.json
└── tsconfig.json
```

---

## 5. Backend Services (`services/backend/`)

### 5.1 Service Structure

Each service follows this pattern:

```
services/backend/{service}/
├── service.go                     # Service definition + API methods
├── {domain}.go                    # Domain types and logic
├── {domain}_test.go               # Unit tests
├── repository.go                  # Data access layer (if needed)
├── agent_adapter.go               # AI agent integration (if needed)
├── encore.gen.go                  # Generated (gitignored)
└── migrations/
    ├── 001_{name}.up.sql
    └── 001_{name}.down.sql
```

### 5.2 Complete Directory Tree

```
services/backend/
├── encore.app                     # Encore app config
├── go.mod / go.sum
├── infra-config.staging.json      # Staging infra config
├── infra-config.production.json   # Production infra config
│
├── abdm/                          # ABDM (health data exchange)
│   ├── client.go
│   ├── repository.go
│   ├── security.go
│   ├── service.go
│   ├── service_test.go
│   ├── types.go
│   ├── encore.gen.go
│   └── migrations/
│
├── agent/                         # AI/Voice agent service
│   ├── api.go / api_test.go
│   ├── audio/
│   │   ├── decoder.go
│   │   ├── encoder.go / encoder_test.go
│   │   └── wav.go
│   ├── audio_publish.go
│   ├── audio_publish_cgo.go       # Build tag: livekit_audio
│   ├── audio_publish_stub.go      # Build tag: !livekit_audio
│   ├── booking.go / booking_test.go
│   ├── booking_confirmation_service_test.go
│   ├── circuit_breaker.go / circuit_breaker_test.go
│   ├── confirmation_test.go
│   ├── context.go
│   ├── context_manager.go / context_manager_test.go
│   ├── encore.gen.go
│   ├── genkit.go / genkit_test.go
│   ├── genkit_voice_pipeline.go
│   ├── language_detector.go / language_detector_test.go
│   ├── livekit_agent.go
│   ├── livekit_config.go
│   ├── livekit_token.go
│   ├── notification_queue.go / notification_queue_test.go
│   ├── notification_test.go
│   ├── notifications.go
│   ├── query.go / query_api_test.go / query_test.go
│   ├── repository.go
│   ├── safety.go / safety_test.go
│   ├── service.go
│   ├── stt_client.go / stt_client_test.go
│   ├── tools.go / tools_test.go
│   ├── triage.go / triage_test.go
│   ├── tts_client.go / tts_client_test.go
│   ├── types.go / types_test.go
│   ├── voice_gateway.go / voice_gateway_test.go
│   ├── voice_session.go / voice_session_test.go
│   └── migrations/
│       ├── 001_agent_tables.up.sql / .down.sql
│       ├── 002_booking_confirmations.up.sql / .down.sql
│       ├── 003_agent_audit_log.up.sql / .down.sql
│       ├── 004_llm_usage_tracking.up.sql / .down.sql
│       └── 005_voice_sessions.up.sql / .down.sql
│
├── appointments/
│   ├── appointment.go / appointment_test.go
│   ├── service.go
│   ├── encore.gen.go
│   └── migrations/
│       ├── 001_appointments_tables.up.sql / .down.sql
│       ├── 002_booking_tables.up.sql / .down.sql
│       └── 003_booking_functions.up.sql / .down.sql
│
├── auth/
│   ├── api.go
│   ├── compat.go
│   ├── context.go
│   ├── errors.go
│   ├── middleware.go / middleware_test.go
│   ├── security_test.go
│   ├── service.go
│   ├── validation.go / validation_test.go
│   ├── verifier.go
│   ├── encore.gen.go
│   └── migrations/
│
├── billing/
│   ├── billing.go / billing_test.go
│   ├── service.go
│   ├── encore.gen.go
│   └── migrations/
│
├── inventory/
│   ├── inventory.go / inventory_test.go
│   ├── service.go
│   ├── encore.gen.go
│   └── migrations/
│
├── jobs/
│   ├── agent_adapter.go
│   ├── api.go
│   ├── repository.go / repository_test.go
│   ├── service.go
│   ├── types.go
│   ├── worker.go / worker_test.go
│   ├── encore.gen.go
│   └── migrations/
│
├── observability/
│   ├── auth/
│   │   ├── alerts.go
│   │   ├── logging.go
│   │   └── metrics.go
│   └── migrations/
│
├── patients/
│   ├── patient.go / patient_test.go
│   ├── service.go
│   ├── encore.gen.go
│   └── migrations/
│
├── rbac/
│   ├── checker.go
│   ├── middleware.go
│   ├── permissions.go
│   ├── roles.go
│   ├── rbac_test.go
│   └── migrations/
│
├── reports/
│   ├── reports.go / reports_test.go
│   ├── service.go
│   ├── encore.gen.go
│   └── migrations/
│
├── security/
│   ├── jwt/
│   │   ├── config.go
│   │   ├── replay.go
│   │   └── validator.go
│   ├── redis_client.go / redis_client_test.go
│   └── migrations/
│
├── tenant/
│   ├── context.go
│   ├── middleware.go
│   ├── repository.go
│   ├── security_test.go
│   ├── tenant_test.go
│   └── migrations/
│
└── test/
    ├── fixtures/
    │   └── tokens.go
    └── integration/
        └── auth/
            └── auth_flow_test.go
```

---

## 6. Configuration (`config/`)

```
config/
└── openfga/
    ├── authorization-model.fga      # FGA authorization model
    └── lifecycle.json               # Lifecycle configuration
```

---

## 7. Supabase (`supabase/`)

```
supabase/
└── migrations/                      # 28 shared migrations
    ├── 00000000000000_init.sql
    ├── 20240301000000_users.sql
    ├── 20240301000001_patients.sql
    ├── 20240301000002_appointments.sql
    ├── 20240301000003_billing.sql
    └── ... (22 more)
```

---

## 8. Infrastructure (`infra/`)

```
infra/
├── docker/
│   ├── Dockerfile.web
│   └── docker-compose.web.yml
│
├── k8s/
│   ├── base/                        # Core K8s manifests
│   ├── supabase/                    # Supabase K8s manifests
│   └── overlays/
│       └── production/              # Production overlays
│
└── terraform/
    ├── main.tf
    ├── variables.tf
    ├── outputs.tf
    ├── database.tf                  # CloudNativePG config
    ├── redis.tf
    ├── spaces.tf
    ├── testing.tfvars               # Staging vars
    └── production.tfvars
```

---

## 9. Scripts (`scripts/`)

```
scripts/
├── check-ci.sh                      # CI status check
├── preflight-release-readiness.mjs  # Release readiness check
├── preflight-web-runtime.mjs        # Web runtime verification
├── build-hostinger.mjs              # VPS build script
├── run-web-command.mjs              # Web command runner
├── run-go-command.mjs               # Go command runner
├── sync-agents.js                   # Agent sync orchestrator
├── sync-agent-configs.sh            # Config sync (Unix)
├── sync-agent-configs.ps1           # Config sync (Windows)
└── lib/
    ├── load-web-env.mjs
    └── release-readiness.mjs
```

---

## 10. Naming Conventions

### 10.1 Files

| Pattern | Usage | Example |
|---------|-------|---------|
| `kebab-case.ts` | Utility files, configs | `token-manager.ts` |
| `PascalCase.tsx` | React components | `DashboardPageClient.tsx` |
| `camelCase.ts` | Functions, hooks | `useDashboardData.ts` |
| `*.test.ts` | Test files (co-located) | `token-manager.test.ts` |
| `*.config.ts` | Configuration files | `tailwind.config.ts` |
| `route.ts` | Next.js API routes | `route.ts` |
| `page.tsx` | Next.js pages | `page.tsx` |
| `layout.tsx` | Next.js layouts | `layout.tsx` |

### 10.2 Directories

| Pattern | Usage | Example |
|---------|-------|---------|
| `kebab-case/` | Route segments | `ai-assistant/` |
| `lowercase/` | Feature modules | `features/patients/` |
| `(group)/` | Route groups (Next.js) | `(dashboard)/` |
| `[param]/` | Dynamic routes | `[id]/` |
| `__tests__/` | Test directories | `__tests__/lib/` |

### 10.3 TypeScript

| Pattern | Usage | Example |
|---------|-------|---------|
| `PascalCase` | Types, interfaces, enums | `interface ScheduleEvent` |
| `PascalCase` | React components | `function Button()` |
| `camelCase` | Functions, variables | `const useAuth = ()` |
| `UPPER_SNAKE` | Constants | `const MAX_RETRY_COUNT = 3` |
| `T` prefix | Type parameters | `function identity<T>(arg: T)` |
| `I` prefix (avoided) | Not used for interfaces | Use bare names |

### 10.4 Go

| Pattern | Usage | Example |
|---------|-------|---------|
| `PascalCase` | Exported identifiers | `type Appointment struct` |
| `camelCase` | Unexported identifiers | `func validateInput()` |
| `SCREAMING_SNAKE` | Constants | `const MaxRetries = 3` |
| `file_{ext}.go` | Build-tagged files | `audio_publish_cgo.go` |
| `*_test.go` | Test files | `service_test.go` |

### 10.5 Database

| Pattern | Usage | Example |
|---------|-------|---------|
| `snake_case` | Table names | `appointments`, `patient_records` |
| `snake_case` | Column names | `created_at`, `tenant_id` |
| `{NNN}_name.up.sql` | Migration up | `001_users_table.up.sql` |
| `{NNN}_name.down.sql` | Migration down | `001_users_table.down.sql` |

---

## 11. Where to Add New Code

### 11.1 New Web Page

```
1. Create route: app/(dashboard)/{feature}/page.tsx
2. Create feature module: features/{feature}/
3. Add to appropriate router if API needed
4. Update sidebar config if nav item
```

### 11.2 New tRPC Procedure

```
1. Add schema to: packages/api-client/src/schemas.ts
2. Add procedure to: apps/web/src/server/trpc/routers/{domain}.ts
3. Implement service in: apps/web/src/lib/{domain}/
4. Add OpenFGA authorization if needed
```

### 11.3 New Backend Service

```
1. Create directory: services/backend/{service}/
2. Add service.go with //encore:api annotations
3. Add migrations: services/backend/{service}/migrations/
4. Update encore.app if needed
```

### 11.4 New UI Component

```
1. Base primitive: components/ui/{Component}.tsx
2. Feature-specific: features/{feature}/components/{Component}.tsx
3. Use Base UI as foundation
4. Support className prop with cn() utility
```

### 11.5 New Database Migration

```
Shared tables: supabase/migrations/{timestamp}_{name}.sql
Service tables: services/backend/{service}/migrations/{NNN}_{name}.up.sql
```

---

## 12. Key Locations Reference

| What | Where |
|------|-------|
| **tRPC routers** | `apps/web/src/server/trpc/routers/` |
| **tRPC context** | `apps/web/src/server/trpc/context.ts` |
| **Procedure helpers** | `apps/web/src/server/trpc/trpc.ts` |
| **Feature modules** | `apps/web/src/features/{auth,billing,dashboard,patients,schedule,settings,statistics}/` |
| **Service modules** | `apps/web/src/lib/{auth,schedule,supabase,trpc,errors,mobile,abdm}/` |
| **UI components** | `apps/web/src/components/ui/` |
| **Layout system** | `apps/web/src/components/shared/layout/UniversalLayout.tsx` |
| **Config system** | `apps/web/src/config/`, `apps/web/src/lib/config/` |
| **OpenFGA auth** | `apps/web/src/lib/auth/openfga.ts` |
| **OpenFGA model** | `config/openfga/authorization-model.fga` |
| **Zod schemas** | `packages/api-client/src/schemas.ts` |
| **Mobile contract** | `packages/api-client/src/mobile-contract.ts` |
| **Error handling** | `apps/web/src/lib/errors/` |
| **Backend services** | `services/backend/{service}/` |
| **Agent service** | `services/backend/agent/` |
| **Migrations (shared)** | `supabase/migrations/` |
| **Migrations (per-service)** | `services/backend/{service}/migrations/` |
| **Design tokens** | `apps/web/src/app/globals.css` |
| **Tests (web)** | `apps/web/src/test/`, `apps/web/src/__tests__/`, co-located `*.test.ts` |
| **Tests (Go)** | Co-located `*_test.go` files |

---

## 13. Related Documentation

| Document | Purpose |
|----------|---------|
| `ARCHITECTURE.md` | System design patterns |
| `CONVENTIONS.md` | Coding standards |
| `TESTING.md` | Test patterns |
| `INTEGRATIONS.md` | External services |
| `STACK.md` | Technology stack |
| `CONCERNS.md` | Known issues |
