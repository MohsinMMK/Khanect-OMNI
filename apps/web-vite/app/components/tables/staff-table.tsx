import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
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
import { type StaffListInput, staffListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { Card, CardPanel, CardDescription, CardFooter, CardHeader, CardTitle } from "@khanect/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { Alert, AlertDescription } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";

const webRuntime = createWebRuntime();
const DEFAULT_PAGE_SIZE = 25;

type OverrideFilter = "all" | "set" | "empty";

const OVERRIDE_FILTER_OPTIONS: ReadonlyArray<{ label: string; value: OverrideFilter }> = [
  { label: "All overrides", value: "all" },
  { label: "Overrides set", value: "set" },
  { label: "No override", value: "empty" },
];

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

function displayName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface StaffTableProps {
  externalRoleFilter?: string;
  hideHeader?: boolean;
}

export function StaffTable({ externalRoleFilter, hideHeader }: StaffTableProps) {
  const [search, setSearch] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "name", desc: false }]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [roleFilter, setRoleFilter] = React.useState("");
  const [overrideFilter, setOverrideFilter] = React.useState<OverrideFilter>("all");
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  // Reset row selection when external filter changes
  React.useEffect(() => {
    setRowSelection({});
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, [externalRoleFilter]);

  const input = React.useMemo<StaffListInput>(() => {
    const sort = sorting[0];
    return {
      search: search.trim() || undefined,
      sortBy: (sort?.id as StaffListInput["sortBy"]) ?? "name",
      sortDirection: sort?.desc ? "desc" : "asc",
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    };
  }, [pagination.pageIndex, pagination.pageSize, search, sorting]);

  const { data, isFetching, isPending } = useQuery({
    ...staffListQueryOptions(webRuntime, input),
    placeholderData: keepPreviousData,
  });
  const resolvedData = data ?? {
    staff: [],
    pageInfo: { total: 0, hasMore: false, limit: pagination.pageSize, offset: 0 },
  };
  const visibleRows = React.useMemo(() => {
    return resolvedData.staff.filter((member) => {
      // External role filter from tabs
      let externalRoleMatches = true;
      if (externalRoleFilter && externalRoleFilter !== "all") {
        if (externalRoleFilter === "other") {
          const knownRoles = ["admin", "provider", "fulfillment", "facilities"];
          externalRoleMatches = !knownRoles.includes(member.role.toLowerCase());
        } else if (externalRoleFilter === "admin") {
          externalRoleMatches =
            member.role.toLowerCase() === "admin" || member.role.toLowerCase() === "super_admin";
        } else {
          externalRoleMatches = member.role.toLowerCase() === externalRoleFilter.toLowerCase();
        }
      }

      // Internal role text filter
      const roleMatches = roleFilter
        ? member.role.toLowerCase().includes(roleFilter.toLowerCase())
        : true;

      // Override filter
      const overrideMatches =
        overrideFilter === "all"
          ? true
          : overrideFilter === "set"
            ? Boolean(member.role_override)
            : !member.role_override;

      return externalRoleMatches && roleMatches && overrideMatches;
    });
  }, [resolvedData.staff, externalRoleFilter, overrideFilter, roleFilter]);

  React.useEffect(() => {
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  }, [search, sorting]);

  const columns = React.useMemo<ColumnDef<(typeof resolvedData.staff)[number]>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all staff on this page"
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
            aria-label={`Select ${displayName(row.original.first_name, row.original.last_name)}`}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      },
      {
        accessorFn: (member) => displayName(member.first_name, member.last_name),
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
          <div>
            <div className="font-medium text-foreground">
              {displayName(row.original.first_name, row.original.last_name)}
            </div>
            <div className="text-xs text-muted-foreground">{row.original.role}</div>
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Email
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => row.original.email,
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => <Badge variant="secondary">{row.original.role}</Badge>,
      },
      {
        accessorKey: "role_override",
        header: "Role Override",
        cell: ({ row }) => row.original.role_override ?? "—",
      },
      {
        accessorKey: "created_at",
        id: "createdAt",
        header: "Created",
        cell: ({ row }) => formatDate(row.original.created_at),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: visibleRows,
    columns,
    state: {
      sorting,
      pagination,
      rowSelection,
    },
    manualSorting: true,
    manualPagination: true,
    enableRowSelection: true,
    pageCount: Math.max(1, Math.ceil(resolvedData.pageInfo.total / pagination.pageSize)),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    onSortingChange: (updater) => setSorting((current) => resolveUpdater(updater, current)),
    onPaginationChange: (updater) => setPagination((current) => resolveUpdater(updater, current)),
    onRowSelectionChange: (updater) =>
      setRowSelection((current) => resolveUpdater(updater, current)),
  });

  return (
    <div className="gap-y-4">
      {!hideHeader && (
        <div className="flex flex-col gap-3 rounded-3xl border bg-card shadow-xs p-4 md:flex-row md:items-end md:justify-between">
          <div className="gap-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Staff
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">Staff roster</h2>
            <p className="text-sm text-muted-foreground">
              Search, sort, and filter by role or override state.
            </p>
          </div>
          <div className="grid gap-2 md:grid-cols-3 md:min-w-[42rem]">
            <Input
              aria-label="Search staff"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search staff"
              className="md:col-span-3"
            />
            <Input
              aria-label="Filter staff role"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              placeholder="Filter by role"
            />
            <Select
              aria-label="Filter override state"
              items={OVERRIDE_FILTER_OPTIONS}
              value={overrideFilter}
              onValueChange={(value) => {
                if (value) setOverrideFilter(value);
              }}
            >
              <SelectTrigger aria-label="Filter override state">
                <SelectValue placeholder="All overrides" />
              </SelectTrigger>
              <SelectPopup>
                {OVERRIDE_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <div className="inline-flex h-10 items-center rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground">
              {visibleRows.length} visible
            </div>
          </div>
        </div>
      )}

      {resolvedData.warning ? (
        <Alert>
          <AlertDescription>{resolvedData.warning}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {resolvedData.pageInfo.total} total staff members
          {isFetching && !isPending ? " (updating…)" : ""}
        </span>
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
            {Math.max(1, Math.ceil(resolvedData.pageInfo.total / pagination.pageSize))}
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
            disabled={!resolvedData.pageInfo.hasMore || isFetching}
          >
            Next
          </Button>
        </div>
      </div>

      <div className="hidden md:block">
        <div className="overflow-hidden rounded-3xl border bg-card shadow-xs">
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
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No staff members found
                  </TableCell>
                </TableRow>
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

      <div className="gap-y-3 md:hidden">
        {visibleRows.length === 0 ? (
          <div className="rounded-3xl border bg-card shadow-xs p-6 text-center text-sm text-muted-foreground">
            No staff members found
          </div>
        ) : (
          visibleRows.map((member) => {
            const expanded = expandedId === member.id;
            return (
              <Card
                key={member.id}
                className={cn(
                  "overflow-hidden border border-border/70 transition-all duration-300",
                  expanded && "ring-1 ring-primary/20",
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(expanded ? null : member.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>{displayName(member.first_name, member.last_name)}</CardTitle>
                      <CardDescription>{member.email}</CardDescription>
                    </div>
                    <input
                      type="checkbox"
                      aria-label={`Select ${displayName(member.first_name, member.last_name)}`}
                      checked={!!rowSelection[member.id]}
                      onChange={(event) =>
                        setRowSelection((current) => ({
                          ...current,
                          [member.id]: event.target.checked,
                        }))
                      }
                    />
                  </div>
                </CardHeader>
                <CardPanel>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Role
                      </div>
                      <div>{member.role}</div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Override
                      </div>
                      <div>{member.role_override ?? "—"}</div>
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
                    <div className="min-h-0 text-sm text-muted-foreground">
                      Created {formatDate(member.created_at)}
                    </div>
                  </div>
                </CardPanel>
                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">{member.role}</span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto px-0 text-xs"
                    onClick={() => setExpandedId(expanded ? null : member.id)}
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
