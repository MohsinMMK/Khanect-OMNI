import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { facilitiesJobsQueryOptions } from "@khanect/data-layer";
import type { FacilitiesJob } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import {
  ClipboardText,
  WarningCircle,
  Warning,
  CheckCircle,
  CircleNotch,
  Wrench,
  Shield,
  Sparkle,
  Clock,
  MagnifyingGlass,
  Funnel,
  CaretRight,
  Faders,
  X,
} from "@/components/icons/phosphor";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@khanect/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@khanect/ui";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";

// ---------------------------------------------------------------------------
// Runtime
// ---------------------------------------------------------------------------

const webRuntime = createWebRuntime();

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export const Route = createLazyFileRoute(
  "/_authenticated/_facilities/facilities",
)({
  component: FacilitiesJobsPage,
  pendingComponent: ContentSkeleton,
});

// ---------------------------------------------------------------------------
// Demo data — shown when the backend returns no jobs
// ---------------------------------------------------------------------------

const now = Date.now();

const DEMO_JOBS: FacilitiesJob[] = [
  {
    id: "demo-1",
    title: "Boiler Room Pressure Check",
    description:
      "Routine pressure inspection of the main boiler unit in the basement. Check safety valves and report any irregularities to the maintenance supervisor immediately.",
    status: "overdue",
    priority: "urgent",
    due_at: new Date(now - 2 * 3600_000).toISOString(),
    created_at: new Date(now - 6 * 3600_000).toISOString(),
  },
  {
    id: "demo-2",
    title: "Emergency Exit Lights — Block B Floor 2 & 3",
    description:
      "Replace faulty emergency exit lights on floors 2 and 3 of Block B. Electrical team standby required. Do not leave until all lights are confirmed operational.",
    status: "in_progress",
    priority: "urgent",
    due_at: new Date(now + 1 * 3600_000).toISOString(),
    created_at: new Date(now - 3 * 3600_000).toISOString(),
  },
  {
    id: "demo-3",
    title: "OPD Room 204 — Post-Patient Deep Clean",
    description:
      "Full sanitization following patient discharge. Include bedding change, floor mopping, and surface disinfection per protocol HK-07.",
    status: "in_progress",
    priority: "high",
    due_at: new Date(now + 2 * 3600_000).toISOString(),
    created_at: new Date(now - 1 * 3600_000).toISOString(),
  },
  {
    id: "demo-4",
    title: "Plumbing Leak — ICU Bathroom Sink",
    description:
      "Minor pipe leak reported near the ICU bathroom sink. Isolate supply line and apply temporary repair until the full maintenance team arrives.",
    status: "pending",
    priority: "high",
    due_at: new Date(now + 1.5 * 3600_000).toISOString(),
    created_at: new Date(now - 45 * 60_000).toISOString(),
  },
  {
    id: "demo-5",
    title: "Security Patrol — Main Building Block C",
    description:
      "Routine security check of all entry/exit points in Block C. Verify badge readers and CCTV are operational. Log in security register.",
    status: "pending",
    priority: "medium",
    due_at: new Date(now + 4 * 3600_000).toISOString(),
    created_at: new Date(now - 30 * 60_000).toISOString(),
  },
  {
    id: "demo-6",
    title: "Lobby Floor Polishing",
    description:
      "Weekly polish and wax of main lobby marble floors. Use approved hospital-grade polish. Schedule during off-peak hours only.",
    status: "pending",
    priority: "low",
    due_at: new Date(now + 8 * 3600_000).toISOString(),
    created_at: new Date(now - 2 * 3600_000).toISOString(),
  },
  {
    id: "demo-7",
    title: "HVAC Filter Replacement — Ward 3",
    description:
      "Quarterly HVAC filter replacement in all patient rooms on Ward 3. Log each replacement in the maintenance register.",
    status: "completed",
    priority: "medium",
    due_at: new Date(now - 1 * 3600_000).toISOString(),
    created_at: new Date(now - 8 * 3600_000).toISOString(),
  },
  {
    id: "demo-8",
    title: "Reception Area Surface Sanitization",
    description:
      "Sanitize all touch surfaces, door handles, and waiting area seating in the main reception per daily protocol.",
    status: "completed",
    priority: "medium",
    due_at: new Date(now - 3 * 3600_000).toISOString(),
    created_at: new Date(now - 10 * 3600_000).toISOString(),
  },
];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type StatusFilter = "all" | "pending" | "in_progress" | "overdue" | "completed";
type SortKey = "dueAt" | "priority" | "createdAt" | "status";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function inferCategory(title: string): "maintenance" | "housekeeping" | "security" | "general" {
  const t = title.toLowerCase();
  if (/boiler|pipe|plumb|electr|repair|fix|broken|leak|hvac|generator|filter|wiring|lift|elevator/.test(t))
    return "maintenance";
  if (/clean|mop|sweep|sanitiz|linen|laundry|room|ward|bathroom|disinfect|polish|lobby/.test(t))
    return "housekeeping";
  if (/patrol|lock|access|badge|visitor|door|surveillance|fire|cctv|security/.test(t))
    return "security";
  return "general";
}

