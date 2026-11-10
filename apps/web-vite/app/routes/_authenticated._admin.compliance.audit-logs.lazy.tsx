import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { cn } from "@/lib/utils";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
import {
  CalendarIcon,
  ClipboardListIcon,
  FunnelIcon,
  RefreshCwIcon,
  SearchIcon,
} from "lucide-react";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/audit-logs")({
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

const ACTION_FILTER_ITEMS: ReadonlyArray<{ label: string; value: "all" | AuditEntry["action"] }> = [
  { label: "All Actions", value: "all" },
  { label: "Create", value: "create" },
  { label: "Update", value: "update" },
  { label: "Delete", value: "delete" },
  { label: "View", value: "view" },
];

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
  create: "bg-primary/10 text-primary border-primary/20",
  update: "bg-muted text-muted-foreground dark:bg-muted dark:text-muted-foreground",
  delete: "bg-destructive/10 text-destructive border-destructive/20",
  view: "bg-muted text-muted-foreground border-border/20",
};

function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filteredEntries = useMemo(() => {
    return MOCK_ENTRIES.filter((entry) => {
      const matchesAction = actionFilter === "all" || entry.action === actionFilter;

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
    <PageSurface>
      {/* Header */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ClipboardListIcon className="size-4" />
            </span>
            Audit Logs
          </span>
        }
        description="DPDP-compliant audit trail for all data access and modifications"
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
        <div className="flex items-center gap-2">
          <FunnelIcon className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters</span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-7 gap-1.5 text-xs"
              onClick={handleReset}
            >
              <RefreshCwIcon data-icon="inline-start" />
              Reset
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <InputGroup className="flex-1 min-w-48">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              placeholder="Search by user or resource..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>

          {/* Action filter */}
          <Select
            items={ACTION_FILTER_ITEMS}
            value={actionFilter}
            onValueChange={(v) => setActionFilter(v ?? "all")}
          >
            <SelectTrigger className="h-9 w-36 text-sm">
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectPopup>
              {ACTION_FILTER_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>

          {/* Date range */}
          <div className="flex items-center gap-2">
            <InputGroup className="w-36">
              <InputGroupAddon>
                <CalendarIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                placeholder="From"
              />
            </InputGroup>
            <span className="text-sm text-muted-foreground">to</span>
            <InputGroup className="w-36">
              <InputGroupAddon>
                <CalendarIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                placeholder="To"
              />
            </InputGroup>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border bg-card">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <span className="text-sm font-medium">
            {filteredEntries.length} {filteredEntries.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ClipboardListIcon className="size-8 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No audit entries match the current filters.
            </p>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" className="mt-2 h-7 text-xs" onClick={handleReset}>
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
                      className={cn("text-xs capitalize border-0", ACTION_COLORS[entry.action])}
                    >
                      {entry.action}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{entry.resource}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{entry.details}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </PageSurface>
  );
}
