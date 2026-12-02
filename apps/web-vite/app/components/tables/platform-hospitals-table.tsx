import * as React from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  useTable,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type PlatformHospital,
  type PlatformHospitalListInput,
  platformHospitalsQueryOptions,
} from "../../lib/server-fns/platform";
import {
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
import { CreateHospitalSheet } from "../platform/CreateHospitalSheet";
import { exportToCsv } from "../../lib/csv-export";
import { DownloadIcon, PlusIcon } from "lucide-react";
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

function HospitalLink({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <Button
      variant="outline"
      size="sm"
      render={<Link to="/platform/hospitals/$id" params={{ id } as any} search={{} as any} />}
    >
      {children}
    </Button>
  );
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
  const columns = React.useMemo<DataTableColumn<PlatformHospital>[]>(() => {
    const baseColumns: DataTableColumn<PlatformHospital>[] = [
      {
        accessorKey: "name",
        id: "name",
        header: "Hospital",
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium text-foreground">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">#{row.original.id.slice(0, 8)}</span>
          </div>
        ),
      },
      {
        accessorKey: "slug",
        id: "slug",
        header: "Slug",
        cell: ({ row }) => <span className="text-muted-foreground">@{row.original.slug}</span>,
      },
      {
        accessorKey: "planType",
        id: "planType",
        header: "Plan",
        cell: ({ row }) => <Badge variant="outline">{row.original.planType}</Badge>,
      },
      {
        accessorKey: "isActive",
        id: "isActive",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "outline" : "secondary"}>
            {row.original.isActive ? "Active" : "Inactive"}
          </Badge>
        ),
      },
      {
        accessorKey: "userCount",
        id: "userCount",
        header: "Users",
        cell: ({ row }) => <span className="tabular-nums">{row.original.userCount}</span>,
      },
      {
        accessorKey: "insertedAt",
        id: "insertedAt",
        header: "Created",
        cell: ({ row }) => formatDate(row.original.insertedAt),
      },
      {
        id: "actions",
        header: isSummary ? "" : "Actions",
        cell: ({ row }) => <HospitalLink id={row.original.id}>View</HospitalLink>,
      },
    ];

    if (!enableSelection) return baseColumns;

    return [
      selectionColumn<PlatformHospital>({
        selectAllLabel: "Select all hospitals on this page",
        rowLabel: (hospital) => `Select ${hospital.name}`,
      }),
      ...baseColumns,
    ];
  }, [enableSelection, isSummary]);

  const pageCount = Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize));
  const table = useTable({
    features: dataTableFeatures,
    data: filteredRows,
    columns,
    state: { sorting, pagination, rowSelection },
    manualSorting: true,
    manualPagination: true,
    ...DATA_TABLE_SELECTION_OPTIONS,
    enableRowSelection: enableSelection,
    pageCount,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
  });

  const rows = table.getRowModel().rows;
  const shouldVirtualize = rows.length > 24;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 72,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  // The full list pages through the server results; the summary is a fixed first page.
  const paginationProps = isSummary
    ? null
    : {
        pageIndex: pagination.pageIndex,
        pageCount,
        canPreviousPage: pagination.pageIndex > 0,
        canNextPage: data.pageInfo.hasMore,
        onPreviousPage: () => table.previousPage(),
        onNextPage: () => table.nextPage(),
      };

  const controls = isSummary ? (
    <Button variant="outline" render={<Link to="/platform/hospitals" search={{} as any} />}>
      View all hospitals
    </Button>
  ) : (
    <>
      <TableSearchInput
        label="Search hospitals"
        value={search}
        onValueChange={setSearch}
        placeholder="Search hospitals, slug, plan"
        className="md:w-64"
      />
      <Select
        items={ACTIVE_FILTER_ITEMS}
        value={activeFilter}
        onValueChange={(value) => value != null && setActiveFilter(value)}
      >
        <SelectTrigger aria-label="Filter hospitals by active state" className="md:w-auto">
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
      <Button onClick={() => setCreateOpen(true)}>
        <PlusIcon data-icon="inline-start" />
        Add Hospital
      </Button>
      <Button
        variant="outline"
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
        data-testid="export-hospitals-csv"
      >
        <DownloadIcon data-icon="inline-start" />
        Export
      </Button>
    </>
  );

  return (
    <PageSection
      title={isSummary ? "Recent platform hospitals" : "Manage hospitals across the platform"}
      description={
        isSummary
          ? "A quick look at active tenants and account activity."
          : "Search, filter, and coordinate updates across all tenants."
      }
      actions={controls}
    >
      {enableSelection ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{data.pageInfo.total} total hospitals</p>
          {Object.keys(rowSelection).length > 0 ? (
            <Button variant="outline" size="sm" onClick={() => setRowSelection({})}>
              Clear selection
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="hidden md:block">
        <CardFrame>
          <Table
            variant="card"
            render={<div ref={scrollRef} className="max-h-[72vh] overflow-auto" />}
          >
            <DataTableHeader table={table} sticky />
            <DataTableBody
              table={table}
              emptyText="No hospitals found"
              rowVirtualizer={shouldVirtualize ? rowVirtualizer : null}
            />
          </Table>
          {paginationProps ? (
            <CardFrameFooter className="p-2">
              <DataTablePagination {...paginationProps} />
            </CardFrameFooter>
          ) : null}
        </CardFrame>
      </div>

      <CreateHospitalSheet open={createOpen} onOpenChange={setCreateOpen} />

      <div className="flex flex-col gap-3 md:hidden">
        {rows.length === 0 ? (
          <RecordListEmpty>No hospitals found</RecordListEmpty>
        ) : (
          rows.map((row) => {
            const hospital = row.original;
            return (
              <RecordCard
                key={row.id}
                title={hospital.name}
                description={`@${hospital.slug}`}
                aside={
                  enableSelection ? (
                    <RowSelectCheckbox row={row} label={`Select ${hospital.name}`} />
                  ) : null
                }
                fields={[
                  { label: "Plan", value: <span className="capitalize">{hospital.planType}</span> },
                  { label: "Users", value: hospital.userCount },
                ]}
                details={
                  <>
                    <span>Created {formatDate(hospital.insertedAt)}</span>
                    <span>Status: {hospital.isActive ? "Active" : "Inactive"}</span>
                    <div>
                      <HospitalLink id={hospital.id}>Open hospital</HospitalLink>
                    </div>
                  </>
                }
                footer={hospital.isVerified ? "Verified tenant" : "Verification pending"}
                expanded={expandedId === hospital.id}
                onExpandedChange={(open) => setExpandedId(open ? hospital.id : null)}
              />
            );
          })
        )}
        {paginationProps ? <DataTablePagination {...paginationProps} /> : null}
      </div>
    </PageSection>
  );
}
