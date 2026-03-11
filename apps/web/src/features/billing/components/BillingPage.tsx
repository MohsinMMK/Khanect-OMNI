"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  CreditCardIcon,
  TrendingDown,
  TrendingUp,
  Search,
  Calendar,
  Download,
  Printer,
  ChevronsUpDownIcon,
} from "@/components/icons/phosphor"
import { cn } from "@/lib/utils"

/* ── Types ── */

interface Bill {
  id: string
  isNew?: boolean
  patientName: string
  reservationNumber: string
  reservationDate: string
  totalAmount: string
}

interface Payment {
  id: string
  patientName: string
  method: string
  paidDate: string
  amount: string
  status: "completed" | "pending" | "failed"
}

/* ── Mock Data ── */

const bills: Bill[] = [
  { id: "#BL1244", isNew: true, patientName: "Arjun Menon", reservationNumber: "#RSV001", reservationDate: "23/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1243", patientName: "Priya Nair", reservationNumber: "#RSV002", reservationDate: "23/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1242", patientName: "Vikram Sharma", reservationNumber: "#RSV003", reservationDate: "23/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1241", patientName: "Fatima Khan", reservationNumber: "#RSV004", reservationDate: "23/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1240", patientName: "Suresh Patel", reservationNumber: "#RSV005", reservationDate: "23/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1239", patientName: "Lakshmi Iyer", reservationNumber: "#RSV006", reservationDate: "23/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1238", patientName: "Rajesh Gupta", reservationNumber: "#RSV007", reservationDate: "22/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1237", patientName: "Ananya Reddy", reservationNumber: "#RSV008", reservationDate: "22/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1236", patientName: "Deepak Rao", reservationNumber: "#RSV009", reservationDate: "22/05/2026", totalAmount: "₹2,311" },
  { id: "#BL1235", patientName: "Kavitha Devi", reservationNumber: "#RSV010", reservationDate: "22/05/2026", totalAmount: "₹2,311" },
]

const payments: Payment[] = [
  { id: "#PAY501", patientName: "Arjun Menon", method: "UPI", paidDate: "23/05/2026", amount: "₹2,311", status: "completed" },
  { id: "#PAY500", patientName: "Priya Nair", method: "Card", paidDate: "23/05/2026", amount: "₹2,311", status: "completed" },
  { id: "#PAY499", patientName: "Vikram Sharma", method: "Cash", paidDate: "23/05/2026", amount: "₹2,311", status: "completed" },
  { id: "#PAY498", patientName: "Fatima Khan", method: "UPI", paidDate: "22/05/2026", amount: "₹1,850", status: "pending" },
  { id: "#PAY497", patientName: "Suresh Patel", method: "Card", paidDate: "22/05/2026", amount: "₹3,200", status: "completed" },
  { id: "#PAY496", patientName: "Rajesh Gupta", method: "Insurance", paidDate: "21/05/2026", amount: "₹5,400", status: "failed" },
]

/* ── Helpers ── */

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

/* ── Sub-components ── */

function RevenueStat({
  title,
  amount,
  change,
  icon: Icon,
}: {
  title: string
  amount: string
  change: string
  icon: typeof CreditCardIcon
}) {
  const isNegative = change.startsWith("-")
  return (
    <Card className="flex-1">
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Icon className="size-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-foreground">{amount}</span>
            <span
              className={cn(
                "flex items-center gap-0.5 text-xs font-medium",
                isNegative ? "text-destructive" : "text-chart-2"
              )}
            >
              {isNegative ? (
                <TrendingDown className="size-3" />
              ) : (
                <TrendingUp className="size-3" />
              )}
              {change}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function BillTableToolbar() {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="relative max-w-xs flex-1">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search name or reservation ID..."
          className="h-8 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          <Calendar className="size-4" />
          1 Jan 2026 - 30 Jan 2026
        </Button>
        <Button size="sm">
          <Download className="size-4" />
          Export
        </Button>
      </div>
    </div>
  )
}

function BillsTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-10">
            <input
              type="checkbox"
              className="size-4 rounded border-border accent-primary"
            />
          </TableHead>
          <TableHead>
            <button className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Bill ID
              <ChevronsUpDownIcon className="size-3.5" />
            </button>
          </TableHead>
          <TableHead>
            <button className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Patient Name
              <ChevronsUpDownIcon className="size-3.5" />
            </button>
          </TableHead>
          <TableHead>
            <button className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Reservation Number
              <ChevronsUpDownIcon className="size-3.5" />
            </button>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Reservation Date
            </span>
          </TableHead>
          <TableHead>
            <button className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Amount
              <ChevronsUpDownIcon className="size-3.5" />
            </button>
          </TableHead>
          <TableHead className="w-20" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {bills.map((bill) => (
          <TableRow key={bill.id + bill.patientName}>
            <TableCell className="w-10">
              <input
                type="checkbox"
                className="size-4 rounded border-border accent-primary"
              />
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {bill.id}
                </span>
                {bill.isNew && (
                  <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                    New
                  </span>
                )}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(bill.patientName)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-primary">
                  {bill.patientName}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-sm text-foreground/70">
              {bill.reservationNumber}
            </TableCell>
            <TableCell className="text-sm text-foreground/70">
              {bill.reservationDate}
            </TableCell>
            <TableCell className="text-sm font-medium text-foreground">
              {bill.totalAmount}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon-xs">
                  <Download className="size-4 text-muted-foreground" />
                </Button>
                <Button variant="ghost" size="icon-xs">
                  <Printer className="size-4 text-muted-foreground" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function PaymentsTable() {
  const statusStyles: Record<string, string> = {
    completed: "bg-chart-2/15 text-chart-2",
    pending: "bg-warning/15 text-warning-foreground",
    failed: "bg-destructive/15 text-destructive",
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-10">
            <input
              type="checkbox"
              className="size-4 rounded border-border accent-primary"
            />
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Payment ID
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Patient Name
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Method
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Paid Date
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Amount
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments.map((payment) => (
          <TableRow key={payment.id}>
            <TableCell className="w-10">
              <input
                type="checkbox"
                className="size-4 rounded border-border accent-primary"
              />
            </TableCell>
            <TableCell className="text-sm font-medium text-foreground">
              {payment.id}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(payment.patientName)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-primary">
                  {payment.patientName}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-sm text-foreground/70">
              {payment.method}
            </TableCell>
            <TableCell className="text-sm text-foreground/70">
              {payment.paidDate}
            </TableCell>
            <TableCell className="text-sm font-medium text-foreground">
              {payment.amount}
            </TableCell>
            <TableCell>
              <span
                className={cn(
                  "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize",
                  statusStyles[payment.status]
                )}
              >
                {payment.status}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/* ── Main Component ── */

export function BillingPage() {
  return (
    <div className="flex flex-col gap-6">
      {/* Stat cards */}
      <div className="flex gap-4">
        <RevenueStat
          title="Revenue this month"
          amount="₹1,54,000"
          change="-₹43,000"
          icon={CreditCardIcon}
        />
        <RevenueStat
          title="Profit this month"
          amount="₹1,54,000"
          change="-₹43,000"
          icon={CreditCardIcon}
        />
      </div>

      {/* Tabs + table */}
      <Tabs defaultValue="bill">
        <TabsList variant="line" className="mb-6">
          <TabsTrigger value="bill">Bill</TabsTrigger>
          <TabsTrigger value="payments">Payment Received</TabsTrigger>
        </TabsList>

        <TabsContent value="bill">
          <BillTableToolbar />
          <BillsTable />
        </TabsContent>
        <TabsContent value="payments">
          <BillTableToolbar />
          <PaymentsTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}