function CategoryIcon({ title, className }: { title: string; className?: string }) {
  const cat = inferCategory(title);
  if (cat === "maintenance") return <Wrench className={className} />;
  if (cat === "housekeeping") return <Sparkle className={className} />;
  if (cat === "security") return <Shield className={className} />;
  return <ClipboardText className={className} />;
}

function categoryPillClass(title: string): string {
  const cat = inferCategory(title);
  if (cat === "maintenance") return "bg-warning/10 text-warning";
  if (cat === "housekeeping") return "bg-primary/10 text-primary";
  if (cat === "security") return "bg-info/10 text-info";
  return "bg-muted text-muted-foreground";
}

function priorityAccentClass(priority: FacilitiesJob["priority"], status: FacilitiesJob["status"]): string {
  if (status === "overdue") return "border-l-4 border-l-destructive";
  switch (priority) {
    case "urgent": return "border-l-4 border-l-destructive";
    case "high":   return "border-l-4 border-l-warning";
    case "medium": return "border-l-4 border-l-primary";
    default:       return "border-l-4 border-l-border";
  }
}

function StatusBadge({ status }: { status: FacilitiesJob["status"] }) {
  switch (status) {
    case "in_progress":
      return (
        <Badge className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/10">
          In Progress
        </Badge>
      );
    case "completed":
      return (
        <Badge className="bg-success/10 text-success border border-success/20 hover:bg-success/10">
          Completed
        </Badge>
      );
    case "overdue":
      return (
        <Badge className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/10">
          Overdue
        </Badge>
      );
    default:
      return <Badge variant="secondary">Pending</Badge>;
  }
}

function PriorityBadge({ priority }: { priority: FacilitiesJob["priority"] }) {
  switch (priority) {
    case "urgent":
      return (
        <Badge className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/10">
          Urgent
        </Badge>
      );
    case "high":
      return (
        <Badge className="bg-warning/10 text-warning border border-warning/20 hover:bg-warning/10">
          High
        </Badge>
      );
    case "medium":
      return (
        <Badge className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/10">
          Medium
        </Badge>
      );
    default:
      return <Badge variant="secondary">Low</Badge>;
  }
}

