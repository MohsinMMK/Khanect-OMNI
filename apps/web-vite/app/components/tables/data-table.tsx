import * as React from "react";
import {
  columnSizingFeature,
  columnVisibilityFeature,
  createSortedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  type ColumnDef,
  type Header,
  type Row,
  type RowData,
  type Table as CoreTable,
} from "@tanstack/react-table";
import type { Virtualizer } from "@tanstack/react-virtual";
import { ChevronDownIcon, ChevronUpIcon, SearchIcon, XIcon } from "lucide-react";
import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
  Checkbox,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from "@khanect/ui";

/*
 * Shared parts for the TanStack Table v9 tables in this folder, following the coss table particles
 * (p-table-4 / p-table-8) and the coss Cal.com members page: CardFrame + Table variant="card",
 * Button sort headers with aria-sort, Checkbox selection and coss Pagination.
 *
 * React Compiler: the components below read table state through TanStack builder methods
 * (`row.getIsSelected()`, `column.getIsSorted()`, ...) on objects whose identity does not change
 * when that state changes. Memoising them would render stale checkboxes and sort icons, so they
 * opt out with "use no memo" (see @tanstack/react-table skills/table-state, "Hiding builder reads
 * from the React Compiler").
 */

/** One feature set for every table: sorting (server or client), pagination, selection, sizing. */
export const dataTableFeatures = tableFeatures({
  columnSizingFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
  },
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData>;
export type DataTableRow<TData extends RowData> = Row<DataTableFeatures, TData>;
type DataTableInstance<TData extends RowData> = CoreTable<DataTableFeatures, TData>;

/**
 * Row-selection options every selectable table passes to `useTable`. TanStack Table v9 turns
 * Shift range selection on by default; none of these tables had it, so it stays off.
 */
export const DATA_TABLE_SELECTION_OPTIONS = {
  enableRowSelection: true,
  enableRowRangeSelection: false,
} as const;

/** Stops a click inside an interactive row (or a clickable card header) from reaching it. */
function stopPropagation(event: React.SyntheticEvent) {
  event.stopPropagation();
}

/**
 * Header checkbox state for "select all on this page". In v9 `getIsSomePageRowsSelected()` is also
 * true when every row is selected, so indeterminate means "some, but not all".
 */
export function pageSelectionState<TData extends RowData>(table: DataTableInstance<TData>) {
  const checked = table.getIsAllPageRowsSelected();
  return { checked, indeterminate: table.getIsSomePageRowsSelected() && !checked };
}

/** coss Checkbox bound to one row's selection (table cell and mobile card). */
export function RowSelectCheckbox<TData extends RowData>({
  row,
  label,
}: {
  row: DataTableRow<TData>;
  label: string;
}) {
  "use no memo";
  return (
    <Checkbox
      aria-label={label}
      checked={row.getIsSelected()}
      onCheckedChange={(checked) => row.toggleSelected(checked)}
      onClick={stopPropagation}
      onKeyDown={stopPropagation}
    />
  );
}

/**
 * The leading checkbox column (coss p-table-4): select all on the page, or one row.
 * `selectAllLabel` and `rowLabel` are the checkboxes' full accessible names ("Select Asha Rao").
 */
export function selectionColumn<TData extends RowData>({
  selectAllLabel,
  rowLabel,
  size,
}: {
  selectAllLabel: string;
  rowLabel: (row: TData) => string;
  size?: number;
}): DataTableColumn<TData> {
  return {
    id: "select",
    enableSorting: false,
    ...(size === undefined ? {} : { size }),
    header: ({ table }) => {
      const { checked, indeterminate } = pageSelectionState(table);
      return (
        <Checkbox
          aria-label={selectAllLabel}
          checked={checked}
          indeterminate={indeterminate}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
        />
      );
    },
    cell: ({ row }) => <RowSelectCheckbox row={row} label={rowLabel(row.original)} />,
  };
}

function ariaSort<TData extends RowData>(header: Header<DataTableFeatures, TData>) {
  if (!header.column.getCanSort()) return undefined;
  const sort = header.column.getIsSorted();
  return sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none";
}

/** A header cell: sortable columns get the coss sort Button (label plus direction chevron). */
export function DataTableHead<TData extends RowData>({
  header,
  className,
  style,
}: {
  header: Header<DataTableFeatures, TData>;
  className?: string;
  style?: React.CSSProperties;
}) {
  "use no memo";
  const sort = header.column.getIsSorted();
  const label = header.isPlaceholder
    ? null
    : flexRender(header.column.columnDef.header, header.getContext());

  return (
    <TableHead
      aria-sort={ariaSort(header)}
      className={className}
      colSpan={header.colSpan}
      style={style}
    >
      {header.isPlaceholder || !header.column.getCanSort() ? (
        label
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="-ms-2.5"
          onClick={header.column.getToggleSortingHandler()}
        >
          {label}
          {sort === "asc" ? (
            <ChevronUpIcon aria-hidden="true" data-icon="inline-end" />
          ) : sort === "desc" ? (
            <ChevronDownIcon aria-hidden="true" data-icon="inline-end" />
          ) : null}
        </Button>
      )}
    </TableHead>
  );
}

type TableVirtualizer = Virtualizer<HTMLDivElement, Element>;

/**
 * Header rows. `sticky` pins them while the table scrolls inside its frame; the opaque muted
 * token stands in for the frame's muted layer so scrolled rows do not show through. With a column
 * virtualizer only the visible header cells render (absolutely positioned).
 */
export function DataTableHeader<TData extends RowData>({
  table,
  sticky = false,
  columnVirtualizer,
}: {
  table: DataTableInstance<TData>;
  sticky?: boolean;
  columnVirtualizer?: TableVirtualizer | null;
}) {
  "use no memo";
  return (
    <TableHeader className={sticky ? "sticky top-0 z-10 bg-muted" : undefined}>
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow
          key={headerGroup.id}
          className={columnVirtualizer ? "relative h-11" : undefined}
        >
          {columnVirtualizer
            ? columnVirtualizer.getVirtualItems().map((virtualColumn) => {
                const header = headerGroup.headers[virtualColumn.index];
                return (
                  <DataTableHead
                    key={header.id}
                    header={header}
                    className="absolute"
                    style={{ left: virtualColumn.start, width: virtualColumn.size }}
                  />
                );
              })
            : headerGroup.headers.map((header) => (
                <DataTableHead key={header.id} header={header} />
              ))}
        </TableRow>
      ))}
    </TableHeader>
  );
}

