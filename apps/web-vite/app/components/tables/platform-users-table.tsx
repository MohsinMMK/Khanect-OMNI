import * as React from "react";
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
  type PlatformUser,
  type PlatformUserListInput,
  platformUsersQueryOptions,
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
  Button,
  toastManager,
} from "@khanect/ui";
import { DownloadIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";

const DEFAULT_PAGE_SIZE = 25;

/**
 * Select value for the "All roles" option. Base UI treats a value serialising to
 * "" as "no selection" (placeholder state, muted text), so the Select uses this
 * non-empty sentinel while the filter state keeps "" to mean "no role filter".
 * Double-underscored so it cannot collide with a real role name.
 */
const ALL_ROLES = "__all__";

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

function displayName(user: PlatformUser) {
  return user.fullName || `User ${user.id.slice(0, 8)}`;
}

function initials(user: PlatformUser) {
  if (!user.fullName) return user.id.slice(0, 2).toUpperCase();
  const parts = user.fullName.split(" ").filter(Boolean);
  return parts
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function PlatformUsersTable() {
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "fullName", desc: false }]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const input = React.useMemo<PlatformUserListInput>(() => {
    const sort = sorting[0];
    return {
      search: search.trim() || undefined,
      sortBy: (sort?.id as PlatformUserListInput["sortBy"]) ?? "fullName",
      sortDirection: sort?.desc ? "desc" : "asc",
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    };
  }, [pagination.pageIndex, pagination.pageSize, search, sorting]);

  const { data } = useSuspenseQuery(platformUsersQueryOptions(input));

  const roleOptions = React.useMemo(() => {
    const roles = new Set<string>();
    for (const user of data.users) {
      if (user.role) roles.add(user.role);
    }
    return Array.from(roles).sort((a, b) => a.localeCompare(b));
  }, [data.users]);

  const roleFilterItems = React.useMemo(
    () => [
      { label: "All roles", value: ALL_ROLES },
      ...roleOptions.map((role) => ({ label: role, value: role })),
    ],
    [roleOptions],
  );

  const filteredRows = React.useMemo(() => {
    if (!roleFilter) return data.users;
    return data.users.filter((user) =>
      (user.role ?? "").toLowerCase().includes(roleFilter.toLowerCase()),
    );
  }, [data.users, roleFilter]);

  React.useEffect(() => {
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  }, [roleFilter, search, sorting]);

  const columns = React.useMemo<ColumnDef<PlatformUser>[]>(
    () => [
      {
        id: "select",
        size: 48,
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all users on this page"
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
            aria-label={`Select ${displayName(row.original)}`}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      },
      {
        accessorKey: "fullName",
        id: "fullName",
        size: 240,
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            User
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {initials(row.original)}
            </div>
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
                {displayName(row.original)}
              </div>
              <div className="text-xs text-muted-foreground">#{row.original.id.slice(0, 8)}</div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "role",
        id: "role",
        size: 160,
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Role
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <span className="inline-flex rounded-full border border-input px-2 py-1 text-xs text-muted-foreground">
            {row.original.role ?? "No role"}
          </span>
        ),
      },
      {
        accessorKey: "tenantId",
        id: "tenantId",
        size: 200,
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Tenant
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.tenantName ?? row.original.tenantId?.slice(0, 8) ?? "—"}
          </span>
        ),
      },
      {
        accessorKey: "isSuperAdmin",
        id: "isSuperAdmin",
        size: 160,
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Super Admin
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) =>
          row.original.isSuperAdmin ? (
            <span className="inline-flex rounded-full bg-muted px-2 py-1 text-xs font-medium text-foreground">
              Super Admin
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">Standard</span>
          ),
      },
    ],
    [],
  );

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
  const headerGroup = table.getHeaderGroups()[0];
  const columnCount = headerGroup?.headers.length ?? 0;
  const shouldVirtualizeRows = desktopRows.length > 20;
  const shouldVirtualizeColumns = shouldVirtualizeRows && columnCount > 4;
  const rowVirtualizer = useVirtualizer({
    count: desktopRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 76,
    overscan: 8,
    enabled: shouldVirtualizeRows,
  });
  const columnVirtualizer = useVirtualizer({
    horizontal: true,
    count: columnCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: (index) => headerGroup?.headers[index]?.getSize?.() ?? 180,
    overscan: 3,
    enabled: shouldVirtualizeColumns,
  });
  const totalColumnSize = shouldVirtualizeColumns ? columnVirtualizer.getTotalSize() : undefined;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-3xl border bg-card shadow-xs p-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Users
          </p>
          <h2 className="font-heading text-2xl font-bold">Cross-tenant directory</h2>
          <p className="text-sm text-muted-foreground">
            Search, filter, and coordinate users across all hospitals.
          </p>
        </div>
        <div className="grid gap-2 md:min-w-[34rem] md:grid-cols-3">
          <div className="relative md:col-span-3">
            <input
              aria-label="Search platform users"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, role, tenant"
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
            items={roleFilterItems}
            value={roleFilter || ALL_ROLES}
            onValueChange={(value) => {
              if (value == null) return;
              setRoleFilter(value === ALL_ROLES ? "" : value);
            }}
          >
            <SelectTrigger aria-label="Filter users by role" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {roleFilterItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
          <div className="inline-flex h-10 items-center rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground">
            {filteredRows.length} visible
          </div>
          <Button type="button" className="h-10">
            Add User
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-2"
            onClick={() => {
              exportToCsv(
                `platform-users-${new Date().toISOString().split("T")[0]}.csv`,
                filteredRows.map((u) => ({
                  id: u.id,
                  name: displayName(u),
                  role: u.role ?? "No role",
                  tenant: u.tenantName ?? u.tenantId?.slice(0, 8) ?? "—",
                  superAdmin: u.isSuperAdmin ? "Yes" : "No",
                })),
                [
                  { key: "id", label: "ID" },
                  { key: "name", label: "Name" },
                  { key: "role", label: "Role" },
                  { key: "tenant", label: "Tenant" },
                  { key: "superAdmin", label: "Super Admin" },
                ],
              );
              toastManager.add({ type: "success", title: `Exported ${filteredRows.length} users` });
            }}
            data-testid="export-users-csv"
          >
            <DownloadIcon data-icon="inline-end" />
            Export
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{data.pageInfo.total} total users</span>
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

      <div className="hidden md:block">
        <div
          ref={scrollRef}
          className={cn(
            "max-h-[72vh] overflow-auto rounded-3xl border bg-card shadow-xs",
            "[&_[data-slot=table-container]]:overflow-visible",
          )}
        >
          <Table style={totalColumnSize ? { width: totalColumnSize } : undefined}>
            <TableHeader className="sticky top-0 z-20 bg-background/95 backdrop-blur">
              {table.getHeaderGroups().map((group) => (
                <TableRow
                  key={group.id}
                  className={shouldVirtualizeColumns ? "relative" : undefined}
                  style={shouldVirtualizeColumns ? { height: 44 } : undefined}
                >
                  {shouldVirtualizeColumns
                    ? columnVirtualizer.getVirtualItems().map((virtualColumn) => {
                        const header = group.headers[virtualColumn.index];
                        return (
                          <TableHead
                            key={header.id}
                            className="whitespace-nowrap"
                            style={{
                              position: "absolute",
                              left: virtualColumn.start,
                              width: virtualColumn.size,
                            }}
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(header.column.columnDef.header, header.getContext())}
                          </TableHead>
                        );
                      })
                    : group.headers.map((header) => (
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
                shouldVirtualizeRows
                  ? {
                      display: "block",
                      height: rowVirtualizer.getTotalSize(),
                      width: totalColumnSize,
                    }
                  : totalColumnSize
                    ? { width: totalColumnSize }
                    : undefined
              }
            >
              {desktopRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No users found
                  </TableCell>
                </TableRow>
              ) : shouldVirtualizeRows ? (
                rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = desktopRows[virtualRow.index];
                  return (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() ? "selected" : undefined}
                      className={cn(
                        "absolute left-0 right-0 border-b bg-background/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50",
                        shouldVirtualizeColumns && "relative",
                      )}
                      style={{ transform: `translateY(${virtualRow.start}px)` }}
                    >
                      {shouldVirtualizeColumns
                        ? columnVirtualizer.getVirtualItems().map((virtualColumn) => {
                            const cell = row.getVisibleCells()[virtualColumn.index];
                            return (
                              <TableCell
                                key={cell.id}
                                style={{
                                  position: "absolute",
                                  left: virtualColumn.start,
                                  width: virtualColumn.size,
                                }}
                              >
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </TableCell>
                            );
                          })
                        : row.getVisibleCells().map((cell) => (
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
                    className={cn(
                      "transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50",
                      shouldVirtualizeColumns && "relative",
                    )}
                  >
                    {shouldVirtualizeColumns
                      ? columnVirtualizer.getVirtualItems().map((virtualColumn) => {
                          const cell = row.getVisibleCells()[virtualColumn.index];
                          return (
                            <TableCell
                              key={cell.id}
                              style={{
                                position: "absolute",
                                left: virtualColumn.start,
                                width: virtualColumn.size,
                              }}
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          );
                        })
                      : row.getVisibleCells().map((cell) => (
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

      <div className="flex flex-col gap-3 md:hidden">
        {filteredRows.length === 0 ? (
          <div className="rounded-3xl border bg-card shadow-xs p-6 text-center text-sm text-muted-foreground">
            No users found
          </div>
        ) : (
          filteredRows.map((user) => {
            const expanded = expandedId === user.id;
            return (
              <Card
                key={user.id}
                className={cn(
                  "overflow-hidden border border-border/70 transition-all duration-300",
                  expanded && "ring-1 ring-primary/20",
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(expanded ? null : user.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle>{displayName(user)}</CardTitle>
                      <CardDescription className="truncate">
                        {user.role ?? "No role assigned"}
                      </CardDescription>
                    </div>
                    <input
                      type="checkbox"
                      aria-label={`Select ${displayName(user)}`}
                      checked={!!rowSelection[user.id]}
                      onChange={(event) =>
                        setRowSelection((current) => ({
                          ...current,
                          [user.id]: event.target.checked,
                        }))
                      }
                    />
                  </div>
                </CardHeader>
                <CardPanel>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Tenant
                      </div>
                      <div>{user.tenantName ?? user.tenantId?.slice(0, 8) ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Super Admin
                      </div>
                      <div>{user.isSuperAdmin ? "Yes" : "No"}</div>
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
                      <div>ID #{user.id.slice(0, 12)}</div>
                      <div>Role: {user.role ?? "No role assigned"}</div>
                    </div>
                  </div>
                </CardPanel>
                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">
                    {user.isSuperAdmin ? "Super admin user" : "Standard access"}
                  </span>
                  <button
                    type="button"
                    className="text-xs font-medium text-primary"
                    onClick={() => setExpandedId(expanded ? null : user.id)}
                  >
                    {expanded ? "Collapse" : "Expand"}
                  </button>
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <button
          type="button"
          className="rounded-md border border-input px-3 py-1.5 transition-colors hover:bg-muted disabled:opacity-40"
          onClick={() =>
            setPagination((current) => ({
              ...current,
              pageIndex: Math.max(0, current.pageIndex - 1),
            }))
          }
          disabled={pagination.pageIndex === 0}
        >
          Previous
        </button>
        <span className="min-w-24 text-center">
          Page {pagination.pageIndex + 1} of{" "}
          {Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize))}
        </span>
        <button
          type="button"
          className="rounded-md border border-input px-3 py-1.5 transition-colors hover:bg-muted disabled:opacity-40"
          onClick={() =>
            setPagination((current) => ({
              ...current,
              pageIndex: current.pageIndex + 1,
            }))
          }
          disabled={!data.pageInfo.hasMore}
        >
          Next
        </button>
      </div>
    </div>
  );
}
