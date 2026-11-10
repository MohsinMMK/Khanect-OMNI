"use client";

import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Separator,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  FileTextIcon,
  ReceiptTextIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  WalletIcon,
} from "lucide-react";
import { cn } from "@khanect/ui";
import type { PatientBillingSummaryResult } from "../../../lib/server/view-types";

interface BillingTabProps {
  data?: PatientBillingSummaryResult | null;
  isLoading?: boolean;
}

function formatCurrency(amount: number): string {
  const rupees = amount / 100;
  return `₹${rupees.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "paid":
      return "default";
    case "overdue":
      return "destructive";
    case "cancelled":
    case "refunded":
      return "outline";
    case "partial":
      return "secondary";
    default:
      return "secondary";
  }
}

export function BillingTab({ data, isLoading }: BillingTabProps) {
  if (isLoading) {
    return <BillingTabSkeleton />;
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="py-12">
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No billing data</EmptyTitle>
            </EmptyHeader>
            <EmptyDescription>
              Unable to load billing information. Please try again later.
            </EmptyDescription>
          </Empty>
        </CardContent>
      </Card>
    );
  }

  const { totalInvoiced, totalPaid, totalOutstanding, balanceDue, totalGst, invoices, chartData } =
    data;

  const chartConfig = {
    invoiced: { label: "Invoiced", color: "hsl(var(--chart-1))" },
    paid: { label: "Paid", color: "hsl(var(--chart-2))" },
  };

  return (
    <div className="flex flex-col gap-6 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total Invoiced"
          value={formatCurrency(totalInvoiced)}
          icon={<ReceiptTextIcon className="size-5 text-chart-3" />}
        />
        <StatCard
          label="Total Paid"
          value={formatCurrency(totalPaid)}
          icon={<TrendingUpIcon className="size-5 text-primary" />}
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(totalOutstanding)}
          icon={<TrendingDownIcon className="size-5 text-chart-1" />}
          trend={totalOutstanding > 0 ? "Due" : "Clear"}
          trendType={totalOutstanding > 0 ? "negative" : "positive"}
        />
        <StatCard
          label="Balance Due"
          value={formatCurrency(balanceDue)}
          icon={<WalletIcon className="size-5 text-muted-foreground" />}
        />
      </div>

      {/* Chart + GST breakdown */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Billing over time</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[200px] w-full">
                <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    width={40}
                    tickFormatter={(v: number) =>
                      `₹${(v / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
                    }
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value, name) => [
                          formatCurrency(typeof value === "number" ? value : 0),
                          String(name),
                        ]}
                      />
                    }
                  />
                  <Bar dataKey="invoiced" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="paid" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>No billing history</EmptyTitle>
                </EmptyHeader>
                <EmptyDescription>Chart will appear once invoices are created.</EmptyDescription>
              </Empty>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">GST Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total GST</span>
              <span className="text-lg font-semibold">{formatCurrency(totalGst)}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Subtotal (excl. GST)</span>
              <span className="text-sm font-medium">
                {formatCurrency(Math.max(0, totalInvoiced - totalGst))}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">GST Rate (avg)</span>
              <span className="text-sm font-medium">
                {totalInvoiced > 0 ? `${((totalGst / totalInvoiced) * 100).toFixed(1)}%` : "0%"}
              </span>
            </div>
            <div className="mt-auto rounded-3xl bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">
                GST is calculated per invoice line item and aggregated here for reference.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invoices table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileTextIcon className="size-4 text-muted-foreground" />
            Invoices
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length > 0 ? (
            <div className="rounded-3xl border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="w-[140px]">Invoice #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="text-right">GST</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead className="w-[100px] text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((inv: PatientBillingSummaryResult["invoices"][number]) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">{inv.invoice_number}</TableCell>
                      <TableCell>{formatDate(inv.invoice_date)}</TableCell>
                      <TableCell>{formatDate(inv.due_date)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(inv.subtotal)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(inv.tax_amount)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(inv.total_amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(inv.amount_paid)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(inv.balance_due)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={getStatusVariant(inv.status)}
                          className="text-xs capitalize"
                        >
                          {inv.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No invoices yet</EmptyTitle>
              </EmptyHeader>
              <EmptyDescription>
                Invoices will appear here once they are generated for this patient.
              </EmptyDescription>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  trend,
  trendType,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  trendType?: "positive" | "negative" | "neutral";
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground truncate">{label}</p>
            <p className="text-xl font-bold leading-tight mt-0.5">{value}</p>
            {trend && (
              <p
                className={cn(
                  "text-xs mt-0.5 truncate",
                  trendType === "positive" && "text-primary",
                  trendType === "negative" && "text-destructive",
                  trendType === "neutral" && "text-muted-foreground",
                )}
              >
                {trend}
              </p>
            )}
          </div>
          <div className="shrink-0 mt-0.5">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function BillingTabSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-7 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[200px] w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <Skeleton className="h-5 w-28" />
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader className="pb-2">
          <Skeleton className="h-5 w-24" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
