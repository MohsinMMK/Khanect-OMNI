import * as React from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  useTable,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type PlatformUser,
  type PlatformUserListInput,
  platformUsersQueryOptions,
} from "../../lib/server-fns/platform";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CardFrame,
  CardFrameFooter,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Table,
  toastManager,
} from "@khanect/ui";
import { DownloadIcon, PlusIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import { PageSection } from "../shell/page-kit";
import {
  DATA_TABLE_SELECTION_OPTIONS,
  DataTableBody,
  DataTableHeader,
  DataTablePagination,
  RecordCard,
  RecordListEmpty,
  RowSelectCheckbox,
  TableSearchInput,
  dataTableFeatures,
  selectionColumn,
  type DataTableColumn,
} from "./data-table";

const DEFAULT_PAGE_SIZE = 25;

/**
 * Select value for the "All roles" option. Base UI treats a value serialising to
 * "" as "no selection" (placeholder state, muted text), so the Select uses this
 * non-empty sentinel while the filter state keeps "" to mean "no role filter".
 * Double-underscored so it cannot collide with a real role name.
 */
const ALL_ROLES = "__all__";

function displayName(user: PlatformUser) {
  return user.fullName || `User ${user.id.slice(0, 8)}`;
}

function tenantLabel(user: PlatformUser) {
  return user.tenantName ?? user.tenantId?.slice(0, 8) ?? "—";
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

  const columns = React.useMemo<DataTableColumn<PlatformUser>[]>(
    () => [
      selectionColumn<PlatformUser>({
        selectAllLabel: "Select all users on this page",
        rowLabel: (user) => `Select ${displayName(user)}`,
        size: 48,
      }),
      {
        accessorKey: "fullName",
        id: "fullName",
        size: 240,
        header: "User",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{initials(row.original)}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate font-medium text-foreground">
                {displayName(row.original)}
              </span>
              <span className="text-xs text-muted-foreground">#{row.original.id.slice(0, 8)}</span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "role",
        id: "role",
        size: 160,
        header: "Role",
        cell: ({ row }) => <Badge variant="outline">{row.original.role ?? "No role"}</Badge>,
      },
      {
        accessorKey: "tenantId",
        id: "tenantId",
        size: 200,
        header: "Tenant",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{tenantLabel(row.original)}</span>
        ),
      },
      {
        accessorKey: "isSuperAdmin",
        id: "isSuperAdmin",
        size: 160,
        header: "Super Admin",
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

  const pageCount = Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize));
  const table = useTable({
    features: dataTableFeatures,
    data: filteredRows,
    columns,
    state: { sorting, pagination, rowSelection },
    manualSorting: true,
    manualPagination: true,
    ...DATA_TABLE_SELECTION_OPTIONS,
    pageCount,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
  });

  const rows = table.getRowModel().rows;
  const headerGroup = table.getHeaderGroups()[0];
  const columnCount = headerGroup?.headers.length ?? 0;
  const shouldVirtualizeRows = rows.length > 20;
  const shouldVirtualizeColumns = shouldVirtualizeRows && columnCount > 4;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 76,
    overscan: 8,
    enabled: shouldVirtualizeRows,
  });
  const columnVirtualizer = useVirtualizer({
    horizontal: true,
    count: columnCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: (index) => headerGroup?.headers[index]?.getSize() ?? 180,
    overscan: 3,
    enabled: shouldVirtualizeColumns,
  });
  const totalColumnSize = shouldVirtualizeColumns ? columnVirtualizer.getTotalSize() : undefined;

  const paginationProps = {
    pageIndex: pagination.pageIndex,
    pageCount,
    canPreviousPage: pagination.pageIndex > 0,
    canNextPage: data.pageInfo.hasMore,
    onPreviousPage: () => table.previousPage(),
    onNextPage: () => table.nextPage(),
  };

  return (
    <PageSection
      title="Cross-tenant directory"
      description="Search, filter, and coordinate users across all hospitals."
      actions={
        <>
          <TableSearchInput
            label="Search platform users"
            value={search}
            onValueChange={setSearch}
            placeholder="Search by name, role, tenant"
            className="md:w-64"
          />
          <Select
            items={roleFilterItems}
            value={roleFilter || ALL_ROLES}
            onValueChange={(value) => {
              if (value == null) return;
              setRoleFilter(value === ALL_ROLES ? "" : value);
            }}
          >
            <SelectTrigger aria-label="Filter users by role" className="md:w-auto">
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
          <Button type="button">
            <PlusIcon data-icon="inline-start" />
            Add User
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              exportToCsv(
                `platform-users-${new Date().toISOString().split("T")[0]}.csv`,
                filteredRows.map((u) => ({
                  id: u.id,
                  name: displayName(u),
                  role: u.role ?? "No role",
                  tenant: tenantLabel(u),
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
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{data.pageInfo.total} total users</span>
          <span>{filteredRows.length} visible</span>
        </div>
        {Object.keys(rowSelection).length > 0 ? (
          <Button variant="outline" size="sm" onClick={() => setRowSelection({})}>
            Clear selection
          </Button>
        ) : null}
      </div>

      <div className="hidden md:block">
        <CardFrame>
          <Table
            variant="card"
            render={<div ref={scrollRef} className="max-h-[72vh] overflow-auto" />}
            style={totalColumnSize ? { width: totalColumnSize } : undefined}
          >
            <DataTableHeader
              table={table}
              sticky
              columnVirtualizer={shouldVirtualizeColumns ? columnVirtualizer : null}
            />
            <DataTableBody
              table={table}
              emptyText="No users found"
              rowVirtualizer={shouldVirtualizeRows ? rowVirtualizer : null}
              columnVirtualizer={shouldVirtualizeColumns ? columnVirtualizer : null}
            />
          </Table>
          <CardFrameFooter className="p-2">
            <DataTablePagination {...paginationProps} />
          </CardFrameFooter>
        </CardFrame>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {rows.length === 0 ? (
          <RecordListEmpty>No users found</RecordListEmpty>
        ) : (
          rows.map((row) => {
            const user = row.original;
            return (
              <RecordCard
                key={row.id}
                title={displayName(user)}
                description={user.role ?? "No role assigned"}
                aside={<RowSelectCheckbox row={row} label={`Select ${displayName(user)}`} />}
                fields={[
                  { label: "Tenant", value: tenantLabel(user) },
                  { label: "Super Admin", value: user.isSuperAdmin ? "Yes" : "No" },
                ]}
                details={
                  <>
                    <span>ID #{user.id.slice(0, 12)}</span>
                    <span>Role: {user.role ?? "No role assigned"}</span>
                  </>
                }
                footer={user.isSuperAdmin ? "Super admin user" : "Standard access"}
                expanded={expandedId === user.id}
                onExpandedChange={(open) => setExpandedId(open ? user.id : null)}
              />
            );
          })
        )}
        <DataTablePagination {...paginationProps} />
      </div>
    </PageSection>
  );
}