type RowProps = Omit<React.ComponentProps<typeof TableRow>, "children" | "key">;

/**
 * Body rows with the empty state. With a row virtualizer only the visible rows render, between
 * spacer rows; with a column virtualizer only the visible cells do (absolutely positioned).
 */
export function DataTableBody<TData extends RowData>({
  table,
  emptyText,
  rowVirtualizer,
  columnVirtualizer,
  rowProps,
}: {
  table: DataTableInstance<TData>;
  emptyText: React.ReactNode;
  rowVirtualizer?: TableVirtualizer | null;
  columnVirtualizer?: TableVirtualizer | null;
  rowProps?: (row: DataTableRow<TData>) => RowProps;
}) {
  "use no memo";
  const rows = table.getRowModel().rows;
  const width = columnVirtualizer ? columnVirtualizer.getTotalSize() : undefined;
  const columnCount = table.getVisibleLeafColumns().length;

  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell
            colSpan={columnCount}
            className="h-24 text-center text-muted-foreground"
          >
            {emptyText}
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }

  const renderCells = (row: DataTableRow<TData>) => {
    const cells = row.getVisibleCells();
    if (!columnVirtualizer) {
      return cells.map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ));
    }
    return columnVirtualizer.getVirtualItems().map((virtualColumn) => {
      const cell = cells[virtualColumn.index];
      return (
        <TableCell
          key={cell.id}
          className="absolute"
          style={{ left: virtualColumn.start, width: virtualColumn.size }}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      );
    });
  };

  const renderRow = (row: DataTableRow<TData>, style?: React.CSSProperties) => {
    const props = rowProps?.(row) ?? {};
    return (
      <TableRow
        key={row.id}
        data-state={row.getIsSelected() ? "selected" : undefined}
        {...props}
        className={cn(columnVirtualizer && "relative", props.className)}
        style={style ? { ...props.style, ...style } : props.style}
      >
        {renderCells(row)}
      </TableRow>
    );
  };

  if (!rowVirtualizer) {
    return <TableBody style={{ width }}>{rows.map((row) => renderRow(row))}</TableBody>;
  }

  // Rows stay in table flow, so their cells share the header's columns. Spacer rows above and
  // below the window keep the scroll height. Rows whose cells are all absolutely positioned
  // (column virtualization) get their virtual height explicitly.
  const virtualRows = rowVirtualizer.getVirtualItems();
  const paddingTop = virtualRows[0]?.start ?? 0;
  const paddingBottom = rowVirtualizer.getTotalSize() - (virtualRows.at(-1)?.end ?? 0);
  return (
    <TableBody style={{ width }}>
      {paddingTop > 0 && <SpacerRow height={paddingTop} colSpan={columnCount} />}
      {virtualRows.map((virtualRow) =>
        renderRow(rows[virtualRow.index], columnVirtualizer ? { height: virtualRow.size } : undefined),
      )}
      {paddingBottom > 0 && <SpacerRow height={paddingBottom} colSpan={columnCount} />}
    </TableBody>
  );
}

