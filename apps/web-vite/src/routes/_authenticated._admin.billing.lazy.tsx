import { createLazyFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@khanect/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@khanect/ui";
import { StatsCards } from "../components/billing/StatsCards";
import { BillingTable } from "../components/billing/BillingTable";
import { PaymentSheet } from "../components/billing/PaymentSheet";
import type { Invoice } from "../components/billing/ExpandableInvoiceRow";
import {
  billingListQueryOptions,
  billingKeys,
  recordPaymentServerFn,
  paymentLedgerQueryOptions,
} from "../lib/server-fns/billing";
import { PaymentLedgerTable } from "../components/billing/PaymentLedgerTable";

export const Route = createLazyFileRoute("/_authenticated/_admin/billing")({
  component: BillingPage,
});

function BillingPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    ...billingListQueryOptions,
    enabled: typeof window !== "undefined",
  });

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isPaymentSheetOpen, setIsPaymentSheetOpen] = useState(false);

  const handlePaymentClick = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsPaymentSheetOpen(true);
  };

  const handlePaymentComplete = async (amount: number, method: string) => {
    if (!selectedInvoice) return;

    try {
      const result = await recordPaymentServerFn({
        data: {
          invoiceId: selectedInvoice.id,
          amount,
          method,
        },
      });

      if (result.success) {
        // Invalidate and refetch billing data
        queryClient.invalidateQueries({ queryKey: billingKeys.list() });
      }
    } catch (err) {
      console.error("Payment failed:", err);
    }
  };

  // Default empty summary
  const summary = data?.summary || {
    totalRevenue: 0,
    revenueChange: 0,
    totalProfit: 0,
    profitChange: 0,
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sales</h1>
        <p className="mt-1 text-muted-foreground">
          Manage invoices and payments
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            Failed to load billing data. Please try again.
          </AlertDescription>
        </Alert>
      )}

      {/* Warning Alert */}
      {data?.warning && (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <StatsCards
        revenue={summary.totalRevenue / 100}
        revenueChange={summary.revenueChange / 100}
        profit={summary.totalProfit / 100}
        profitChange={summary.profitChange / 100}
      />

      {/* Tabs */}
      <Tabs defaultValue="bills" className="w-full">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="bills" className="flex-1 sm:flex-none">
            Bill
          </TabsTrigger>
          <TabsTrigger value="payments" className="flex-1 sm:flex-none">
            Payment Received
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bills" className="mt-6">
          <BillingTable
            invoices={data?.invoices || []}
            isLoading={isLoading}
            onPaymentClick={handlePaymentClick}
          />
        </TabsContent>

        <TabsContent value="payments" className="mt-6">
          <PaymentLedgerTab />
        </TabsContent>
      </Tabs>

      {/* Payment Sheet */}
      <PaymentSheet
        invoice={selectedInvoice}
        isOpen={isPaymentSheetOpen}
        onClose={() => {
          setIsPaymentSheetOpen(false);
          setSelectedInvoice(null);
        }}
        onPaymentComplete={handlePaymentComplete}
      />
    </div>
  );
}

function PaymentLedgerTab() {
  const { data, isLoading, error } = useQuery({
    ...paymentLedgerQueryOptions(1, 100),
    enabled: typeof window !== "undefined",
  });

  const handleExport = () => {
    // Placeholder: can be wired to ExportBillingReport endpoint
    console.log("Export payment ledger requested");
    window.open("/billing/reports/export?from_date=2024-01-01&to_date=2024-12-31&format=xlsx", "_blank");
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">Failed to load payment ledger.</p>
      </div>
    );
  }

  return (
    <PaymentLedgerTable
      entries={data?.entries || []}
      isLoading={isLoading}
      onExport={handleExport}
    />
  );
}
