import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { cn } from "@/lib/utils";
import {
  ClipboardText,
  MagnifyingGlass,
  Funnel,
  Calendar,
  ArrowClockwise,
} from "@/components/icons/phosphor";

export const Route = createLazyFileRoute(
  "/_authenticated/_admin/compliance/audit-logs"
)({
  component: AuditLogsPage,
  pendingComponent: ContentSkeleton,
});

interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  action: "create" | "update" | "delete" | "view";
  resource: string;
  details: string;
}

const MOCK_ENTRIES: AuditEntry[] = [
  {
    id: "audit-001",
    timestamp: "2026-05-05T09:30:00Z",
    user: "Dr. Priya Sharma",
    action: "view",
    resource: "Patient Record #P-10492",
    details: "Viewed vitals and lab history",
  },
  {
    id: "audit-002",
    timestamp: "2026-05-05T08:45:00Z",
    user: "Nurse Ravi Kumar",
    action: "update",
    resource: "Medication Chart #M-8821",
    details: "Updated dosage for Paracetamol",
  },
  {
    id: "audit-003",
    timestamp: "2026-05-04T18:20:00Z",
    user: "Admin Ananya Patel",
    action: "create",
    resource: "Staff Account #S-4412",
    details: "Created new nursing staff account",
  },
  {
    id: "audit-004",
    timestamp: "2026-05-04T16:10:00Z",
    user: "Dr. Arjun Mehta",
    action: "delete",
    resource: "Draft Report #R-3301",
    details: "Removed obsolete draft report",
  },
  {
    id: "audit-005",
    timestamp: "2026-05-04T14:55:00Z",
    user: "Nurse Sunita Rao",
    action: "view",
    resource: "Bed Board #B-1205",
    details: "Checked bed availability for ICU",
  },
  {
    id: "audit-006",
    timestamp: "2026-05-03T11:30:00Z",
    user: "Dr. Vikram Singh",
    action: "update",
    resource: "Patient Record #P-10488",
    details: "Updated allergy information",
  },
  {
    id: "audit-007",
    timestamp: "2026-05-03T10:15:00Z",
    user: "Admin Karthik Iyer",
    action: "create",
    resource: "Invoice #INV-2026-5543",
    details: "Generated monthly billing invoice",
  },
  {
    id: "audit-008",
    timestamp: "2026-05-02T17:40:00Z",
    user: "Dr. Neha Gupta",
    action: "view",
    resource: "Lab Results #L-9912",
    details: "Reviewed CBC and lipid panel",
  },
  {
    id: "audit-009",
    timestamp: "2026-05-02T09:00:00Z",
    user: "Nurse Deepak Nair",
    action: "delete",
    resource: "Shift Entry #SH-2219",
    details: "Cancelled duplicate shift entry",
  },
  {
    id: "audit-010",
    timestamp: "2026-05-01T15:25:00Z",
    user: "Dr. Priya Sharma",
    action: "update",
    resource: "Surgery Schedule #OR-3321",
    details: "Rescheduled appendectomy to 3 PM",
  },
];

const ACTION_COLORS: Record<string, string> = {
  create: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  update: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  delete: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  view: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400",
};

function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filteredEntries = useMemo(() => {
    return MOCK_ENTRIES.filter((entry) => {
      const matchesAction =
        actionFilter === "all" || entry.action === actionFilter;

      const matchesSearch =
        search.trim() === "" ||
        entry.user.toLowerCase().includes(search.toLowerCase()) ||
        entry.resource.toLowerCase().includes(search.toLowerCase()) ||
        entry.details.toLowerCase().includes(search.toLowerCase());

      const entryDate = new Date(entry.timestamp);
      const fromDate = dateFrom ? new Date(dateFrom) : null;
      const toDate = dateTo ? new Date(dateTo) : null;

      const matchesDateFrom = !fromDate || entryDate >= fromDate;
      const matchesDateTo = !toDate || entryDate <= toDate;

      return matchesAction && matchesSearch && matchesDateFrom && matchesDateTo;
    });
  }, [search, actionFilter, dateFrom, dateTo]);

  const handleReset = () => {
    setSearch("");
    setActionFilter("all");
    setDateFrom("");
    setDateTo("");
  };

  const hasActiveFilters =
    search !== "" || actionFilter !== "all" || dateFrom !== "" || dateTo !== "";

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ClipboardText className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Audit Logs</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          DPDP-compliant audit trail for all data access and modifications
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
        <div className="flex items-center gap-2">
          <Funnel className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters</span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-7 gap-1.5 text-xs"
              onClick={handleReset}
            >
              <ArrowClockwise className="size-3" />
              Reset
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <MagnifyingGlass className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Search by user or resource..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 pl-9 text-sm"
            />
          </div>

          {/* Action filter */}
          <Select value={actionFilter} onValueChange={(v) => setActionFilter(v ?? "all")}>
            <SelectTrigger className="h-9 w-36 text-sm">
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="create">Create</SelectItem>
              <SelectItem value="update">Update</SelectItem>
              <SelectItem value="delete">Delete</SelectItem>
              <SelectItem value="view">View</SelectItem>
            </SelectContent>
          </Select>

          {/* Date range */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Calendar className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="h-9 pl-8 text-sm w-36"
                placeholder="From"
              />
            </div>
            <span className="text-sm text-muted-foreground">to</span>
            <div className="relative">
              <Calendar className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="h-9 pl-8 text-sm w-36"
                placeholder="To"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <span className="text-sm font-medium">
            {filteredEntries.length}{" "}
            {filteredEntries.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ClipboardText className="size-8 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No audit entries match the current filters.
            </p>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 h-7 text-xs"
                onClick={handleReset}
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead className="min-w-48">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">{entry.user}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs capitalize border-0",
                        ACTION_COLORS[entry.action]
                      )}
                    >
                      {entry.action}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {entry.resource}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {entry.details}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