/** Keeps the scroll height for virtual rows outside the window; hidden from assistive tech. */
function SpacerRow({ height, colSpan }: { height: number; colSpan: number }) {
  return (
    <TableRow aria-hidden="true" style={{ height }}>
      <TableCell colSpan={colSpan} className="p-0" />
    </TableRow>
  );
}

/** coss Pagination (p-table-4 footer): page position plus Previous / Next buttons. */
export function DataTablePagination({
  pageIndex,
  pageCount,
  canPreviousPage,
  canNextPage,
  onPreviousPage,
  onNextPage,
  className,
}: {
  pageIndex: number;
  pageCount: number;
  canPreviousPage: boolean;
  canNextPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      <p className="text-sm text-muted-foreground">
        Page {pageIndex + 1} of {pageCount}
      </p>
      <Pagination className="justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              render={
                <Button
                  disabled={!canPreviousPage}
                  onClick={onPreviousPage}
                  size="sm"
                  variant="outline"
                />
              }
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              render={
                <Button disabled={!canNextPage} onClick={onNextPage} size="sm" variant="outline" />
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

/** Table search box: a coss InputGroup with a Clear button while it has a value. */
export function TableSearchInput({
  label,
  value,
  onValueChange,
  placeholder,
  className,
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <InputGroup className={className}>
      <InputGroupAddon>
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        aria-label={label}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
      />
      {value ? (
        <InputGroupAddon align="inline-end">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Clear search"
            onClick={() => onValueChange("")}
          >
            <XIcon aria-hidden="true" />
          </Button>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}

/** Empty state for the mobile card list (coss Empty in a Card). */
export function RecordListEmpty({ children }: { children: React.ReactNode }) {
  return (
    <Card>
      <Empty className="py-6 md:py-6">
        <EmptyHeader>
          <EmptyDescription>{children}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Card>
  );
}

export interface RecordCardField {
  label: string;
  value: React.ReactNode;
}

export interface RecordCardProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Trailing header slot: a selection checkbox or a status Badge. */
  aside?: React.ReactNode;
  fields: RecordCardField[];
  /** Shown when the card is expanded. */
  details: React.ReactNode;
  footer: React.ReactNode;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /**
   * Makes the whole card open the record by click, Enter or Space (it is focusable). Without it,
   * clicking the card header toggles the details instead. The card is not role="button": a
   * button's descendants are presentational, which would hide its checkbox and Expand button.
   */
  onOpen?: () => void;
}

/** The mobile fallback for one table row: a coss Card whose details collapse (coss Collapsible). */
export function RecordCard({
  title,
  description,
  aside,
  fields,
  details,
  footer,
  expanded,
  onExpandedChange,
  onOpen,
}: RecordCardProps) {
  const openProps: React.ComponentProps<typeof Card> = onOpen
    ? {
        tabIndex: 0,
        className:
          "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        onClick: onOpen,
        onKeyDown: (event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen();
          }
        },
      }
    : {};

  // The Collapsible root renders as the Card. It keeps data-slot="card": coss Card spaces its
  // header, panel and footer with selectors keyed on that slot.
  return (
    <Collapsible
      open={expanded}
      onOpenChange={onExpandedChange}
      data-slot="card"
      render={<Card {...openProps} />}
    >
      <CardHeader
        className={onOpen ? undefined : "cursor-pointer"}
        onClick={onOpen ? undefined : () => onExpandedChange(!expanded)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <CardTitle>{title}</CardTitle>
            {description ? (
              <CardDescription className="truncate">{description}</CardDescription>
            ) : null}
          </div>
          {aside}
        </div>
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {fields.map((field) => (
            <div key={field.label} className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{field.label}</dt>
              <dd>{field.value}</dd>
            </div>
          ))}
        </dl>
        <CollapsiblePanel>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">{details}</div>
        </CollapsiblePanel>
      </CardPanel>
      <CardFooter className="justify-between gap-3">
        <span className="text-xs text-muted-foreground">{footer}</span>
        <CollapsibleTrigger
          onClick={stopPropagation}
          render={<Button variant="link" size="sm" className="h-auto px-0 sm:h-auto" />}
        >
          {expanded ? "Collapse" : "Expand"}
        </CollapsibleTrigger>
      </CardFooter>
    </Collapsible>
  );
}
