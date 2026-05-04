import * as React from "react";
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
import type { PlatformHospitalDetail } from "../../lib/server-fns/platform";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
  Button,
} from "@khanect/ui";
import { Download } from "@/components/icons/phosphor";
import { exportToCsv } from "../../lib/csv-export";
import { toast } from "sonner";

type HospitalUser = PlatformHospitalDetail["users"][number];

export interface PlatformHospitalUsersTableProps {
  users: HospitalUser[];
}

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

function displayName(user: HospitalUser) {
  return user.fullName || `User ${user.id.slice(0, 8)}`;
}

export function PlatformHospitalUsersTable({ users }: PlatformHospitalUsersTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "fullName", desc: false }]);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const sortedUsers = React.useMemo(() => {
    const sort = sorting[0];
    if (!sort) return users;
    const direction = sort.desc ? -1 : 1;
    return [...users].sort((a, b) => {
      const left = sort.id === "role" ? (a.role ?? "") : (a.fullName ?? "");
      const right = sort.id === "role" ? (b.role ?? "") : (b.fullName ?? "");
      return left.localeCompare(right) * direction;
    });
  }, [sorting, users]);

  const columns = React.useMemo<ColumnDef<HospitalUser>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all hospital users"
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
          <div className="min-w-0">
            <div className="font-medium text-foreground">{displayName(row.original)}</div>
            <div className="text-xs text-muted-foreground">#{row.original.id.slice(0, 8)}</div>
          </div>
        ),
      },
      {
        accessorKey: "role",
        id: "role",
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
        cell: ({ row }) => row.original.role ?? "No role",
      },
      {
        accessorKey: "isSuperAdmin",
        id: "isSuperAdmin",
        header: "Super Admin",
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
    data: sortedUsers,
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

  const desktopRows = table.getRowModel().rows;
  const shouldVirtualize = desktopRows.length > 18;
  const rowVirtualizer = useVirtualizer({
    count: desktopRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 68,
    overscan: 6,
    enabled: shouldVirtualize,
  });

  return (
    <div className="flex flex-col gap-4">
      {sortedUsers.length > 0 && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => {
              exportToCsv(
                `hospital-users-${new Date().toISOString().split("T")[0]}.csv`,
                sortedUsers.map((u) => ({
                  id: u.id,
                  name: displayName(u),
                  role: u.role ?? "No role",
                  superAdmin: u.isSuperAdmin ? "Yes" : "No",
                })),
                [
                  { key: "id", label: "ID" },
                  { key: "name", label: "Name" },
                  { key: "role", label: "Role" },
                  { key: "superAdmin", label: "Super Admin" },
                ],
              );
              toast.success(`Exported ${sortedUsers.length} users`);
            }}
            data-testid="export-hospital-users-csv"
          >
            <Download className="size-4" />
            Export
          </Button>
        </div>
      )}
      <div className="hidden md:block">
        <div
          ref={scrollRef}
          className="max-h-[60vh] overflow-auto rounded-2xl border bg-card shadow-sm"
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
                    No users assigned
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

      <div className="flex flex-col gap-3 md:hidden">
        {sortedUsers.length === 0 ? (
          <div className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">
            No users assigned
          </div>
        ) : (
          sortedUsers.map((user) => {
            const expanded = expandedId === user.id;
            return (
              <Card
                key={user.id}
                size="sm"
                className={cn(
                  "overflow-hidden border border-border/70 shadow-sm transition-all duration-300",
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
                        {user.role ?? "No role"}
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
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Role
                      </div>
                      <div>{user.role ?? "No role"}</div>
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
                      <div>{user.isSuperAdmin ? "Super admin privileges" : "Standard access"}</div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">
                    {user.isSuperAdmin ? "Super admin" : "Standard user"}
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
    </div>
  );
}
