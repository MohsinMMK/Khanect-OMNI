import { Plus } from 'lucide-react'

import { ActiveLinksCard, KpiCard, LinkGuardSidebar } from '@/features/linkguard/components'
import type { LinkguardLink, LinkguardMetric } from '@/features/linkguard/components/types'

const metrics: LinkguardMetric[] = [
  {
    title: 'Total Clicks',
    value: '32,142',
    series: [26, 34, 31, 52, 48, 59, 47, 41, 52, 46, 56, 51, 45, 48, 44, 54, 49, 61],
  },
  {
    title: 'New Leads',
    value: '4,121',
    series: [18, 29, 25, 43, 47, 50, 42, 44, 39, 46, 52, 45, 43, 41, 44, 40, 48, 57],
  },
]

const links: LinkguardLink[] = [
  {
    shortUrl: 'linkguard.co/t7p5Wgr',
    targetUrl: 'https://kolejain.com',
    date: '2026-01-03',
    clicks: 27,
  },
  {
    shortUrl: 'linkguard.co/KLB909b',
    targetUrl: 'https://apple.com',
    date: '2026-01-03',
    clicks: 14,
  },
]

export default function LinkguardPage() {
  return (
    <div className="min-h-screen bg-sidebar text-sidebar-foreground">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[256px_1fr]">
        <LinkGuardSidebar />

        <main className="px-6 pb-8 pt-7 lg:px-10">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-4xl font-semibold leading-none tracking-tight text-sidebar-foreground md:text-[40px]">
              Links
            </h1>
            <button
              className="inline-flex items-center gap-2 rounded-[10px] border border-sidebar-border bg-sidebar-accent px-4 py-2 text-[13px] font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/80"
              type="button"
            >
              <Plus className="h-4 w-4" />
              Create New Link
            </button>
          </header>

          <section className="mt-5 grid gap-3 xl:grid-cols-2">
            {metrics.map((metric) => (
              <KpiCard key={metric.title} metric={metric} />
            ))}
          </section>

          <div className="mt-6">
            <ActiveLinksCard links={links} />
          </div>
        </main>
      </div>
    </div>
  )
}
