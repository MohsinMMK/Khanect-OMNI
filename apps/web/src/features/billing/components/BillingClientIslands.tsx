'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

export const BillingRevenueDonutPanel = dynamic(
  async () => (await import('./RevenueDonut')).RevenueDonut,
  {
    loading: () => <BillingChartFallback />,
    ssr: false,
  },
)

export const BillingInvoiceTablePanel = dynamic(
  async () => (await import('./InvoiceTable')).InvoiceTable,
  {
    loading: () => <BillingInvoiceTableFallback />,
    ssr: false,
  },
)

function BillingChartFallback() {
  return (
    <div className="rounded-2xl bg-card p-5">
      <div className="mb-2 flex items-center justify-between">
        <Skeleton className="h-4 w-28 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="mx-auto mt-4 h-[200px] w-[200px] rounded-full">
        <Skeleton className="h-full w-full rounded-full" />
      </div>
      <div className="mt-4 flex justify-center gap-3">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="h-3 w-20 rounded-full" />
      </div>
    </div>
  )
}

function BillingInvoiceTableFallback() {
  return (
    <div className="rounded-2xl bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-4 w-20 rounded-full" />
        <div className="flex gap-1">
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-24 rounded-full" />
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  )
}
