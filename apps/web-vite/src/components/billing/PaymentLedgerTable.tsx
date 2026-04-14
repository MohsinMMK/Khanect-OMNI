import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Skeleton } from "@khanect/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@khanect/ui";
import {
  MagnifyingGlass,
  Calendar,
  Download,
  CaretDown,
  ArrowCounterClockwise,
  CurrencyInr,
} from "@phosphor-icons/react";
import type { PaymentLedgerEntry } from "../../lib/server/billing-data";

interface PaymentLedgerTableProps {
  entries: PaymentLedgerEntry[];
  isLoading: boolean;
  onExport?: () => void;
}

const methodLabels: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  upi: "UPI",
  bank_transfer: "Bank Transfer",
  insurance: "Insurance",
  wallet: "Wallet",
  other: "Other",
};

function formatCurrency(paisa: number): string {
  const rupees = paisa / 100;
  return `₹${rupees.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

type DateFilter = "all" | "today" | "week" | "month";

const dateFilterLabel: Record<DateFilter, string> = {
  all: "All time",
  today: "Today",
  week: "This week",
  month: "This month",
};

export function PaymentLedgerTable({
  entries,
  isLoading,
  onExport,
}: PaymentLedgerTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesSearch =
        searchQuery === "" ||
        entry.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.method.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.recorded_by_name?.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      const entryDate = new Date(entry.created_at);
      const now = new Date();

      switch (dateFilter) {
        case "today":
          return entryDate.toDateString() === now.toDateString();
        case "week": {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return entryDate >= weekAgo;
        }
        case "month":
          return (
            entryDate.getMonth() === now.getMonth() &&
            entryDate.getFullYear() === now.getFullYear()
          );
        default:
          return true;
      }
    });
  }, [entries, searchQuery, dateFilter]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="rounded-lg border">
          <div className="h-12 border-b bg-muted/50" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 border-b last:border-0">
              <Skeleton className="h-full w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <CurrencyInr className="size-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">No payment records</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Payment ledger entries will appear here when payments are recorded.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search patient, invoice, method or recorded by..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" className="gap-2">
              <Calendar className="size-4" />
              {dateFilterLabel[dateFilter]}
              <CaretDown className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(Object.keys(dateFilterLabel) as DateFilter[]).map((key) => (
              <DropdownMenuItem key={key} onClick={() => setDateFilter(key)}>
                {dateFilterLabel[key]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="outline" className="gap-2" onClick={onExport}>
          <Download className="size-4" />
          Export
        </Button>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredEntries.length} of {entries.length} entries
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ArrowCounterClockwise className="size-4" />
          <span>Immutable audit trail</span>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-[120px]">DATE</TableHead>
              <TableHead className="w-[100px]">TYPE</TableHead>
              <TableHead className="text-right w-[120px]">AMOUNT</TableHead>
              <TableHead className="w-[110px]">METHOD</TableHead>
              <TableHead className="w-[130px]">INVOICE</TableHead>
              <TableHead>PATIENT</TableHead>
              <TableHead className="w-[140px]">RECORDED BY</TableHead>
              <TableHead className="w-[120px] text-right">BALANCE</TableHead>
              <TableHead className="min-w-[140px]">NOTES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEntries.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="h-32 text-center text-muted-foreground"
                >
                  No ledger entries match your search
                </TableCell>
              </TableRow>
            ) : (
              filteredEntries.map((entry) => (
                <TableRow
                  key={entry.id}
                  className="cursor-pointer"
                >
                  <TableCell className="text-muted-foreground">
                    {formatDate(entry.created_at)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        entry.type === "payment" ? "default" : "destructive"
                      }
                      className="capitalize"
                    >
                      {entry.type}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className={`text-right font-medium tabular-nums ${
                      entry.type === "refund"
                        ? "text-destructive"
                        : "text-foreground"
                    }`}
                  >
                    {formatCurrency(entry.amount)}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
                      {methodLabels[entry.method] || entry.method}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {entry.invoice_number || "—"}
                  </TableCell>
                  <TableCell className="font-medium">
                    {entry.patient_name || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {entry.recorded_by_name || "—"}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatCurrency(entry.running_balance)}
                  </TableCell>
                  <TableCell
                    className="text-muted-foreground truncate max-w-[200px]"
                    title={entry.notes || undefined}
                  >
                    {entry.notes || "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
