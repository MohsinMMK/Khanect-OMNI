import * as React from "react";
import { useTable, type RowSelectionState, type SortingState } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { PlatformHospitalDetail } from "../../lib/server-fns/platform";
import { Badge, Button, CardFrame, Table, toastManager } from "@khanect/ui";
import { DownloadIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import {
  DATA_TABLE_SELECTION_OPTIONS,
  DataTableBody,
  DataTableHeader,
  RecordCard,
  RecordListEmpty,
  RowSelectCheckbox,
  dataTableFeatures,
  selectionColumn,
  type DataTableColumn,
} from "./data-table";

type HospitalUser = PlatformHospitalDetail["users"][number];

export interface PlatformHospitalUsersTableProps {
  users: HospitalUser[];
}

function displayName(user: HospitalUser) {
  return user.fullName || `User ${user.id.slice(0, 8)}`;
}

export function PlatformHospitalUsersTable({ users }: PlatformHospitalUsersTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "fullName", desc: false }]);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  // Sorted here (locale-aware) rather than by the table, so the export follows the same order.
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

  const columns = React.useMemo<DataTableColumn<HospitalUser>[]>(
    () => [
      selectionColumn<HospitalUser>({
        selectAllLabel: "Select all hospital users",
        rowLabel: (user) => `Select ${displayName(user)}`,
      }),
      {
        accessorKey: "fullName",
        id: "fullName",
        header: "User",
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium text-foreground">{displayName(row.original)}</span>
            <span className="text-xs text-muted-foreground">#{row.original.id.slice(0, 8)}</span>
          </div>
        ),
      },
      {
        accessorKey: "role",
        id: "role",
        header: "Role",
        cell: ({ row }) => row.original.role ?? "No role",
      },
      {
        accessorKey: "isSuperAdmin",
        id: "isSuperAdmin",
        header: "Super Admin",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.isSuperAdmin ? (
            <Badge variant="secondary">Super Admin</Badge>
          ) : (
            <span className="text-xs text-muted-foreground">Standard</span>
          ),
      },
    ],
    [],
  );

  const table = useTable({
    features: dataTableFeatures,
    data: sortedUsers,
    columns,
    state: { sorting, rowSelection },
    manualSorting: true,
    ...DATA_TABLE_SELECTION_OPTIONS,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
  });

  const rows = table.getRowModel().rows;
  const shouldVirtualize = rows.length > 18;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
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
              toastManager.add({ type: "success", title: `Exported ${sortedUsers.length} users` });
            }}
            data-testid="export-hospital-users-csv"
          >
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        </div>
      )}
      <div className="hidden md:block">
        <CardFrame>
          <Table
            variant="card"
            render={<div ref={scrollRef} className="max-h-[60vh] overflow-auto" />}
          >
            <DataTableHeader table={table} sticky />
            <DataTableBody
              table={table}
              emptyText="No users assigned"
              rowVirtualizer={shouldVirtualize ? rowVirtualizer : null}
            />
          </Table>
        </CardFrame>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {rows.length === 0 ? (
          <RecordListEmpty>No users assigned</RecordListEmpty>
        ) : (
          rows.map((row) => {
            const user = row.original;
            return (
              <RecordCard
                key={row.id}
                title={displayName(user)}
                description={user.role ?? "No role"}
                aside={<RowSelectCheckbox row={row} label={`Select ${displayName(user)}`} />}
                fields={[
                  { label: "Role", value: user.role ?? "No role" },
                  { label: "Super Admin", value: user.isSuperAdmin ? "Yes" : "No" },
                ]}
                details={
                  <>
                    <span>ID #{user.id.slice(0, 12)}</span>
                    <span>{user.isSuperAdmin ? "Super admin privileges" : "Standard access"}</span>
                  </>
                }
                footer={user.isSuperAdmin ? "Super admin" : "Standard user"}
                expanded={expandedId === user.id}
                onExpandedChange={(open) => setExpandedId(open ? user.id : null)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
