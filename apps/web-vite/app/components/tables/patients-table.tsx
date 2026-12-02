import * as React from "react";
import { useTable, type SortingState, type RowSelectionState } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { type Patient } from "@khanect/data-layer";
import { Button, CardFrame, Table } from "@khanect/ui";
import { EyeIcon } from "lucide-react";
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

export interface PatientsTableProps {
  patients: Patient[];
  onView?: (patient: Patient) => void;
  onNavigate?: (patientId: string) => void;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function fullName(patient: Patient) {
  return `${patient.first_name} ${patient.last_name}`.trim();
}

export function PatientsTable({ patients, onView, onNavigate }: PatientsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "name", desc: false }]);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const openPatient = React.useCallback(
    (patient: Patient) => {
      if (onNavigate) {
        onNavigate(patient.id);
        return;
      }
      onView?.(patient);
    },
    [onNavigate, onView],
  );

  const columns = React.useMemo<DataTableColumn<Patient>[]>(
    () => [
      selectionColumn<Patient>({
        selectAllLabel: "Select all patients on this page",
        rowLabel: (patient) => `Select ${fullName(patient)}`,
      }),
      {
        accessorFn: (patient) => fullName(patient),
        id: "name",
        header: "Name",
        sortFn: "text",
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium text-foreground">{fullName(row.original)}</span>
            <span className="text-xs text-muted-foreground">{row.original.email ?? "No email"}</span>
          </div>
        ),
      },
      {
        accessorKey: "phone",
        header: "Phone",
        enableSorting: false,
        cell: ({ row }) => row.original.phone ?? "—",
      },
      {
        accessorKey: "abha_id",
        header: "ABHA ID",
        enableSorting: false,
        cell: ({ row }) => row.original.abha_id ?? "—",
      },
      {
        accessorKey: "created_at",
        id: "createdAt",
        header: "Created",
        sortFn: "text",
        cell: ({ row }) => formatDate(row.original.created_at),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <Button
            variant="outline"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              openPatient(row.original);
            }}
          >
            <EyeIcon data-icon="inline-start" />
            View
          </Button>
        ),
      },
    ],
    [openPatient],
  );

  // Sorting runs in the table (v9 sorted row model): the list arrives whole from the route.
  const table = useTable({
    features: dataTableFeatures,
    data: patients,
    columns,
    state: { sorting, rowSelection },
    ...DATA_TABLE_SELECTION_OPTIONS,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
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

  return (
    <div className="flex flex-col gap-4">
      <div className="hidden md:block">
        <CardFrame>
          <Table
            variant="card"
            render={<div ref={scrollRef} className="max-h-[72vh] overflow-auto" />}
          >
            <DataTableHeader table={table} sticky />
            <DataTableBody
              table={table}
              emptyText="No patients found"
              rowVirtualizer={shouldVirtualize ? rowVirtualizer : null}
              // The row opens the patient by click, Enter or Space. It is not role="button": a
              // button's descendants are presentational, which would hide its checkbox and View
              // button from assistive tech (View is the named action for screen readers).
              rowProps={(row) => ({
                tabIndex: 0,
                onClick: () => openPatient(row.original),
                onKeyDown: (event) => {
                  // Keys pressed on the row's checkbox or View button are theirs, not the row's.
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openPatient(row.original);
                  }
                },
                className:
                  "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              })}
            />
          </Table>
        </CardFrame>
      </div>

      {/* Mobile Cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {rows.length === 0 ? (
          <RecordListEmpty>No patients found</RecordListEmpty>
        ) : (
          rows.map((row) => {
            const patient = row.original;
            return (
              <RecordCard
                key={row.id}
                title={fullName(patient)}
                description={patient.email ?? "No email on file"}
                aside={<RowSelectCheckbox row={row} label={`Select ${fullName(patient)}`} />}
                fields={[
                  { label: "Phone", value: patient.phone ?? "—" },
                  { label: "ABHA", value: patient.abha_id ?? "—" },
                ]}
                details={
                  <>
                    <span>Created {formatDate(patient.created_at)}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        openPatient(patient);
                      }}
                    >
                      <EyeIcon data-icon="inline-start" />
                      Open patient
                    </Button>
                  </>
                }
                footer={patient.abha_id ? `ABHA ${patient.abha_id}` : "No ABHA ID"}
                expanded={expandedId === patient.id}
                onExpandedChange={(open) => setExpandedId(open ? patient.id : null)}
                onOpen={onNavigate ? () => openPatient(patient) : undefined}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
