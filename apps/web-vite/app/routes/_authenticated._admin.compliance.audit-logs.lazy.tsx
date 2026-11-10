import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  Badge,
  type BadgeProps,
  Button,
  Card,
  CardAction,
  CardHeader,
  CardPanel,
  CardTitle,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { DataCard, PageHeader, PageSurface } from "../components/shell/PageSurface";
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

/** coss Badge per action: deletes keep their red tint; nothing else gains a status colour. */
const ACTION_BADGE_VARIANTS: Record<AuditEntry["action"], BadgeProps["variant"]> = {
  create: "default",
  update: "secondary",
  delete: "destructive",
  view: "outline",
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
      <PageHeader
        title="Audit Logs"
        description="DPDP-compliant audit trail for all data access and modifications"
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <FunnelIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            Filters
          </CardTitle>
          {hasActiveFilters && (
            <CardAction>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RefreshCwIcon data-icon="inline-start" />
                Reset
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardPanel className="flex flex-wrap items-center gap-3">
          <InputGroup className="min-w-48 flex-1">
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

          <Select
            items={ACTION_FILTER_ITEMS}
            value={actionFilter}
            onValueChange={(v) => setActionFilter(v ?? "all")}
          >
            <SelectTrigger className="w-36">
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
        </CardPanel>
      </Card>

      <DataCard
        title={`${filteredEntries.length} ${filteredEntries.length === 1 ? "entry" : "entries"}`}
        layout={filteredEntries.length === 0 ? "panel" : "table"}
      >
        {filteredEntries.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ClipboardListIcon />
              </EmptyMedia>
              <EmptyDescription>No audit entries match the current filters.</EmptyDescription>
            </EmptyHeader>
            {hasActiveFilters && (
              <EmptyContent>
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Clear filters
                </Button>
              </EmptyContent>
            )}
          </Empty>
        ) : (
          <Table variant="card">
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
                  <TableCell className="text-muted-foreground">
                    {new Date(entry.timestamp).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell className="font-medium">{entry.user}</TableCell>
                  <TableCell>
                    <Badge variant={ACTION_BADGE_VARIANTS[entry.action]} className="capitalize">
                      {entry.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{entry.resource}</TableCell>
                  <TableCell className="text-muted-foreground">{entry.details}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataCard>
    </PageSurface>
  );
}
