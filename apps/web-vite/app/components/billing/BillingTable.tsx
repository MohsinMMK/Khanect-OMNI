import { useState, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { Button, toastManager } from "@khanect/ui";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Frame,
  Skeleton,
} from "@khanect/ui";
import {
  Select,
  SelectPopup,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { CalendarIcon, DownloadIcon, FileTextIcon, SearchIcon, XIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import { ExpandableInvoiceRow, type Invoice } from "./ExpandableInvoiceRow";
import { InvoicePdfButton } from "./InvoicePdfButton";

interface BillingTableProps {
  invoices: Invoice[];
  isLoading: boolean;
  onPaymentClick: (invoice: Invoice) => void;
}

type DateFilter = "all" | "today" | "week" | "month" | "custom";

function isInvoiceNew(createdAt: string): boolean {
  const created = new Date(createdAt);
  const now = new Date();
  const diffHours = (now.getTime() - created.getTime()) / (1000 * 60 * 60);
  return diffHours <= 24;
}

export function BillingTable({ invoices, isLoading, onPaymentClick }: BillingTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("month");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesSearch =
        searchQuery === "" ||
        invoice.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.patient_name.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // Date filtering logic
      const invoiceDate = new Date(invoice.invoice_date);
      const now = new Date();

      switch (dateFilter) {
        case "today":
          return invoiceDate.toDateString() === now.toDateString();
        case "week":
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return invoiceDate >= weekAgo;
        case "month":
          return (
            invoiceDate.getMonth() === now.getMonth() &&
            invoiceDate.getFullYear() === now.getFullYear()
          );
        default:
          return true;
      }
    });
  }, [invoices, searchQuery, dateFilter]);

  const dateFilterLabel: Record<DateFilter, string> = {
    all: "All time",
    today: "Today",
    week: "This week",
    month: "This month",
    custom: "Custom range",
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Frame className="w-full gap-1">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Frame>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileTextIcon />
          </EmptyMedia>
          <EmptyTitle>No billing records</EmptyTitle>
          <EmptyDescription>Billing records will appear here when invoices are created.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search name or reservation ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <InputGroupAddon align="inline-end">
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <XIcon />
              </Button>
            </InputGroupAddon>
          )}
        </InputGroup>

        <Select
          items={dateFilterLabel}
          value={dateFilter}
          onValueChange={(value) => {
            if (value) setDateFilter(value);
          }}
        >
          <SelectTrigger aria-label="Date range" className="min-w-40">
            <CalendarIcon data-icon="inline-start" />
            <SelectValue />
          </SelectTrigger>
          <SelectPopup align="end">
            <SelectGroup>
              {(Object.keys(dateFilterLabel) as DateFilter[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {dateFilterLabel[key]}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectPopup>
        </Select>

        <Button
          variant="outline"
          className="gap-2"
          onClick={() => {
            exportToCsv(
              `invoices-${new Date().toISOString().split("T")[0]}.csv`,
              filteredInvoices.map((inv) => ({
                id: inv.id,
                invoice_number: inv.invoice_number,
                patient_name: inv.patient_name,
                invoice_date: inv.invoice_date,
                total_amount: (inv.total_amount / 100).toFixed(2),
                status: inv.status,
              })),
              [
                { key: "id", label: "ID" },
                { key: "invoice_number", label: "Invoice #" },
                { key: "patient_name", label: "Patient" },
                { key: "invoice_date", label: "Date" },
                { key: "total_amount", label: "Total (₹)" },
                { key: "status", label: "Status" },
              ],
            );
            toastManager.add({
              type: "success",
              title: `Exported ${filteredInvoices.length} invoices`,
            });
          }}
          data-testid="export-invoices-csv"
        >
          <DownloadIcon data-icon="inline-end" />
          Export
        </Button>
      </div>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">
        Showing {filteredInvoices.length} of {invoices.length} invoices
      </p>

      {/* Data Table: coss card table in a Frame (p-table-4) */}
      <Frame className="w-full">
        <Table variant="card">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[140px]">Reservation ID</TableHead>
              <TableHead>Patient name</TableHead>
              <TableHead className="text-center w-[100px]">Bills</TableHead>
              <TableHead className="w-[120px]">Date</TableHead>
              <TableHead className="w-[140px]">Total amount</TableHead>
              <TableHead className="w-[140px]">Payment</TableHead>
              <TableHead className="w-[140px]">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  No invoices match your search
                </TableCell>
              </TableRow>
            ) : (
              filteredInvoices.map((invoice) => (
                <ExpandableInvoiceRow
                  key={invoice.id}
                  invoice={invoice}
                  isExpanded={expandedRows.has(invoice.id)}
                  onToggle={() => toggleRow(invoice.id)}
                  onPaymentClick={onPaymentClick}
                  isNew={isInvoiceNew(invoice.created_at)}
                  pdfButton={
                    <InvoicePdfButton
                      invoice={invoice}
                      variant="ghost"
                      size="icon-xs"
                      className="size-8"
                    />
                  }
                />
              ))
            )}
          </TableBody>
        </Table>
      </Frame>
    </div>
  );
}
