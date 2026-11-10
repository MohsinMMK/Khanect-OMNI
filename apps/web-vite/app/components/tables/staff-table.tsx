import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  useTable,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { type StaffListInput, type StaffMember, staffListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import {
  Alert,
  AlertDescription,
  Badge,
  CardFrame,
  CardFrameFooter,
  Input,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Table,
} from "@khanect/ui";
import { PageSection } from "../shell/page-kit";
import {
  DATA_TABLE_SELECTION_OPTIONS,
  DataTableBody,
  DataTableHeader,
  DataTablePagination,
  RecordCard,
  RecordListEmpty,
  RowSelectCheckbox,
  dataTableFeatures,
  selectionColumn,
  type DataTableColumn,
} from "./data-table";

const webRuntime = createWebRuntime();
const DEFAULT_PAGE_SIZE = 25;

type OverrideFilter = "all" | "set" | "empty";

const OVERRIDE_FILTER_OPTIONS: ReadonlyArray<{ label: string; value: OverrideFilter }> = [
  { label: "All overrides", value: "all" },
  { label: "Overrides set", value: "set" },
  { label: "No override", value: "empty" },
];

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
  // TanStack builder reads (row.getIsSelected(), ...) hide state from the React Compiler.
  "use no memo";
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

  const columns = React.useMemo<DataTableColumn<StaffMember>[]>(
    () => [
      selectionColumn<StaffMember>({
        selectAllLabel: "Select all staff on this page",
        rowLabel: (member) => `Select ${displayName(member.first_name, member.last_name)}`,
      }),
      {
        accessorFn: (member) => displayName(member.first_name, member.last_name),
        id: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col gap-1">
            <span className="font-medium text-foreground">
              {displayName(row.original.first_name, row.original.last_name)}
            </span>
            <span className="text-xs text-muted-foreground">{row.original.role}</span>
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => row.original.email,
      },
      {
        accessorKey: "role",
        header: "Role",
        enableSorting: false,
        cell: ({ row }) => <Badge variant="secondary">{row.original.role}</Badge>,
      },
      {
        accessorKey: "role_override",
        header: "Role Override",
        enableSorting: false,
        cell: ({ row }) => row.original.role_override ?? "—",
      },
      {
        accessorKey: "created_at",
        id: "createdAt",
        header: "Created",
        enableSorting: false,
        cell: ({ row }) => formatDate(row.original.created_at),
      },
    ],
    [],
  );

  const pageCount = Math.max(1, Math.ceil(resolvedData.pageInfo.total / pagination.pageSize));
  const table = useTable({
    features: dataTableFeatures,
    data: visibleRows,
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

  const paginationProps = {
    pageIndex: pagination.pageIndex,
    pageCount,
    canPreviousPage: pagination.pageIndex > 0,
    canNextPage: resolvedData.pageInfo.hasMore && !isFetching,
    onPreviousPage: () => table.previousPage(),
    onNextPage: () => table.nextPage(),
  };

  return (
    <div className="flex flex-col gap-4">
      {!hideHeader && (
        <PageSection
          title="Staff roster"
          description="Search, sort, and filter by role or override state."
        >
          <div className="grid gap-2 md:grid-cols-3">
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
            <p className="self-center text-sm text-muted-foreground">
              {visibleRows.length} visible
            </p>
          </div>
        </PageSection>
      )}

      {resolvedData.warning ? (
        <Alert>
          <AlertDescription>{resolvedData.warning}</AlertDescription>
        </Alert>
      ) : null}

      <p className="text-sm text-muted-foreground">
        {resolvedData.pageInfo.total} total staff members
        {isFetching && !isPending ? " (updating…)" : ""}
      </p>

      <div className="hidden md:block">
        <CardFrame>
          <Table variant="card">
            <DataTableHeader table={table} />
            <DataTableBody table={table} emptyText="No staff members found" />
          </Table>
          <CardFrameFooter className="p-2">
            <DataTablePagination {...paginationProps} />
          </CardFrameFooter>
        </CardFrame>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {rows.length === 0 ? (
          <RecordListEmpty>No staff members found</RecordListEmpty>
        ) : (
          rows.map((row) => {
            const member = row.original;
            const name = displayName(member.first_name, member.last_name);
            return (
              <RecordCard
                key={row.id}
                title={name}
                description={member.email}
                aside={<RowSelectCheckbox row={row} label={`Select ${name}`} />}
                fields={[
                  { label: "Role", value: member.role },
                  { label: "Override", value: member.role_override ?? "—" },
                ]}
                details={<span>Created {formatDate(member.created_at)}</span>}
                footer={member.role}
                expanded={expandedId === member.id}
                onExpandedChange={(open) => setExpandedId(open ? member.id : null)}
              />
            );
          })
        )}
        <DataTablePagination {...paginationProps} />
      </div>
    </div>
  );
}
