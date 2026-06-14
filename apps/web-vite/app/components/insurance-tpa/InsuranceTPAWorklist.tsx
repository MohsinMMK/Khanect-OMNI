import type { ReactNode } from "react";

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
    <main className="flex flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground text-sm font-medium">Insurance / TPA</p>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-muted-foreground max-w-3xl text-sm">{description}</p>
        </div>
      </header>

      <section className="border-border bg-card overflow-hidden rounded-3xl border">
        {isLoading ? (
          <div className="text-muted-foreground p-6 text-sm">Loading TPA worklist...</div>
        ) : error ? (
          <div className="p-6">
            <p className="text-destructive text-sm font-medium">Failed to load TPA worklist.</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Refresh the page or check backend availability.
            </p>
          </div>
        ) : rows.length === 0 ? (
          <div className="text-muted-foreground p-6 text-sm">{emptyText}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className={`px-4 py-3 font-medium ${
                        column.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {rows.map((row, index) => (
                  <tr key={getStableRowKey(row, index)} className="hover:bg-muted/30">
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`px-4 py-3 align-top ${
                          column.align === "right" ? "text-right" : "text-left"
                        }`}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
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
    <span className="bg-muted text-foreground inline-flex rounded-full px-2.5 py-1 text-xs font-medium">
      {value.replaceAll("_", " ")}
    </span>
  );
}
