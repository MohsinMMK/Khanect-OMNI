"use client";

import type * as React from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardFrame,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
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
  InfoIcon,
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

const chartConfig = {
  invoiced: { label: "Invoiced", color: "var(--chart-1)" },
  paid: { label: "Paid", color: "var(--chart-2)" },
};

export function BillingTab({ data, isLoading }: BillingTabProps) {
  if (isLoading) {
    return <BillingTabSkeleton />;
  }

  if (!data) {
    return (
      <Card>
        <CardPanel>
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No billing data</EmptyTitle>
              <EmptyDescription>
                Unable to load billing information. Please try again later.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardPanel>
      </Card>
    );
  }

  const { totalInvoiced, totalPaid, totalOutstanding, balanceDue, totalGst, invoices, chartData } =
    data;

  return (
    <div className="flex flex-col gap-6 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total Invoiced"
          value={formatCurrency(totalInvoiced)}
          icon={<ReceiptTextIcon className="text-chart-3" />}
        />
        <StatCard
          label="Total Paid"
          value={formatCurrency(totalPaid)}
          icon={<TrendingUpIcon className="text-primary" />}
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(totalOutstanding)}
          icon={<TrendingDownIcon className="text-chart-1" />}
          trend={totalOutstanding > 0 ? "Due" : "Clear"}
          trendType={totalOutstanding > 0 ? "negative" : "positive"}
        />
        <StatCard
          label="Balance Due"
          value={formatCurrency(balanceDue)}
          icon={<WalletIcon className="text-muted-foreground" />}
        />
      </div>

      {/* Chart + GST breakdown */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Billing over time</CardTitle>
          </CardHeader>
          <CardPanel>
            {chartData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-50 w-full">
                <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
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
                  <Bar dataKey="invoiced" fill="var(--color-invoiced)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="paid" fill="var(--color-paid)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>No billing history</EmptyTitle>
                  <EmptyDescription>Chart will appear once invoices are created.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </CardPanel>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">GST Breakdown</CardTitle>
          </CardHeader>
          <CardPanel className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total GST</span>
              <span className="text-lg font-semibold tabular-nums">{formatCurrency(totalGst)}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Subtotal (excl. GST)</span>
              <span className="text-sm font-medium tabular-nums">
                {formatCurrency(Math.max(0, totalInvoiced - totalGst))}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">GST Rate (avg)</span>
              <span className="text-sm font-medium tabular-nums">
                {totalInvoiced > 0 ? `${((totalGst / totalInvoiced) * 100).toFixed(1)}%` : "0%"}
              </span>
            </div>
            <Alert className="mt-auto">
              <InfoIcon />
              <AlertDescription>
                GST is calculated per invoice line item and aggregated here for reference.
              </AlertDescription>
            </Alert>
          </CardPanel>
        </Card>
      </div>

      {/* Invoices table */}
      <CardFrame>
        <CardFrameHeader>
          <CardFrameTitle className="flex items-center gap-2">
            <FileTextIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            Invoices
          </CardFrameTitle>
        </CardFrameHeader>
        {invoices.length > 0 ? (
          <Table variant="card">
            <TableHeader>
              <TableRow>
                <TableHead className="w-35">Invoice #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="text-right">GST</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead className="w-25 text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv: PatientBillingSummaryResult["invoices"][number]) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">{inv.invoice_number}</TableCell>
                  <TableCell>{formatDate(inv.invoice_date)}</TableCell>
                  <TableCell>{formatDate(inv.due_date)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(inv.subtotal)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(inv.tax_amount)}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatCurrency(inv.total_amount)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(inv.amount_paid)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(inv.balance_due)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={getStatusVariant(inv.status)} className="capitalize">
                      {inv.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Card>
            <CardPanel>
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>No invoices yet</EmptyTitle>
                  <EmptyDescription>
                    Invoices will appear here once they are generated for this patient.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </CardPanel>
          </Card>
        )}
      </CardFrame>
    </div>
  );
}

/** A billing total: coss Card header with the label, the amount and the icon as its action. */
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
      <CardHeader>
        <CardDescription className="truncate">{label}</CardDescription>
        <CardTitle className="text-xl font-bold tabular-nums">{value}</CardTitle>
        <CardAction aria-hidden="true">{icon}</CardAction>
      </CardHeader>
      {trend && (
        <CardFooter>
          <p
            className={cn(
              "truncate text-xs",
              trendType === "positive" && "text-primary",
              trendType === "negative" && "text-destructive",
              trendType === "neutral" && "text-muted-foreground",
            )}
          >
            {trend}
          </p>
        </CardFooter>
      )}
    </Card>
  );
}

function BillingTabSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardPanel className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-7 w-32" />
            </CardPanel>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardPanel>
            <Skeleton className="h-50 w-full" />
          </CardPanel>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-28" />
          </CardHeader>
          <CardPanel className="flex flex-col gap-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </CardPanel>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-24" />
        </CardHeader>
        <CardPanel>
          <Skeleton className="h-40 w-full" />
        </CardPanel>
      </Card>
    </div>
  );
}
