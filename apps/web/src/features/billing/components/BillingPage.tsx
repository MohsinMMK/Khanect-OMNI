import { BillingStatCard } from './BillingStatCard'
import { WaitingBills } from './WaitingBills'
import { LatestTransactions } from './LatestTransactions'
import {
  BillingInvoiceTablePanel,
  BillingRevenueDonutPanel,
} from './BillingClientIslands'
import { ArrowDownLeft, ArrowUpRight, ShieldOff } from '@/components/icons/phosphor'

export function BillingPage() {
  return (
    <div className="py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Your patients billing & invoices</h1>
        <p className="text-sm text-foreground/50 mt-1">Overview of payments and transactions</p>
      </div>

      <div className="flex gap-5">
        {/* Left column */}
        <div className="w-[38%] flex flex-col gap-4">
          <BillingRevenueDonutPanel />
          <BillingStatCard
            title="Payments received"
            amount="$14,568"
            trend={13}
            subtitle="vs last week"
            bgColor="bg-accent-pink"
            icon={ArrowDownLeft}
          />
          <BillingStatCard
            title="Payments requested"
            amount="$6,234"
            trend={-6}
            subtitle="vs last week"
            bgColor="bg-accent-green"
            icon={ArrowUpRight}
          />
          <BillingStatCard
            title="Non insurance payments"
            amount="$3,786"
            trend={-17}
            subtitle="vs last week"
            bgColor="bg-accent-sage"
            icon={ShieldOff}
          />
        </div>

        {/* Right column */}
        <div className="flex-1 flex flex-col gap-5">
          <WaitingBills />
          <LatestTransactions />
          <BillingInvoiceTablePanel />
        </div>
      </div>
    </div>
  )
}
