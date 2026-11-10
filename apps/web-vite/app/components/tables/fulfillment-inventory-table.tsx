import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type InventoryItem,
  type FulfillmentInventoryListInput,
  fulfillmentInventoryQueryOptions,
  useTenantSessionQuery,
} from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import {
  Card,
  CardPanel,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Alert,
  AlertDescription,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
  toastManager,
} from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { DownloadIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import { AdjustStockDialog } from "../fulfillment/AdjustStockDialog";
import { differenceInDays, parseISO } from "date-fns";

const webRuntime = createWebRuntime();
const DEFAULT_PAGE_SIZE = 25;

export const FULFILLMENT_INVENTORY_DEFAULT_INPUT: FulfillmentInventoryListInput = {
  sortBy: "name",
  sortDirection: "asc",
  limit: DEFAULT_PAGE_SIZE,
  offset: 0,
};

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

function isLowStock(item: InventoryItem) {
  const threshold = item.reorder_point ?? item.min_quantity ?? 0;
  return item.quantity <= threshold;
}

function expiryBadge(item: InventoryItem) {
  if (!item.expiry_date) return <Badge variant="outline">—</Badge>;
  const days = differenceInDays(parseISO(item.expiry_date), new Date());
  if (days < 0)
    return (
      <Badge className="bg-destructive/10 text-destructive border border-destructive/20">
        Expired
      </Badge>
    );
  if (days <= 30)
    return (
      <Badge className="bg-muted text-muted-foreground border border-border/20">
        Expiring soon
      </Badge>
    );
  return <Badge className="bg-primary/10 text-primary border border-primary/20">{days} days</Badge>;
}

function formatDate(value?: string) {
  return value
    ? new Date(value).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" })
    : "—";
}

function stockTone(item: InventoryItem) {
  return isLowStock(item) ? "bg-secondary/15 text-muted-foreground" : "bg-primary/15 text-primary";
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
  const rows = React.useMemo(
    () => (lowStockOnly ? data.items.filter(isLowStock) : data.items),
    [data.items, lowStockOnly],
  );

  React.useEffect(() => {
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }));
  }, [search, sorting]);

  const columns = React.useMemo<ColumnDef<InventoryItem>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Item{" "}
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="font-medium text-foreground">{row.original.name}</div>
            <div className="text-xs text-muted-foreground">{row.original.category}</div>
          </div>
        ),
      },
      { accessorKey: "category", header: "Category", cell: ({ row }) => row.original.category },
      {
        accessorKey: "quantity",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Quantity{" "}
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
        cell: ({ row }) => (
          <div className={cn("font-medium", isLowStock(row.original) && "text-muted-foreground")}>
            {row.original.quantity} {row.original.unit}
          </div>
        ),
      },
      {
        accessorKey: "min_quantity",
        header: "Minimum",
        cell: ({ row }) => row.original.min_quantity,
      },
      {
        id: "status",
        header: "Stock Status",
        cell: ({ row }) => (
          <Badge className={cn("border-transparent", stockTone(row.original))}>
            {isLowStock(row.original) ? "Low stock" : "OK"}
          </Badge>
        ),
      },
      {
        accessorKey: "last_restocked",
        id: "lastRestocked",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1"
            onClick={column.getToggleSortingHandler()}
          >
            Last Restocked{" "}
            <span className="text-xs text-muted-foreground">
              {column.getIsSorted() === "asc" ? "↑" : column.getIsSorted() === "desc" ? "↓" : "↕"}
            </span>
          </button>
        ),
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

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, pagination },
    manualSorting: true,
    manualPagination: true,
    pageCount: Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize)),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    onSortingChange: (updater) => setSorting((current) => resolveUpdater(updater, current)),
    onPaginationChange: (updater) => setPagination((current) => resolveUpdater(updater, current)),
  });

  const desktopRows = table.getRowModel().rows;
  const shouldVirtualize = desktopRows.length > 24;
  const rowVirtualizer = useVirtualizer({
    count: desktopRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 84,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  return (
    <div className="gap-y-4">
      <div className="flex flex-col gap-3 rounded-3xl border bg-card shadow-xs p-4 md:flex-row md:items-center md:justify-between">
        <Input
          aria-label="Search inventory"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, category, restock date"
          className="md:max-w-md"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={lowStockOnly ? "secondary" : "outline"}
            onClick={() => setLowStockOnly((current) => !current)}
          >
            Low stock only
          </Button>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => {
              exportToCsv(
                `inventory-${new Date().toISOString().split("T")[0]}.csv`,
                rows.map((item) => ({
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
                title: `Exported ${rows.length} inventory items`,
              });
            }}
            data-testid="export-inventory-csv"
          >
            <DownloadIcon data-icon="inline-end" />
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

      <div className="grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
        <div className="rounded-3xl border bg-card px-4 py-3 shadow-xs">
          {data.pageInfo.total} total items
        </div>
        <div className="rounded-3xl border bg-card px-4 py-3 shadow-xs">
          {rows.filter(isLowStock).length} low-stock on this page
        </div>
        <div className="rounded-3xl border bg-card px-4 py-3 shadow-xs">
          Page {pagination.pageIndex + 1} of{" "}
          {Math.max(1, Math.ceil(data.pageInfo.total / pagination.pageSize))}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{rows.length} inventory items visible</span>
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setPagination((current) => ({ ...current, pageIndex: current.pageIndex + 1 }))
            }
            disabled={!data.pageInfo.hasMore}
          >
            Next
          </Button>
        </div>
      </div>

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
                    <TableHead key={header.id}>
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
                    No inventory items found
                  </TableCell>
                </TableRow>
              ) : shouldVirtualize ? (
                rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = desktopRows[virtualRow.index];
                  const lowStock = isLowStock(row.original);
                  return (
                    <TableRow
                      key={row.id}
                      className={cn(
                        "absolute left-0 right-0 border-b bg-background/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50",
                        lowStock && "border-l-4 border-l-warning",
                      )}
                      style={{ transform: `translateY(${virtualRow.start}px)`, width: "100%" }}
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
                desktopRows.map((row) => {
                  const lowStock = isLowStock(row.original);
                  return (
                    <TableRow
                      key={row.id}
                      className={cn(
                        "transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/50",
                        lowStock && "border-l-4 border-l-warning bg-secondary/5",
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="whitespace-nowrap">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="gap-y-3 md:hidden">
        {rows.length === 0 ? (
          <div className="rounded-3xl border bg-card shadow-xs p-6 text-center text-sm text-muted-foreground">
            No inventory items found
          </div>
        ) : (
          rows.map((item) => {
            const expanded = expandedId === item.id;
            const lowStock = isLowStock(item);
            return (
              <Card
                key={item.id}
                className={cn(
                  "overflow-hidden border border-border/70 transition-all duration-300",
                  lowStock && "border-border/40 ring-1 ring-warning/20",
                  expanded && "ring-1 ring-primary/20",
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(expanded ? null : item.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle>{item.name}</CardTitle>
                      <CardDescription className="truncate">{item.category}</CardDescription>
                    </div>
                    <Badge className={cn("border-transparent", stockTone(item))}>
                      {lowStock ? "Low stock" : "OK"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardPanel>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Quantity
                      </div>
                      <div className={cn("font-medium", lowStock && "text-muted-foreground")}>
                        {item.quantity} {item.unit}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">
                        Minimum
                      </div>
                      <div>{item.min_quantity}</div>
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
                    <div className="min-h-0 gap-y-2 text-sm text-muted-foreground">
                      <div>Category: {item.category}</div>
                      <div>Last restocked: {formatDate(item.last_restocked)}</div>
                    </div>
                  </div>
                </CardPanel>
                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">
                    {item.last_restocked
                      ? `Restocked ${formatDate(item.last_restocked)}`
                      : "No restock date"}
                  </span>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto px-0 text-xs"
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                  >
                    {expanded ? "Collapse" : "Expand"}
                  </Button>
                </CardFooter>
              </Card>
            );
          })
        )}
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
