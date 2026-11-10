import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTable, type PaginationState, type SortingState } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type FacilitiesJob,
  type FacilitiesHistoryListInput,
  facilitiesHistoryQueryOptions,
} from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { Badge, CardFrame, CardFrameFooter, Input, Table, type BadgeProps } from "@khanect/ui";
import {
  DataTableBody,
  DataTableHeader,
  DataTablePagination,
  RecordCard,
  RecordListEmpty,
  dataTableFeatures,
  type DataTableColumn,
} from "./data-table";

const webRuntime = createWebRuntime();
const DEFAULT_PAGE_SIZE = 12;

export const FACILITIES_HISTORY_DEFAULT_INPUT: FacilitiesHistoryListInput = {
  sortBy: "createdAt",
  sortDirection: "desc",
  limit: DEFAULT_PAGE_SIZE,
  offset: 0,
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type BadgeVariant = BadgeProps["variant"];

/** Overdue keeps its red; the other states stay neutral. */
function statusVariant(status: FacilitiesJob["status"]): BadgeVariant {
  switch (status) {
    case "completed":
      return "outline";
    case "overdue":
      return "destructive";
    default:
      return "secondary";
  }
}

/** Urgent keeps its red; the other priorities stay neutral. */
function priorityVariant(priority: FacilitiesJob["priority"]): BadgeVariant {
  switch (priority) {
    case "urgent":
      return "destructive";
    case "low":
      return "outline";
    default:
      return "secondary";
  }
}

export function FacilitiesHistoryTable() {
  const [search, setSearch] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const input = React.useMemo<FacilitiesHistoryListInput>(() => {
    const sort = sorting[0];
    return {
      search: search.trim() || undefined,
      sortBy: (sort?.id as FacilitiesHistoryListInput["sortBy"]) ?? "createdAt",
      sortDirection: sort?.desc ? "desc" : "asc",
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    };
  }, [pagination.pageIndex, pagination.pageSize, search, sorting]);

  const { data, isFetching, isPending } = useQuery({
    ...facilitiesHistoryQueryOptions(webRuntime, input),
    placeholderData: keepPreviousData,
  });
  const resolvedData = data ?? {
    items: [],
    pageInfo: { total: 0, hasMore: false, limit: pagination.pageSize, offset: 0 },
  };

  React.useEffect(() => {
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  }, [search, sorting]);

  const columns = React.useMemo<DataTableColumn<FacilitiesJob>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium text-foreground">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.description ?? "No description"}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        enableSorting: false,
        cell: ({ row }) => row.original.description ?? "—",
      },
      {
        accessorKey: "status",
        header: "Status",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge>
        ),
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => (
          <Badge variant={priorityVariant(row.original.priority)}>{row.original.priority}</Badge>
        ),
      },
      {
        accessorKey: "due_at",
        id: "dueAt",
        header: "Due Date",
        enableSorting: false,
        cell: ({ row }) => (row.original.due_at ? formatDate(row.original.due_at) : "—"),
      },
      {
        accessorKey: "created_at",
        id: "createdAt",
        header: "Completed",
        cell: ({ row }) => formatDateTime(row.original.created_at),
      },
    ],
    [],
  );

  const pageCount = Math.max(1, Math.ceil(resolvedData.pageInfo.total / pagination.pageSize));
  const table = useTable({
    features: dataTableFeatures,
    data: resolvedData.items,
    columns,
    state: { sorting, pagination },
    manualSorting: true,
    manualPagination: true,
    pageCount,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
  });

  const rows = table.getRowModel().rows;
  const shouldVirtualize = rows.length > 18;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 96,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  const paginationProps = {
    pageIndex: pagination.pageIndex,
    pageCount,
    canPreviousPage: pagination.pageIndex > 0,
    canNextPage: resolvedData.pageInfo.hasMore && !isFetching,
    onPreviousPage: () => table.previousPage(),
    onNextPage: () => table.nextPage(),
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          aria-label="Search history"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search title, description, status, priority"
          className="md:max-w-md"
        />
        <p className="text-sm text-muted-foreground">
          {resolvedData.pageInfo.total} total
          {isFetching && !isPending ? " (updating…)" : ""} · {rows.length} history items
        </p>
      </div>

      <div className="hidden md:block">
        <CardFrame>
          <Table
            variant="card"
            render={<div ref={scrollRef} className="max-h-[72vh] overflow-auto" />}
          >
            <DataTableHeader table={table} sticky />
            <DataTableBody
              table={table}
              emptyText="No history items found"
              rowVirtualizer={shouldVirtualize ? rowVirtualizer : null}
            />
          </Table>
          <CardFrameFooter className="p-2">
            <DataTablePagination {...paginationProps} />
          </CardFrameFooter>
        </CardFrame>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {rows.length === 0 ? (
          <RecordListEmpty>No history items found</RecordListEmpty>
        ) : (
          rows.map((row) => {
            const item = row.original;
            return (
              <RecordCard
                key={row.id}
                title={item.title}
                description={item.description ?? "No description"}
                aside={<Badge variant={statusVariant(item.status)}>{item.status}</Badge>}
                fields={[
                  {
                    label: "Priority",
                    value: <Badge variant={priorityVariant(item.priority)}>{item.priority}</Badge>,
                  },
                  { label: "Due", value: item.due_at ? formatDate(item.due_at) : "—" },
                ]}
                details={
                  <>
                    <span>{item.description ?? "No description recorded."}</span>
                    <span>Completed {formatDateTime(item.created_at)}</span>
                  </>
                }
                footer={item.description ? item.description.slice(0, 32) : "No description"}
                expanded={expandedId === item.id}
                onExpandedChange={(open) => setExpandedId(open ? item.id : null)}
              />
            );
          })
        )}
        <DataTablePagination {...paginationProps} />
      </div>
    </div>
  );
}
