import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { type Patient } from "@khanect/data-layer";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@khanect/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Eye } from "@/components/icons/phosphor";

export interface PatientsTableProps {
  patients: Patient[];
  onView: (patient: Patient) => void;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function fullName(patient: Patient) {
  return `${patient.first_name} ${patient.last_name}`.trim();
}

export function PatientsTable({ patients, onView }: PatientsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "name", desc: false }]);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const columns = React.useMemo<ColumnDef<Patient>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all patients on this page"
            checked={table.getIsAllPageRowsSelected()}
            ref={(element) => {
              if (element) {
                element.indeterminate = table.getIsSomePageRowsSelected();
              }
            }}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select ${fullName(row.original)}`}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      },
      {
        accessorFn: (patient) => fullName(patient),
        id: "name",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Name
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="font-medium text-foreground">{fullName(row.original)}</div>
            <div className="text-xs text-muted-foreground">{row.original.email ?? "No email"}</div>
          </div>
        ),
      },
      {
        accessorKey: "phone",
        header: "Phone",
        cell: ({ row }) => row.original.phone ?? "—",
      },
      {
        accessorKey: "abha_id",
        header: "ABHA ID",
        cell: ({ row }) => row.original.abha_id ?? "—",
      },
      {
        accessorKey: "created_at",
        id: "createdAt",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Created
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => formatDate(row.original.created_at),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView(row.original)}
          >
            <Eye className="mr-1 size-4" />
            View
          </Button>
        ),
      },
    ],
    [onView],
  );

  const table = useReactTable({
    data: patients,
    columns,
    state: {
      sorting,
      rowSelection,
    },
    manualSorting: true,
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
  });

  const desktopRows = table.getRowModel().rows;
  const shouldVirtualize = desktopRows.length > 24;
  const rowVirtualizer = useVirtualizer({
    count: desktopRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 84,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  return (
    <div className="space-y-4">
      <div className="hidden md:block">
        <div
          ref={scrollRef}
          className="max-h-[72vh] overflow-auto rounded-2xl border bg-card shadow-sm"
        >
          <Table>
            <TableHeader className="sticky top-0 z-20 bg-background/95 backdrop-blur">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="whitespace-nowrap">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody
              className="relative"
              style={
                shouldVirtualize
                  ? { display: "block", height: rowVirtualizer.getTotalSize() }
                  : undefined
              }
            >
              {desktopRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No patients found
                  </TableCell>
                </TableRow>
              ) : shouldVirtualize ? (
                rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = desktopRows[virtualRow.index];
                  return (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() ? "selected" : undefined}
                      className="absolute left-0 right-0 border-b bg-background/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50"
                      style={{ transform: `translateY(${virtualRow.start}px)` }}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="whitespace-nowrap">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })
              ) : (
                desktopRows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    className="transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {patients.length === 0 ? (
          <div className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">
            No patients found
          </div>
        ) : (
          patients.map((patient) => {
            const expanded = expandedId === patient.id;
            return (
              <Card
                key={patient.id}
                className={cn(
                  "overflow-hidden border border-border/70 shadow-sm transition-all duration-300",
                  expanded && "ring-1 ring-primary/20",
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(expanded ? null : patient.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle>{fullName(patient)}</CardTitle>
                      <CardDescription className="truncate">
                        {patient.email ?? "No email on file"}
                      </CardDescription>
                    </div>
                    <input
                      type="checkbox"
                      aria-label={`Select ${fullName(patient)}`}
                      checked={!!rowSelection[patient.id]}
                      onChange={(event) =>
                        setRowSelection((current) => ({
                          ...current,
                          [patient.id]: event.target.checked,
                        }))
                      }
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Phone
                      </div>
                      <div>{patient.phone ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        ABHA
                      </div>
                      <div>{patient.abha_id ?? "—"}</div>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "grid overflow-hidden transition-all duration-300 ease-out",
                      expanded
                        ? "mt-4 grid-rows-[1fr] opacity-100"
                        : "mt-0 grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="min-h-0 space-y-2 text-sm text-muted-foreground">
                      <div>Created {formatDate(patient.created_at)}</div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onView(patient)}
                      >
                        <Eye className="mr-1 size-4" />
                        Open patient
                      </Button>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">
                    {patient.abha_id ? `ABHA ${patient.abha_id}` : "No ABHA ID"}
                  </span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto px-0 text-xs"
                    onClick={() => setExpandedId(expanded ? null : patient.id)}
                  >
                    {expanded ? "Collapse" : "Expand"}
                  </Button>
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
