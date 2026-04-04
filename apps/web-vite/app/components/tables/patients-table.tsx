import * as React from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { type Patient, type PatientListInput, patientsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@khanect/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { Alert, AlertDescription } from "@khanect/ui";
import { buttonVariants, Button } from "@khanect/ui";
import { Input } from "@khanect/ui";

const webRuntime = createWebRuntime();
const DEFAULT_PAGE_SIZE = 25;

type PatientsTablePersona = "admin" | "provider";

export interface PatientsTableProps {
  persona: PatientsTablePersona;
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

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

export function PatientsTable({ persona }: PatientsTableProps) {
  const [search, setSearch] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "name", desc: false }]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const input = React.useMemo<PatientListInput>(() => {
    const sort = sorting[0];
    return {
      search: search.trim() || undefined,
      sortBy: (sort?.id as PatientListInput["sortBy"]) ?? "name",
      sortDirection: sort?.desc ? "desc" : "asc",
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    };
  }, [pagination.pageIndex, pagination.pageSize, search, sorting]);

  const { data } = useSuspenseQuery(patientsListQueryOptions(webRuntime, input));
  const rows = data.patients;

  React.useEffect(() => {
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  }, [search, sorting]);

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
          <Link
            to={persona === "admin" ? "/patients/$id" : "/provider/patients/$id"}
            params={{ id: row.original.id } as any}
            search={{} as any}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View
          </Link>
        ),
      },
    ],
    [persona],
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: {
      sorting,
      pagination,
      rowSelection,
    },
    manualSorting: true,
    manualPagination: true,
    enableRowSelection: true,
    pageCount: Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize)),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    onSortingChange: (updater) => setSorting((current) => resolveUpdater(updater, current)),
    onPaginationChange: (updater) => setPagination((current) => resolveUpdater(updater, current)),
    onRowSelectionChange: (updater) =>
      setRowSelection((current) => resolveUpdater(updater, current)),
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
      <div className="flex flex-col gap-3 rounded-2xl border bg-card/90 p-4 shadow-sm md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Patients
          </p>
          <h2 className="text-2xl font-semibold tracking-tight">Patient directory</h2>
          <p className="text-sm text-muted-foreground">
            Search, sort, and review patients with a compact mobile fallback.
          </p>
        </div>
        <div className="flex flex-col gap-3 md:min-w-[26rem] md:flex-row md:items-center">
          <Input
            aria-label="Search patients"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, phone, ABHA"
            className="md:flex-1"
          />
          {persona === "admin" ? (
            <Link
              to="/patients/new"
              search={{} as any}
              className={buttonVariants({ size: "default" })}
            >
              New Patient
            </Link>
          ) : (
            <div className="inline-flex h-10 items-center rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground">
              Read only
            </div>
          )}
        </div>
      </div>

      {data.warning ? (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{data.pageInfo.total} total patients</span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setPagination((current) => ({
                ...current,
                pageIndex: Math.max(0, current.pageIndex - 1),
              }))
            }
            disabled={pagination.pageIndex === 0}
          >
            Previous
          </Button>
          <span className="min-w-24 text-center">
            Page {pagination.pageIndex + 1} of{" "}
            {Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize))}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setPagination((current) => ({
                ...current,
                pageIndex: current.pageIndex + 1,
              }))
            }
            disabled={!data.pageInfo.hasMore}
          >
            Next
          </Button>
        </div>
      </div>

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

      <div className="space-y-3 md:hidden">
        {rows.length === 0 ? (
          <div className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">
            No patients found
          </div>
        ) : (
          rows.map((patient) => {
            const expanded = expandedId === patient.id;
            return (
              <Card
                key={patient.id}
                size="sm"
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
                      <Link
                        to={persona === "admin" ? "/patients/$id" : "/provider/patients/$id"}
                        params={{ id: patient.id } as any}
                        search={{} as any}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Open patient
                      </Link>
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
