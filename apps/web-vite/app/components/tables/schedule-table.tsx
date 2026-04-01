import * as React from "react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type ScheduleEvent,
  type ScheduleWindowInput,
  scheduleFormOptionsQueryOptions,
  scheduleWindowQueryOptions,
  useTenantSessionQuery,
} from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@khanect/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { cn } from "@khanect/ui";

const webRuntime = createWebRuntime();
const DEFAULT_PAGE_SIZE = 50;

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

function getTodayWindow() {
  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(now);
  dayEnd.setHours(23, 59, 59, 999);
  return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusTone(status: ScheduleEvent["status"]) {
  switch (status) {
    case "confirmed":
      return "bg-emerald-100 text-emerald-800";
    case "completed":
      return "bg-slate-100 text-slate-800";
    case "cancelled":
      return "bg-rose-100 text-rose-800";
    case "no_show":
      return "bg-amber-100 text-amber-800";
    default:
      return "bg-sky-100 text-sky-800";
  }
}

export function ScheduleTable() {
  const [search, setSearch] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "scheduledAt", desc: false }]);
  const [statusFilter, setStatusFilter] = React.useState<ScheduleEvent["status"] | "all">("all");
  const [providerFilter, setProviderFilter] = React.useState("");
  const [patientFilter, setPatientFilter] = React.useState("");
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";
  const formOptionsQuery = useQuery({
    ...scheduleFormOptionsQueryOptions(webRuntime, tenantId),
    enabled: Boolean(tenantId),
  });

  const input = React.useMemo<ScheduleWindowInput>(() => {
    const sort = sorting[0];
    return {
      ...getTodayWindow(),
      search: search.trim() || undefined,
      status: statusFilter === "all" ? undefined : [statusFilter],
      providerId: providerFilter.trim() || undefined,
      patientId: patientFilter.trim() || undefined,
      sortBy: (sort?.id as ScheduleWindowInput["sortBy"]) ?? "scheduledAt",
      sortDirection: sort?.desc ? "desc" : "asc",
      limit: DEFAULT_PAGE_SIZE,
      offset: 0,
    };
  }, [patientFilter, providerFilter, search, sorting, statusFilter]);

  const { data } = useSuspenseQuery(scheduleWindowQueryOptions(webRuntime, input));
  const rows = data.events;

  const displayPatient = React.useCallback(
    (event: ScheduleEvent) => {
      const match = formOptionsQuery.data?.patients.find((option) => option.id === event.patientId);
      return match?.label ?? event.patientId ?? "Unassigned";
    },
    [formOptionsQuery.data?.patients],
  );

  const displayProvider = React.useCallback(
    (providerId: string) => {
      const match = formOptionsQuery.data?.providers.find((option) => option.id === providerId);
      return match?.label ?? providerId;
    },
    [formOptionsQuery.data?.providers],
  );

  const columns = React.useMemo<ColumnDef<ScheduleEvent>[]>(
    () => [
      {
        accessorKey: "scheduledAt",
        id: "scheduledAt",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Time
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => formatTime(row.original.scheduledAt),
      },
      {
        id: "patientName",
        accessorFn: (event) => displayPatient(event),
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Patient
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => displayPatient(row.original),
      },
      {
        accessorKey: "reason",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Reason
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => row.original.reason ?? "—",
      },
      {
        accessorKey: "durationMinutes",
        header: "Duration",
        cell: ({ row }) => `${row.original.durationMinutes} min`,
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Status
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex rounded-full px-2 py-1 text-xs font-medium",
              statusTone(row.original.status),
            )}
          >
            {row.original.status}
          </span>
        ),
      },
    ],
    [displayPatient],
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: {
      sorting,
      rowSelection,
    },
    manualSorting: true,
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    onSortingChange: (updater) => setSorting((current) => resolveUpdater(updater, current)),
    onRowSelectionChange: (updater) =>
      setRowSelection((current) => resolveUpdater(updater, current)),
  });

  const shouldVirtualize = table.getRowModel().rows.length > 18;
  const rowVirtualizer = useVirtualizer({
    count: table.getRowModel().rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 80,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  const providerOptions = formOptionsQuery.data?.providers ?? [];
  const patientOptions = formOptionsQuery.data?.patients ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border bg-card/90 p-4 shadow-sm md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Schedule
          </p>
          <h2 className="text-2xl font-semibold tracking-tight">Today&apos;s schedule</h2>
          <p className="text-sm text-muted-foreground">
            Search, filter by provider or patient, and keep the day window dense but readable.
          </p>
        </div>
        <div className="grid gap-2 md:grid-cols-3 md:min-w-[46rem]">
          <input
            aria-label="Search schedule"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reason, patient, status"
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 md:col-span-3"
          />
          <select
            aria-label="Filter schedule status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
          >
            <option value="all">All statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No show</option>
          </select>
          <select
            aria-label="Filter schedule provider"
            value={providerFilter}
            onChange={(event) => setProviderFilter(event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
          >
            <option value="">All providers</option>
            {providerOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter schedule patient"
            value={patientFilter}
            onChange={(event) => setPatientFilter(event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
          >
            <option value="">All patients</option>
            {patientOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="inline-flex h-10 items-center rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground">
            {rows.length} appointments
          </div>
        </div>
      </div>

      {data.warning ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {data.warning}
        </div>
      ) : null}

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
                    <TableHead key={header.id}>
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
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No events scheduled for today
                  </TableCell>
                </TableRow>
              ) : shouldVirtualize ? (
                rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = table.getRowModel().rows[virtualRow.index];
                  return (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() ? "selected" : undefined}
                      className="absolute left-0 right-0 border-b bg-background/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50"
                      style={{ transform: `translateY(${virtualRow.start}px)` }}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    className="transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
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
            No events scheduled for today
          </div>
        ) : (
          rows.map((event) => {
            const expanded = expandedId === event.id;
            return (
              <Card
                key={event.id}
                size="sm"
                className={cn(
                  "overflow-hidden border border-border/70 shadow-sm transition-all duration-300",
                  expanded && "ring-1 ring-primary/20",
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(expanded ? null : event.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>{formatTime(event.scheduledAt)}</CardTitle>
                      <CardDescription>{displayPatient(event)}</CardDescription>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-xs font-medium",
                        statusTone(event.status),
                      )}
                    >
                      {event.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Reason
                      </div>
                      <div>{event.reason ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Duration
                      </div>
                      <div>{event.durationMinutes} min</div>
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
                      <div>
                        Provider:{" "}
                        {event.providerId ? displayProvider(event.providerId) : "Unassigned"}
                      </div>
                      <div>Patient: {displayPatient(event)}</div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">
                    {event.reason ?? "No reason recorded"}
                  </span>
                  <button
                    type="button"
                    className="text-xs font-medium text-primary"
                    onClick={() => setExpandedId(expanded ? null : event.id)}
                  >
                    {expanded ? "Collapse" : "Expand"}
                  </button>
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
