import type { ReactNode } from "react";
import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { DataCard, PageHeader, PageSurface } from "@/components/shell/page-kit";

export interface InsuranceTPAColumn<T> {
  key: string;
  label: string;
  render: (item: T) => ReactNode;
  align?: "left" | "right";
}

interface InsuranceTPAWorklistProps<T> {
  title: string;
  description: string;
  rows: T[];
  columns: InsuranceTPAColumn<T>[];
  isLoading: boolean;
  error: Error | null;
  emptyText: string;
}

export function InsuranceTPAWorklist<T>({
  title,
  description,
  rows,
  columns,
  isLoading,
  error,
  emptyText,
}: InsuranceTPAWorklistProps<T>) {
  const stateMessage = isLoading ? (
    <p className="text-muted-foreground text-sm">Loading TPA worklist...</p>
  ) : error ? (
    <div className="flex flex-col gap-1">
      <p className="text-destructive text-sm font-medium">Failed to load TPA worklist.</p>
      <p className="text-muted-foreground text-sm">
        Refresh the page or check backend availability.
      </p>
    </div>
  ) : rows.length === 0 ? (
    <p className="text-muted-foreground text-sm">{emptyText}</p>
  ) : null;

  return (
    <PageSurface>
      <PageHeader eyebrow="Insurance / TPA" title={title} description={description} />

      {stateMessage ? (
        // Loading, error and empty states sit in a panel, outside the min-width table, so the
        // message stays in view and wraps on narrow screens.
        <DataCard>{stateMessage}</DataCard>
      ) : (
        <DataCard layout="table">
          <Table variant="card" className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={column.align === "right" ? "text-right" : undefined}
                  >
                    {column.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow key={getStableRowKey(row, index)}>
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

function getStableRowKey(row: unknown, index: number) {
  if (row && typeof row === "object" && "id" in row && typeof row.id === "string") {
    return row.id;
  }
  return String(index);
}

export function formatInsuranceAmount(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatInsuranceDate(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value));
}

export function StatusPill({ value }: { value: string }) {
  return (
    <Badge variant="secondary" className="capitalize">
      {value.replaceAll("_", " ")}
    </Badge>
  );
}
