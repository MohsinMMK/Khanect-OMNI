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

export interface SupplyChainColumn<T> {
  key: string;
  label: string;
  render: (item: T) => ReactNode;
  align?: "left" | "right";
}

interface SupplyChainWorklistProps<T> {
  title: string;
  description: string;
  rows: T[];
  columns: SupplyChainColumn<T>[];
  isLoading: boolean;
  error: Error | null;
  emptyText: string;
}

export function SupplyChainWorklist<T>({
  title,
  description,
  rows,
  columns,
  isLoading,
  error,
  emptyText,
}: SupplyChainWorklistProps<T>) {
  return (
    <PageSurface>
      <PageHeader eyebrow="Supply chain" title={title} description={description} />

      <DataCard contentClassName="px-0">
        {isLoading ? (
          <div className="text-muted-foreground px-6 py-6 text-sm">
            Loading supply-chain worklist...
          </div>
        ) : error ? (
          <div className="px-6 py-6">
            <p className="text-destructive text-sm font-medium">
              Failed to load supply-chain worklist.
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              Refresh the page or check backend availability.
            </p>
          </div>
        ) : rows.length === 0 ? (
          <div className="text-muted-foreground px-6 py-6 text-sm">{emptyText}</div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[760px]">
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
                        className={
                          column.align === "right" ? "text-right align-top" : "align-top"
                        }
                      >
                        {column.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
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

export function formatSupplyAmount(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatSupplyDate(value?: string) {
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
