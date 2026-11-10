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
  return (
    <PageSurface>
      <PageHeader eyebrow="Insurance / TPA" title={title} description={description} />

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
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Loading TPA worklist...
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <p className="text-destructive text-sm font-medium">
                      Failed to load TPA worklist.
                    </p>
                    <p className="text-muted-foreground text-sm">
                      Refresh the page or check backend availability.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  {emptyText}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => (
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
              ))
            )}
          </TableBody>
        </Table>
      </DataCard>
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
