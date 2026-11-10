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
import {
  type PlatformHospital,
  type PlatformHospitalListInput,
  platformHospitalsQueryOptions,
} from "../../lib/server-fns/platform";
import {
  Card,
  CardPanel,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
  toastManager,
} from "@khanect/ui";
import { CreateHospitalSheet } from "../platform/CreateHospitalSheet";
import { exportToCsv } from "../../lib/csv-export";
import { DownloadIcon } from "lucide-react";

const DEFAULT_PAGE_SIZE = 25;
const SUMMARY_PAGE_SIZE = 5;

type ActiveFilter = "all" | "active" | "inactive";

const ACTIVE_FILTER_ITEMS: { label: string; value: ActiveFilter }[] = [
  { label: "All statuses", value: "all" },
  { label: "Active only", value: "active" },
  { label: "Inactive only", value: "inactive" },
];

export interface PlatformHospitalsTableProps {
  variant?: "full" | "summary";
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

export function PlatformHospitalsTable({ variant = "full" }: PlatformHospitalsTableProps) {
  const isSummary = variant === "summary";
  const [search, setSearch] = React.useState("");
  const [activeFilter, setActiveFilter] = React.useState<ActiveFilter>("all");
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "name", desc: false }]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: isSummary ? SUMMARY_PAGE_SIZE : DEFAULT_PAGE_SIZE,
  });
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (isSummary) {
      setPagination((current) => ({
        ...current,
        pageSize: SUMMARY_PAGE_SIZE,
      }));
    }
  }, [isSummary]);

  const input = React.useMemo<PlatformHospitalListInput>(() => {
    const sort = sorting[0];
    return {
      search: search.trim() || undefined,
      sortBy: (sort?.id as PlatformHospitalListInput["sortBy"]) ?? "name",
      sortDirection: sort?.desc ? "desc" : "asc",
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    };
  }, [pagination.pageIndex, pagination.pageSize, search, sorting]);

  const { data } = useSuspenseQuery(platformHospitalsQueryOptions(input));

  const filteredRows = React.useMemo(() => {
    if (activeFilter === "all") return data.hospitals;
    const active = activeFilter === "active";
    return data.hospitals.filter((hospital) => hospital.isActive === active);
  }, [activeFilter, data.hospitals]);

  React.useEffect(() => {
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  }, [activeFilter, search, sorting]);

  const enableSelection = !isSummary;
  const columns = React.useMemo<ColumnDef<PlatformHospital>[]>(() => {
    const baseColumns: ColumnDef<PlatformHospital>[] = [
      {
        accessorKey: "name",
        id: "name",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Hospital
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="font-medium text-foreground">{row.original.name}</div>
            <div className="text-xs text-muted-foreground">#{row.original.id.slice(0, 8)}</div>
          </div>
        ),
      },
      {
        accessorKey: "slug",
        id: "slug",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Slug
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">@{row.original.slug}</span>
        ),
      },
      {
        accessorKey: "planType",
        id: "planType",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Plan
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <span className="inline-flex rounded-full border border-input px-2 py-1 text-xs text-muted-foreground">
            {row.original.planType}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        id: "isActive",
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
              row.original.isActive
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground",
            )}
          >
            {row.original.isActive ? "Active" : "Inactive"}
          </span>
        ),
      },
      {
        accessorKey: "userCount",
        id: "userCount",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Users
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => <span className="tabular-nums">{row.original.userCount}</span>,
      },
      {
        accessorKey: "insertedAt",
        id: "insertedAt",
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
        cell: ({ row }) => formatDate(row.original.insertedAt),
      },
      {
        id: "actions",
        header: isSummary ? "" : "Actions",
        cell: ({ row }) => (
          <Link
            to="/platform/hospitals/$id"
            params={{ id: row.original.id } as any}
            search={{} as any}
            className="inline-flex items-center rounded-md border border-input px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            View
          </Link>
        ),
      },
    ];

    if (!enableSelection) return baseColumns;

    return [
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all hospitals on this page"
            checked={table.getIsAllPageRowsSelected()}
            ref={(element) => {
              if (element) element.indeterminate = table.getIsSomePageRowsSelected();
            }}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select ${row.original.name}`}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      },
      ...baseColumns,
    ];
  }, [enableSelection, isSummary]);

  const table = useReactTable({
    data: filteredRows,
    columns,
    state: {
      sorting,
      pagination,
      rowSelection,
    },
    manualSorting: true,
    manualPagination: true,
    enableRowSelection: enableSelection,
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
    estimateSize: () => 72,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-3xl border bg-card shadow-xs p-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {isSummary ? "Hospitals Snapshot" : "Hospitals"}
          </p>
          <h2 className="font-heading text-2xl font-bold">
            {isSummary ? "Recent platform hospitals" : "Manage hospitals across the platform"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isSummary
              ? "A quick look at active tenants and account activity."
              : "Search, filter, and coordinate updates across all tenants."}
          </p>
        </div>
        {isSummary ? (
          <Link
            to="/platform/hospitals"
            search={{} as any}
            className="inline-flex h-10 items-center justify-center rounded-md border border-input px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            View all hospitals
          </Link>
        ) : (
          <div className="flex flex-col gap-3 md:min-w-[32rem] md:flex-row md:items-center">
            <div className="relative md:flex-1">
              <input
                aria-label="Search hospitals"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search hospitals, slug, plan"
                className="h-10 w-full rounded-md border border-input bg-background px-3 pr-9 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
              />
              {search && (
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
            <Select
              items={ACTIVE_FILTER_ITEMS}
              value={activeFilter}
              onValueChange={(value) => value != null && setActiveFilter(value)}
            >
              <SelectTrigger
                aria-label="Filter hospitals by active state"
                className="h-10 md:w-auto"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {ACTIVE_FILTER_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:opacity-95"
            >
              Add Hospital
            </button>
            <button
              type="button"
              onClick={() => {
                exportToCsv(
                  `hospitals-${new Date().toISOString().split("T")[0]}.csv`,
                  filteredRows.map((h) => ({
                    id: h.id,
                    name: h.name,
                    slug: h.slug,
                    planType: h.planType,
                    status: h.isActive ? "Active" : "Inactive",
                    userCount: h.userCount,
                    created: formatDate(h.insertedAt),
                  })),
                  [
                    { key: "id", label: "ID" },
                    { key: "name", label: "Hospital" },
                    { key: "slug", label: "Slug" },
                    { key: "planType", label: "Plan" },
                    { key: "status", label: "Status" },
                    { key: "userCount", label: "Users" },
                    { key: "created", label: "Created" },
                  ],
                );
                toastManager.add({
                  type: "success",
                  title: `Exported ${filteredRows.length} hospitals`,
                });
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              data-testid="export-hospitals-csv"
            >
              <DownloadIcon className="size-4" />
              Export
            </button>
          </div>
        )}
      </div>

      {!isSummary && enableSelection ? (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>{data.pageInfo.total} total hospitals</span>
          <div className="flex items-center gap-2">
            {Object.keys(rowSelection).length > 0 ? (
              <button
                type="button"
                className="rounded-md border border-input px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                onClick={() => setRowSelection({})}
              >
                Clear selection
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="hidden md:block">
        <div
          ref={scrollRef}
          className="max-h-[72vh] overflow-auto rounded-3xl border bg-card shadow-xs"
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
                    No hospitals found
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

      <CreateHospitalSheet open={createOpen} onOpenChange={setCreateOpen} />

      <div className="flex flex-col gap-3 md:hidden">
        {filteredRows.length === 0 ? (
          <div className="rounded-3xl border bg-card shadow-xs p-6 text-center text-sm text-muted-foreground">
            No hospitals found
          </div>
        ) : (
          filteredRows.map((hospital) => {
            const expanded = expandedId === hospital.id;
            return (
              <Card
                key={hospital.id}
                className={cn(
                  "overflow-hidden border border-border/70 transition-all duration-300",
                  expanded && "ring-1 ring-primary/20",
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(expanded ? null : hospital.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle>{hospital.name}</CardTitle>
                      <CardDescription className="truncate">@{hospital.slug}</CardDescription>
                    </div>
                    {!isSummary && enableSelection ? (
                      <input
                        type="checkbox"
                        aria-label={`Select ${hospital.name}`}
                        checked={!!rowSelection[hospital.id]}
                        onChange={(event) =>
                          setRowSelection((current) => ({
                            ...current,
                            [hospital.id]: event.target.checked,
                          }))
                        }
                      />
                    ) : null}
                  </div>
                </CardHeader>
                <CardPanel>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Plan
                      </div>
                      <div className="capitalize">{hospital.planType}</div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Users
                      </div>
                      <div>{hospital.userCount}</div>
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
                    <div className="flex min-h-0 flex-col gap-2 text-sm text-muted-foreground">
                      <div>Created {formatDate(hospital.insertedAt)}</div>
                      <div>Status: {hospital.isActive ? "Active" : "Inactive"}</div>
                      <Link
                        to="/platform/hospitals/$id"
                        params={{ id: hospital.id } as any}
                        search={{} as any}
                        className="inline-flex items-center rounded-md border border-input px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        Open hospital
                      </Link>
                    </div>
                  </div>
                </CardPanel>
                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">
                    {hospital.isVerified ? "Verified tenant" : "Verification pending"}
                  </span>
                  <button
                    type="button"
                    className="text-xs font-medium text-primary"
                    onClick={() => setExpandedId(expanded ? null : hospital.id)}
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
