import type { ReactNode } from "react";
import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { DataCard, PageHeader, PageSurface } from "@/components/shell/page-kit";
import { IST_TIME_ZONE } from "@/components/schedule/schedule-utils";

/**
 * Shared operations worklist (facilities, insurance/TPA, platform, supply chain): a page header and
 * a coss card table (CardFrame + Table variant="card", as on the coss members page). Loading, error
 * and empty states sit in a DataCard panel outside the min-width table, so they wrap on any screen.
 * Each area exports a preset that fixes `eyebrow` and `subject`.
 */
export interface OperationsColumn<T> {
  key: string;
  label: string;
  render: (item: T) => ReactNode;
  align?: "left" | "right";
}

export interface OperationsWorklistProps<T> {
  /** Area label above the title, e.g. "Supply chain". */
  eyebrow: string;
  /** What is loading, in messages: "Loading {subject}...", "Failed to load {subject}.". */
  subject: string;
  title: string;
  description: string;
  rows: T[];
  columns: OperationsColumn<T>[];
  isLoading: boolean;
  error: Error | null;
  emptyText: string;
}

export function OperationsWorklist<T>({
  eyebrow,
  subject,
  title,
  description,
  rows,
  columns,
  isLoading,
  error,
  emptyText,
}: OperationsWorklistProps<T>) {
  const stateMessage = isLoading ? (
    <p className="text-sm text-muted-foreground">Loading {subject}...</p>
  ) : error ? (
    // SafeMessage: the raw error is never shown.
    <div className="flex flex-col gap-1">
      <p className="text-sm font-medium text-destructive">Failed to load {subject}.</p>
      <p className="text-sm text-muted-foreground">Refresh the page or check backend availability.</p>
    </div>
  ) : rows.length === 0 ? (
    <p className="text-sm text-muted-foreground">{emptyText}</p>
  ) : null;

  return (
    <PageSurface>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />

      {stateMessage ? (
        <DataCard>{stateMessage}</DataCard>
      ) : (
        <DataCard layout="table">
          <Table variant="card" className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.key} className={column.align === "right" ? "text-right" : undefined}>
                    {column.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow key={stableRowKey(row, index)}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={column.align === "right" ? "text-right align-top" : "align-top"}
                    >
                      {column.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataCard>
      )}
    </PageSurface>
  );
}

function stableRowKey(row: unknown, index: number) {
  if (row && typeof row === "object" && "id" in row && typeof row.id === "string") return row.id;
  return String(index);
}

/** A status value as a neutral Badge ("awaiting_pickup" → "awaiting pickup"). */
export function StatusPill({ value }: { value: string }) {
  return (
    <Badge variant="secondary" className="capitalize">
      {value.replaceAll("_", " ")}
    </Badge>
  );
}

/*
 * Dates are formatted in the hospitals' zone (IST), not the machine's: the server renders these
 * pages in UTC and the browser hydrates them in its own zone, so a zone-less format can disagree.
 */
const OPERATIONS_DATE = new Intl.DateTimeFormat("en-IN", { timeZone: IST_TIME_ZONE, dateStyle: "medium" });
const OPERATIONS_DATE_TIME = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIME_ZONE,
  dateStyle: "medium",
  timeStyle: "short",
});

/** Medium date in en-IN (IST), or "-" when missing. */
export function formatOperationsDate(value?: string) {
  if (!value) return "-";
  return OPERATIONS_DATE.format(new Date(value));
}

/** Medium date and short time in en-IN (IST), or "-" when missing. */
export function formatOperationsDateTime(value?: string) {
  if (!value) return "-";
  return OPERATIONS_DATE_TIME.format(new Date(value));
}

/** Whole-rupee amount in en-IN grouping, e.g. ₹1,25,000. */
export function formatOperationsInr(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    amount,
  );
}