function formatDueTime(dueAt: string | undefined): { label: string; overdue: boolean } {
  if (!dueAt) return { label: "No due date", overdue: false };
  const diff = new Date(dueAt).getTime() - Date.now();
  const absMin = Math.abs(diff) / 60_000;
  const overdue = diff < 0;
  if (absMin < 60) {
    const m = Math.round(absMin);
    return { label: overdue ? `${m}m ago` : `Due in ${m}m`, overdue };
  }
  const h = Math.round(absMin / 60);
  if (h < 24) {
    return { label: overdue ? `${h}h ago` : `Due in ${h}h`, overdue };
  }
  return {
    label: new Date(dueAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    overdue,
  };
}

function formatRelative(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const min = diff / 60_000;
  if (min < 60) return `${Math.round(min)}m ago`;
  const h = min / 60;
  if (h < 24) return `${Math.round(h)}h ago`;
  return new Date(isoStr).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

const PRIORITY_ORDER: Record<FacilitiesJob["priority"], number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function sortJobs(jobs: FacilitiesJob[], key: SortKey): FacilitiesJob[] {
  return [...jobs].sort((a, b) => {
    switch (key) {
      case "priority":
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      case "dueAt":
        return (a.due_at ?? "").localeCompare(b.due_at ?? "");
      case "status":
        return a.status.localeCompare(b.status);
      default:
        return b.created_at.localeCompare(a.created_at);
    }
  });
}

// ---------------------------------------------------------------------------
// Job Card
// ---------------------------------------------------------------------------

function JobCard({
  job,
  onOpen,
}: {
  job: FacilitiesJob;
  onOpen: (job: FacilitiesJob) => void;
}) {
  const due = formatDueTime(job.due_at);

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md rounded-xl overflow-hidden",
        priorityAccentClass(job.priority, job.status),
      )}
      onClick={() => onOpen(job)}
    >
      <CardContent className="p-0">
        {/* Row 1: Title + badges */}
        <div className="flex items-start gap-3 p-4 pb-2">
          <div
            className={cn(
              "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
              categoryPillClass(job.title),
            )}
          >
            <CategoryIcon title={job.title} className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold leading-snug">
              {job.title}
            </h3>
            {job.description && (
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {job.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <StatusBadge status={job.status} />
            <PriorityBadge priority={job.priority} />
          </div>
        </div>

        {/* Row 2: Meta */}
        <div className="flex items-center gap-2 px-4 py-1.5 text-xs text-muted-foreground">
          {job.due_at && (
            <>
              <Clock className="size-3 shrink-0" />
              <span
                className={cn(
                  "font-medium",
                  due.overdue && "text-destructive",
                )}
              >
                {due.label}
              </span>
            </>
          )}
        </div>

        {/* Row 3: Footer */}
        <div className="flex items-center justify-between px-4 pb-4 pt-1">
          <span className="text-xs text-muted-foreground">
            {job.status === "in_progress"
              ? `Started ${formatRelative(job.created_at)}`
              : `Assigned ${formatRelative(job.created_at)}`}
          </span>
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {job.status === "pending" && (
              <Button size="sm" variant="outline" className="h-7 text-xs">
                Start Job
              </Button>
            )}
            {job.status === "in_progress" && (
              <Button
                size="sm"
                className={cn(
                  "h-7 text-xs",
                  "bg-success/10 text-success border border-success/20 hover:bg-success/20",
                )}
              >
                Mark Done
              </Button>
            )}
            {(job.status === "overdue") && (
              <Button size="sm" variant="destructive" className="h-7 text-xs">
                Start Now
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => onOpen(job)}
            >
              Details
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Job section (collapsible group)
// ---------------------------------------------------------------------------

function JobSection({
  label,
  jobs,
  labelClass,
  icon,
  defaultOpen = true,
  onOpenJob,
}: {
  label: string;
  jobs: FacilitiesJob[];
  labelClass?: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  onOpenJob: (job: FacilitiesJob) => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (jobs.length === 0) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full items-center gap-2 py-2 text-left">
        <CaretRight
          className={cn(
            "size-3.5 shrink-0 transition-transform duration-200 text-muted-foreground",
            open && "rotate-90",
          )}
        />
        {icon}
        <span className={cn("text-xs font-semibold uppercase tracking-wide", labelClass)}>
          {label}
        </span>
        <Badge variant="secondary" className="ml-1 text-xs">
          {jobs.length}
        </Badge>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-3 pb-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onOpen={onOpenJob} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

// ---------------------------------------------------------------------------
// Detail Sheet
// ---------------------------------------------------------------------------

function JobDetailSheet({
  job,
  open,
  onClose,
}: {
  job: FacilitiesJob | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!job) return null;
  const due = formatDueTime(job.due_at);
  const cat = inferCategory(job.title);
  const catLabel = cat === "general" ? "General" : cat.charAt(0).toUpperCase() + cat.slice(1);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="flex w-[480px] flex-col gap-0 p-0 sm:max-w-[480px]"
      >
        {/* Header */}
        <SheetHeader className="border-b border-border px-6 pb-4 pt-6">
          <div className="flex items-start gap-3 pr-8">
            <div
              className={cn(
                "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg",
                categoryPillClass(job.title),
              )}
            >
              <CategoryIcon title={job.title} className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <SheetTitle className="text-sm font-semibold leading-snug">
                {job.title}
              </SheetTitle>
              <SheetDescription className="sr-only">
                Job details for {job.title}
              </SheetDescription>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <StatusBadge status={job.status} />
                <PriorityBadge priority={job.priority} />
              </div>
            </div>
          </div>
        </SheetHeader>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">
          {/* Description */}
          {job.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {job.description}
            </p>
          )}

          <Separator />

          {/* Metadata grid */}
          <dl className="grid grid-cols-2 gap-y-4 text-sm">
            <div>
              <dt className="mb-0.5 text-xs text-muted-foreground">Category</dt>
              <dd className="font-medium">{catLabel}</dd>
            </div>
            <div>
              <dt className="mb-0.5 text-xs text-muted-foreground">Priority</dt>
              <dd>
                <PriorityBadge priority={job.priority} />
              </dd>
            </div>
            <div>
              <dt className="mb-0.5 text-xs text-muted-foreground">Due</dt>
              <dd
                className={cn(
                  "font-medium",
                  due.overdue ? "text-destructive" : "",
                )}
              >
                {job.due_at
                  ? new Date(job.due_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="mb-0.5 text-xs text-muted-foreground">Assigned</dt>
              <dd className="font-mono text-xs text-muted-foreground">
                {job.assigned_to ? job.assigned_to.slice(0, 8) + "…" : "—"}
              </dd>
            </div>
            <div>
              <dt className="mb-0.5 text-xs text-muted-foreground">Created</dt>
              <dd className="text-muted-foreground">
                {new Date(job.created_at).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </dd>
            </div>
            <div>
              <dt className="mb-0.5 text-xs text-muted-foreground">Job ID</dt>
              <dd className="font-mono text-xs text-muted-foreground">
                {job.id.slice(0, 8)}…
              </dd>
            </div>
          </dl>

          <Separator />

          {/* Status timeline */}
          <div>
            <p className="mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Progress
            </p>
            <div className="flex items-center gap-0">
              {(["Assigned", "In Progress", "Done"] as const).map((step, i) => {
                const reached =
                  step === "Assigned"
                    ? true
                    : step === "In Progress"
                      ? job.status === "in_progress" || job.status === "completed"
                      : job.status === "completed";
                return (
                  <div key={step} className="flex items-center">
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={cn(
                          "size-2.5 rounded-full transition-colors",
                          reached ? "bg-primary" : "bg-border",
                        )}
                      />
                      <span className="text-xs text-muted-foreground">{step}</span>
                    </div>
                    {i < 2 && (
                      <div
                        className={cn(
                          "mb-3.5 h-px w-16 transition-colors",
                          reached && (step === "Assigned" ? job.status !== "pending" : job.status === "completed")
                            ? "bg-primary"
                            : "bg-border",
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <SheetFooter className="border-t border-border px-6 py-4">
          <div className="flex w-full items-center justify-between">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <div className="flex gap-2">
              {job.status === "pending" && (
                <Button size="sm">Start Job</Button>
              )}
              {job.status === "in_progress" && (
                <>
                  <Button variant="outline" size="sm">
                    Reassign
                  </Button>
                  <Button
                    size="sm"
                    className="bg-success/10 text-success border border-success/20 hover:bg-success/20"
                  >
                    Mark Done
                  </Button>
                </>
              )}
              {job.status === "overdue" && (
                <>
                  <Button variant="outline" size="sm">
                    Reassign
                  </Button>
                  <Button size="sm" variant="destructive">
                    Start Now
                  </Button>
                </>
              )}
            </div>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// ---------------------------------------------------------------------------
// Stat Tile
// ---------------------------------------------------------------------------

function StatTile({
  label,
  count,
  icon,
  valueClass,
}: {
  label: string;
  count: number;
  icon: React.ReactNode;
  valueClass?: string;
}) {
  return (
    <Card className="rounded-xl">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          {icon}
        </div>
        <div className="min-w-0">
          <p className={cn("text-xl font-semibold tabular-nums leading-none", valueClass)}>
            {count}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground truncate">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

function FacilitiesJobsPage() {
  const { data } = useSuspenseQuery(facilitiesJobsQueryOptions(webRuntime));

  // Use demo data when no real jobs are available
  const allJobs = data.jobs.length > 0 ? data.jobs : DEMO_JOBS;

  // UI state
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("dueAt");
  const [selectedJob, setSelectedJob] = useState<FacilitiesJob | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Derived counts
  const counts = useMemo(
    () => ({
      all: allJobs.length,
      pending: allJobs.filter((j) => j.status === "pending").length,
      in_progress: allJobs.filter((j) => j.status === "in_progress").length,
      overdue: allJobs.filter((j) => j.status === "overdue").length,
      completed: allJobs.filter((j) => j.status === "completed").length,
    }),
    [allJobs],
  );

  // Filtered + sorted list
  const filteredJobs = useMemo(() => {
    let jobs = allJobs;
    if (statusFilter !== "all") {
      jobs = jobs.filter((j) => j.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          (j.description ?? "").toLowerCase().includes(q),
      );
    }
    return sortJobs(jobs, sortKey);
  }, [allJobs, statusFilter, search, sortKey]);

  // Grouped sections (only in "all" view)
  const urgentOverdue = useMemo(
    () =>
      filteredJobs.filter(
        (j) => j.status === "overdue" || j.priority === "urgent",
      ),
    [filteredJobs],
  );
  const inProgress = useMemo(
    () =>
      filteredJobs.filter(
        (j) => j.status === "in_progress" && j.priority !== "urgent",
      ),
    [filteredJobs],
  );
  const pending = useMemo(
    () =>
      filteredJobs.filter(
        (j) => j.status === "pending" && j.priority !== "urgent",
      ),
    [filteredJobs],
  );
  const completed = useMemo(
    () => filteredJobs.filter((j) => j.status === "completed"),
    [filteredJobs],
  );

  const isFiltered = statusFilter !== "all" || search.trim() !== "";
  const showEmpty = filteredJobs.length === 0;

  function openJob(job: FacilitiesJob) {
    setSelectedJob(job);
    setSheetOpen(true);
  }

  const SORT_LABELS: Record<SortKey, string> = {
    dueAt: "Due Date",
    priority: "Priority",
    createdAt: "Created Date",
    status: "Status",
  };

  return (
    <div className="flex flex-col gap-5 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Jobs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your housekeeping, maintenance, and security tasks
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <MagnifyingGlass className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search jobs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-44 pl-8 text-sm focus:w-56 transition-all duration-200"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm" className="h-9 gap-1.5">
                <Faders className="size-3.5" />
                {SORT_LABELS[sortKey]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuGroup>
                {(Object.entries(SORT_LABELS) as [SortKey, string][]).map(([key, label]) => (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => setSortKey(key)}
                    className={cn(sortKey === key && "text-primary font-medium")}
                  >
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Warning banner */}
      {data.warning && (
        <Alert>
          <WarningCircle className="size-4 text-warning" />
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          label="Total Jobs"
          count={counts.all}
          icon={<ClipboardText className="size-4 text-muted-foreground" />}
        />
        <StatTile
          label="Overdue"
          count={counts.overdue}
          icon={<Warning className="size-4 text-destructive" />}
          valueClass={counts.overdue > 0 ? "text-destructive" : undefined}
        />
        <StatTile
          label="In Progress"
          count={counts.in_progress}
          icon={<CircleNotch className="size-4 text-primary" />}
          valueClass="text-primary"
        />
        <StatTile
          label="Done"
          count={counts.completed}
          icon={<CheckCircle className="size-4 text-success" />}
          valueClass={counts.completed > 0 ? "text-success" : undefined}
        />
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { key: "all" as StatusFilter, label: "All", count: counts.all },
            { key: "pending" as StatusFilter, label: "Pending", count: counts.pending },
            { key: "in_progress" as StatusFilter, label: "In Progress", count: counts.in_progress },
            { key: "overdue" as StatusFilter, label: "Overdue", count: counts.overdue },
            { key: "completed" as StatusFilter, label: "Completed", count: counts.completed },
          ] as const
        ).map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150",
              statusFilter === key
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-border/80",
              key === "overdue" && count > 0 && statusFilter !== "overdue"
                ? "border-destructive/20 text-destructive/70 hover:text-destructive"
                : "",
            )}
          >
            {label}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                statusFilter === key
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {count}
            </span>
          </button>
        ))}
        {isFiltered && (
          <button
            onClick={() => {
              setStatusFilter("all");
              setSearch("");
            }}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs text-muted-foreground hover:text-foreground transition-colors duration-150"
          >
            <X className="size-3" />
            Clear
          </button>
        )}
      </div>

      {/* Job list */}
      {showEmpty ? (
        <Card>
          <CardContent className="py-16">
            <Empty>
              <EmptyMedia>
                {isFiltered ? (
                  <Funnel className="size-10 text-muted-foreground" />
                ) : (
                  <ClipboardText className="size-10 text-muted-foreground" />
                )}
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>
                  {isFiltered
                    ? `No ${statusFilter === "all" ? "" : statusFilter.replace("_", " ") + " "}jobs found`
                    : "No jobs assigned"}
                </EmptyTitle>
                <EmptyDescription>
                  {isFiltered
                    ? "Try a different filter or clear your search."
                    : "You're all caught up. New jobs will appear here when assigned."}
                </EmptyDescription>
              </EmptyHeader>
              {isFiltered && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStatusFilter("all");
                    setSearch("");
                  }}
                >
                  Clear filters
                </Button>
              )}
            </Empty>
          </CardContent>
        </Card>
      ) : statusFilter === "all" ? (
        /* Grouped view */
        <div className="flex flex-col gap-2">
          <JobSection
            label="Urgent & Overdue"
            jobs={urgentOverdue}
            labelClass="text-destructive"
            icon={<Warning className="size-3.5 text-destructive" />}
            defaultOpen
            onOpenJob={openJob}
          />
          <JobSection
            label="In Progress"
            jobs={inProgress}
            labelClass="text-primary"
            icon={<CircleNotch className="size-3.5 text-primary" />}
            defaultOpen
            onOpenJob={openJob}
          />
          <JobSection
            label="Pending"
            jobs={pending}
            icon={<ClipboardText className="size-3.5 text-muted-foreground" />}
            defaultOpen
            onOpenJob={openJob}
          />
          <JobSection
            label="Completed"
            jobs={completed}
            labelClass="text-muted-foreground"
            icon={<CheckCircle className="size-3.5 text-success" />}
            defaultOpen={false}
            onOpenJob={openJob}
          />
        </div>
      ) : (
        /* Flat filtered view */
        <div className="flex flex-col gap-3">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} onOpen={openJob} />
          ))}
        </div>
      )}

      {/* Detail sheet */}
      <JobDetailSheet
        job={selectedJob}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}
