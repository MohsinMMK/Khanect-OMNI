import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTable, type PaginationState, type SortingState } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type InventoryItem,
  type FulfillmentInventoryListInput,
  fulfillmentInventoryQueryOptions,
  useTenantSessionQuery,
} from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  CardFrame,
  CardFrameFooter,
  Input,
  Table,
  Toggle,
  toastManager,
} from "@khanect/ui";
import { DownloadIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import { AdjustStockDialog } from "../fulfillment/AdjustStockDialog";
import { differenceInDays, parseISO } from "date-fns";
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
const DEFAULT_PAGE_SIZE = 25;

export const FULFILLMENT_INVENTORY_DEFAULT_INPUT: FulfillmentInventoryListInput = {
  sortBy: "name",
  sortDirection: "asc",
  limit: DEFAULT_PAGE_SIZE,
  offset: 0,
};

function isLowStock(item: InventoryItem) {
  const threshold = item.reorder_point ?? item.min_quantity ?? 0;
  return item.quantity <= threshold;
}

/** Expired keeps its red; expiring soon and in-date stay neutral. */
function expiryBadge(item: InventoryItem) {
  if (!item.expiry_date) return <Badge variant="outline">—</Badge>;
  const days = differenceInDays(parseISO(item.expiry_date), new Date());
  if (days < 0) return <Badge variant="destructive">Expired</Badge>;
  if (days <= 30) return <Badge variant="secondary">Expiring soon</Badge>;
  return <Badge variant="outline">{days} days</Badge>;
}

function stockBadge(item: InventoryItem) {
  return isLowStock(item) ? (
    <Badge variant="secondary">Low stock</Badge>
  ) : (
    <Badge variant="outline">OK</Badge>
  );
}

function formatDate(value?: string) {
  return value
    ? new Date(value).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" })
    : "—";
}

export function FulfillmentInventoryTable() {
  const [search, setSearch] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "name", desc: false }]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [lowStockOnly, setLowStockOnly] = React.useState(false);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [adjustOpen, setAdjustOpen] = React.useState(false);
  const [adjustItem, setAdjustItem] = React.useState<InventoryItem | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";

  const input = React.useMemo<FulfillmentInventoryListInput>(() => {
    const sort = sorting[0];
    return {
      search: search.trim() || undefined,
      sortBy: (sort?.id as FulfillmentInventoryListInput["sortBy"]) ?? "name",
      sortDirection: sort?.desc ? "desc" : "asc",
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize,
    };
  }, [pagination.pageIndex, pagination.pageSize, search, sorting]);

  const inventoryQuery = useQuery({
    ...fulfillmentInventoryQueryOptions(webRuntime, tenantId, input),
    placeholderData: keepPreviousData,
  });
  const data = inventoryQuery.data ?? {
    items: [],
    pageInfo: { total: 0, hasMore: false, limit: pagination.pageSize, offset: 0 },
  };
  const visibleItems = React.useMemo(
    () => (lowStockOnly ? data.items.filter(isLowStock) : data.items),
    [data.items, lowStockOnly],
  );

  React.useEffect(() => {
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  }, [search, sorting]);

  const columns = React.useMemo<DataTableColumn<InventoryItem>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Item",
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium text-foreground">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">{row.original.category}</span>
          </div>
        ),
      },
      {
        accessorKey: "category",
        header: "Category",
        enableSorting: false,
        cell: ({ row }) => row.original.category,
      },
      {
        accessorKey: "quantity",
        header: "Quantity",
        cell: ({ row }) => (
          <span className={isLowStock(row.original) ? "font-medium text-muted-foreground" : "font-medium"}>
            {row.original.quantity} {row.original.unit}
          </span>
        ),
      },
      {
        accessorKey: "min_quantity",
        header: "Minimum",
        enableSorting: false,
        cell: ({ row }) => row.original.min_quantity,
      },
      {
        id: "status",
        header: "Stock Status",
        cell: ({ row }) => stockBadge(row.original),
      },
      {
        accessorKey: "last_restocked",
        id: "lastRestocked",
        header: "Last Restocked",
        cell: ({ row }) => formatDate(row.original.last_restocked),
      },
      {
        id: "expiry",
        header: "Expiry",
        cell: ({ row }) => expiryBadge(row.original),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setAdjustItem(row.original);
              setAdjustOpen(true);
            }}
          >
            Adjust stock
          </Button>
        ),
      },
    ],
    [],
  );

  const pageCount = Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize));
  const table = useTable({
    features: dataTableFeatures,
    data: visibleItems,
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
  const shouldVirtualize = rows.length > 24;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 84,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  const paginationProps = {
    pageIndex: pagination.pageIndex,
    pageCount,
    canPreviousPage: pagination.pageIndex > 0,
    canNextPage: data.pageInfo.hasMore,
    onPreviousPage: () => table.previousPage(),
    onNextPage: () => table.nextPage(),
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Input
          aria-label="Search inventory"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, category, restock date"
          className="md:max-w-md"
        />
        <div className="flex flex-wrap gap-2">
          <Toggle variant="outline" pressed={lowStockOnly} onPressedChange={setLowStockOnly}>
            Low stock only
          </Toggle>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              exportToCsv(
                `inventory-${new Date().toISOString().split("T")[0]}.csv`,
                visibleItems.map((item) => ({
                  id: item.id,
                  name: item.name,
                  category: item.category,
                  quantity: item.quantity,
                  unit: item.unit,
                  min_quantity: item.min_quantity,
                  status: isLowStock(item) ? "Low stock" : "OK",
                  last_restocked: item.last_restocked ?? "",
                  expiry_date: item.expiry_date ?? "",
                })),
                [
                  { key: "id", label: "ID" },
                  { key: "name", label: "Name" },
                  { key: "category", label: "Category" },
                  { key: "quantity", label: "Quantity" },
                  { key: "unit", label: "Unit" },
                  { key: "min_quantity", label: "Minimum" },
                  { key: "status", label: "Status" },
                  { key: "last_restocked", label: "Last Restocked" },
                  { key: "expiry_date", label: "Expiry" },
                ],
              );
              toastManager.add({
                type: "success",
                title: `Exported ${visibleItems.length} inventory items`,
              });
            }}
            data-testid="export-inventory-csv"
          >
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        </div>
      </div>

      {inventoryQuery.error ? (
        <Alert>
          <AlertDescription>
            Inventory could not be loaded. Check backend access and try again.
          </AlertDescription>
        </Alert>
      ) : null}

      <p className="text-sm text-muted-foreground">
        {data.pageInfo.total} total items · {visibleItems.filter(isLowStock).length} low-stock on
        this page · {visibleItems.length} inventory items visible
      </p>

      <div className="hidden md:block">
        <CardFrame>
          <Table
            variant="card"
            render={<div ref={scrollRef} className="max-h-[72vh] overflow-auto" />}
          >
            <DataTableHeader table={table} sticky />
            <DataTableBody
              table={table}
              emptyText="No inventory items found"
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
          <RecordListEmpty>No inventory items found</RecordListEmpty>
        ) : (
          rows.map((row) => {
            const item = row.original;
            return (
              <RecordCard
                key={row.id}
                title={item.name}
                description={item.category}
                aside={stockBadge(item)}
                fields={[
                  {
                    label: "Quantity",
                    value: (
                      <span className={isLowStock(item) ? "font-medium text-muted-foreground" : "font-medium"}>
                        {item.quantity} {item.unit}
                      </span>
                    ),
                  },
                  { label: "Minimum", value: item.min_quantity },
                ]}
                details={
                  <>
                    <span>Category: {item.category}</span>
                    <span>Last restocked: {formatDate(item.last_restocked)}</span>
                  </>
                }
                footer={
                  item.last_restocked
                    ? `Restocked ${formatDate(item.last_restocked)}`
                    : "No restock date"
                }
                expanded={expandedId === item.id}
                onExpandedChange={(open) => setExpandedId(open ? item.id : null)}
              />
            );
          })
        )}
        <DataTablePagination {...paginationProps} />
      </div>
      <AdjustStockDialog
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        item={adjustItem}
        runtime={webRuntime}
        onSuccess={() => {
          /* invalidate query if needed */
        }}
      />
    </div>
  );
}
