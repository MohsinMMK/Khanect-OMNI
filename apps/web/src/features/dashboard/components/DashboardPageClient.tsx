'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getDefaultRouteForRole, normalizeRole } from '@/features/auth/lib/rbac'
import { useTenant } from '@/features/auth/context/TenantContext'
import { useDashboardControlTowerData } from '../hooks/useDashboardControlTowerData'
import { DashboardStateCard } from './DashboardStateCard'
import { LivePatientFlow, CriticalResourceMatrix, AdminCommandCenter } from './DashboardAdminOptions'
import type {
  ActionCard,
  DashboardMetric,
  DashboardPreviewState,
} from './dashboard-fixtures'
import { adminControlTowerRoles } from './dashboard-fixtures'

type DashboardPageClientProps = {
  adminPreviewState?: DashboardPreviewState
}

function createShortcutIds(label: string) {
  const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  return {
    titleId: `${slug}-title`,
    descriptionId: `${slug}-description`,
    metaId: `${slug}-meta`,
  }
}

function ShortcutGrid({
  shortcuts,
  columnsClassName,
}: {
  shortcuts: ActionCard[]
  columnsClassName: string
}) {
  return (
    <div className={columnsClassName}>
      {shortcuts.map((shortcut) => {
        const { titleId, descriptionId, metaId } = createShortcutIds(shortcut.label)

        return (
          <Link
            key={shortcut.href}
            href={shortcut.href}
            aria-labelledby={titleId}
            aria-describedby={`${descriptionId} ${metaId}`}
            className="rounded-2xl border border-border bg-muted/30 p-4 transition-colors hover:border-foreground/20 hover:bg-muted/60"
          >
            <p id={titleId} className="text-base font-semibold text-foreground">{shortcut.label}</p>
            <p id={descriptionId} className="mt-2 text-sm text-muted-foreground">{shortcut.description}</p>
            <p id={metaId} className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground/80">{shortcut.meta}</p>
          </Link>
        )
      })}
    </div>
  )
}

function AdminMetricGrid({
  metrics,
  previewState,
}: {
  metrics: DashboardMetric[]
  previewState: DashboardPreviewState
}) {
  if (previewState === 'loading') {
    return (
      <div aria-label="Loading dashboard metrics" className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={`metric-skeleton-${index}`} className="border border-border bg-muted/40 shadow-none">
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-2/3" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (previewState === 'empty') {
    return (
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DashboardStateCard
          className="border border-border bg-muted/20 shadow-none md:col-span-2 xl:col-span-4"
          title="No admin metrics configured yet"
          description="Add live dashboard metrics or keep using preview fixtures until the data layer is ready."
        />
      </div>
    )
  }

  if (previewState === 'error') {
    return (
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DashboardStateCard
          className="border border-border bg-muted/20 shadow-none md:col-span-2 xl:col-span-4"
          title="Dashboard preview unavailable"
          description="The metric preview could not be loaded."
          actionLabel="Retry preview"
        />
      </div>
    )
  }

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {metrics.map((card) => (
        <Card key={card.label} className="border border-border bg-muted/40 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="text-3xl font-semibold tabular-nums text-foreground">{card.value}</p>
            <p className="text-sm text-muted-foreground">{card.note}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function DashboardPageClient({
  adminPreviewState = 'ready',
}: DashboardPageClientProps) {
  const { tenant, profile, isLoading } = useTenant()
  const controlTowerData = useDashboardControlTowerData({
    previewState: adminPreviewState,
  })
  const normalizedRole = normalizeRole(profile?.role)
  const defaultRoute = getDefaultRouteForRole(profile?.role, profile?.is_super_admin ?? false)
  const isProviderView = defaultRoute === '/provider'
  const isAdminControlTower =
    profile?.is_super_admin === true ||
    (normalizedRole !== null && adminControlTowerRoles.has(normalizedRole))
  const sharedShortcutCards = isProviderView
    ? controlTowerData.providerShortcuts
    : controlTowerData.sharedShortcuts

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (isProviderView) {
    return (
      <div className="flex flex-col gap-6">
        <section className="rounded-3xl border border-border bg-card px-6 py-7 shadow-soft lg:px-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold text-foreground">Provider quick access</h1>
            <p className="max-w-3xl text-sm text-muted-foreground">
              This shared route stays lightweight for providers. Continue detailed clinical work from the provider workspace.
              {tenant?.name ? ` Viewing ${tenant.name}.` : ''}
            </p>
          </div>

          <div className="mt-6">
            <ShortcutGrid shortcuts={sharedShortcutCards} columnsClassName="grid gap-4 md:grid-cols-2 xl:grid-cols-4" />
          </div>
        </section>
      </div>
    )
  }

  if (!isAdminControlTower) {
    return (
      <div className="flex flex-col gap-6">
        <section className="rounded-3xl border border-border bg-card px-6 py-7 shadow-soft lg:px-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold text-foreground">Shared command center</h1>
            <p className="max-w-3xl text-sm text-muted-foreground">
              Review live hospital flow, asset utilization, and critical commands.
              {tenant?.name ? ` Viewing ${tenant.name}.` : ''}
            </p>
          </div>
        </section>

        <div className="flex flex-col">
          <LivePatientFlow />
          <CriticalResourceMatrix />
          <AdminCommandCenter />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl border border-border bg-card px-6 py-7 shadow-soft lg:px-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold text-foreground">Today&apos;s admin priorities</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            Use the shared dashboard to review decisions, clear exceptions, and hand work to the operational teams that own execution.
            {tenant?.name ? ` Viewing ${tenant.name}.` : ''}
          </p>
        </div>

        <AdminMetricGrid
          metrics={controlTowerData.metrics}
          previewState={controlTowerData.state}
        />
      </section>

      <div className="flex flex-col">
        <LivePatientFlow />
        <CriticalResourceMatrix />
        <AdminCommandCenter />
      </div>
    </div>
  )
}
