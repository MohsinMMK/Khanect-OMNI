import { createLazyFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { facilitiesJobsQueryOptions } from "@khanect/data-layer";
import type { FacilitiesJob } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import {
  ChevronRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  ClockIcon,
  FunnelIcon,
  LoaderCircleIcon,
  SearchIcon,
  ShieldIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TriangleAlertIcon,
  WrenchIcon,
  XIcon,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  Select,
  SelectGroup,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Separator,
  ToggleGroup,
  ToggleGroupItem,
} from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

// ---------------------------------------------------------------------------
// Runtime
// ---------------------------------------------------------------------------

const webRuntime = createWebRuntime();

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities")({
  component: FacilitiesJobsPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesJobsPage() {
  const pathname = useRouterState().location.pathname.replace(/\/$/, "");

  if (pathname !== "/facilities") {
    return <Outlet />;
  }

  return <FacilitiesJobsContent />;
}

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
  if (
    /boiler|pipe|plumb|electr|repair|fix|broken|leak|hvac|generator|filter|wiring|lift|elevator/.test(
      t,
    )
  )
    return "maintenance";
  if (/clean|mop|sweep|sanitiz|linen|laundry|room|ward|bathroom|disinfect|polish|lobby/.test(t))
    return "housekeeping";
  if (/patrol|lock|access|badge|visitor|door|surveillance|fire|cctv|security/.test(t))
    return "security";
  return "general";
}

function CategoryIcon({ title, className }: { title: string; className?: string }) {
  const cat = inferCategory(title);
  if (cat === "maintenance") return <WrenchIcon className={className} />;
  if (cat === "housekeeping") return <SparklesIcon className={className} />;
  if (cat === "security") return <ShieldIcon className={className} />;
  return <ClipboardListIcon className={className} />;
}

function categoryIconClass(title: string): string {
  return inferCategory(title) === "housekeeping" ? "text-primary" : "text-muted-foreground";
}

type JobBadge = { label: string; variant: "destructive" | "outline" | "secondary" };

/** Status badge: only overdue is red (error); in progress and completed were primary tints. */
const STATUS_BADGE: Record<FacilitiesJob["status"], JobBadge> = {
  pending: { label: "Pending", variant: "secondary" },
  in_progress: { label: "In Progress", variant: "outline" },
  completed: { label: "Completed", variant: "outline" },
  overdue: { label: "Overdue", variant: "destructive" },
};

/** Priority badge: only urgent is red (error); medium was a primary tint. */
const PRIORITY_BADGE: Record<FacilitiesJob["priority"], JobBadge> = {
  urgent: { label: "Urgent", variant: "destructive" },
  high: { label: "High", variant: "secondary" },
  medium: { label: "Medium", variant: "outline" },
  low: { label: "Low", variant: "secondary" },
};

function StatusBadge({ status }: { status: FacilitiesJob["status"] }) {
  const { label, variant } = STATUS_BADGE[status];
  return <Badge variant={variant}>{label}</Badge>;
}

function PriorityBadge({ priority }: { priority: FacilitiesJob["priority"] }) {
  const { label, variant } = PRIORITY_BADGE[priority];
  return <Badge variant={variant}>{label}</Badge>;
}

/** Job stage as a percentage: assigned 0, in progress 50, done 100. */
function jobProgress(status: FacilitiesJob["status"]): number {
  if (status === "completed") return 100;
  if (status === "in_progress") return 50;
  return 0;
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
    label: new Date(dueAt).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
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

function JobCard({ job, onOpen }: { job: FacilitiesJob; onOpen: (job: FacilitiesJob) => void }) {
  const due = formatDueTime(job.due_at);

  return (
    <Card className="cursor-pointer" onClick={() => onOpen(job)}>
      <CardPanel className="p-0">
        {/* Row 1: Title + badges */}
        <div className="flex items-start gap-3 p-4 pb-2">
          <CategoryIcon title={job.title} className={cn("mt-0.5 size-4 shrink-0", categoryIconClass(job.title))} />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold leading-snug">{job.title}</h3>
            {job.description && (
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{job.description}</p>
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
              <ClockIcon className="size-3 shrink-0" />
              <span className={cn("font-medium", due.overdue && "text-destructive")}>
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
              <Button size="xs" variant="outline">
                Start Job
              </Button>
            )}
            {job.status === "in_progress" && <Button size="xs">Mark Done</Button>}
            {job.status === "overdue" && (
              <Button size="xs" variant="destructive">
                Start Now
              </Button>
            )}
            <Button size="xs" variant="ghost" onClick={() => onOpen(job)}>
              Details
            </Button>
          </div>
        </div>
      </CardPanel>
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
      <CollapsibleTrigger render={<Button variant="ghost" className="justify-start" />}>
        <ChevronRightIcon
          className={cn("text-muted-foreground transition-transform duration-200", open && "rotate-90")}
        />
        {icon}
        <span className={labelClass}>{label}</span>
        <Badge variant="secondary">{jobs.length}</Badge>
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <div className="flex flex-col gap-3 pb-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onOpen={onOpenJob} />
          ))}
        </div>
      </CollapsiblePanel>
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
    <Drawer open={open} onOpenChange={(o) => !o && onClose()} position="right">
      <DrawerPopup showCloseButton>
        {/* Header */}
        <DrawerHeader>
          <div className="flex items-start gap-3 pr-8">
            <CategoryIcon title={job.title} className={cn("mt-0.5 size-5 shrink-0", categoryIconClass(job.title))} />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <DrawerTitle>{job.title}</DrawerTitle>
              <DrawerDescription className="sr-only">Job details for {job.title}</DrawerDescription>
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge status={job.status} />
                <PriorityBadge priority={job.priority} />
              </div>
            </div>
          </div>
        </DrawerHeader>

        {/* Body */}
        <DrawerPanel className="flex flex-col gap-5">
          {/* Description */}
          {job.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">{job.description}</p>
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
              <dd className={cn("font-medium", due.overdue ? "text-destructive" : "")}>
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
              <dd className="font-mono text-xs text-muted-foreground">{job.id.slice(0, 8)}…</dd>
            </div>
          </dl>

          <Separator />

          {/* Status timeline */}
          <Progress value={jobProgress(job.status)}>
            <ProgressLabel>Progress</ProgressLabel>
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
            <div className="flex justify-between text-xs text-muted-foreground">
              {(["Assigned", "In Progress", "Done"] as const).map((step, i) => (
                <span key={step} className={cn(jobProgress(job.status) >= i * 50 && "font-medium text-foreground")}>
                  {step}
                </span>
              ))}
            </div>
          </Progress>
        </DrawerPanel>

        {/* Footer */}
        <DrawerFooter>
          <div className="flex w-full items-center justify-between">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <div className="flex gap-2">
              {job.status === "pending" && <Button size="sm">Start Job</Button>}
              {job.status === "in_progress" && (
                <>
                  <Button variant="outline" size="sm">
                    Reassign
                  </Button>
                  <Button size="sm">Mark Done</Button>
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
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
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
    <Card>
      <CardHeader>
        <CardDescription className="truncate">{label}</CardDescription>
        <CardTitle className={cn("text-2xl tabular-nums", valueClass)}>{count}</CardTitle>
        <CardAction>{icon}</CardAction>
      </CardHeader>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

function FacilitiesJobsContent() {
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
        (j) => j.title.toLowerCase().includes(q) || (j.description ?? "").toLowerCase().includes(q),
      );
    }
    return sortJobs(jobs, sortKey);
  }, [allJobs, statusFilter, search, sortKey]);

  // Grouped sections (only in "all" view)
  const urgentOverdue = useMemo(
    () => filteredJobs.filter((j) => j.status === "overdue" || j.priority === "urgent"),
    [filteredJobs],
  );
  const inProgress = useMemo(
    () => filteredJobs.filter((j) => j.status === "in_progress" && j.priority !== "urgent"),
    [filteredJobs],
  );
  const pending = useMemo(
    () => filteredJobs.filter((j) => j.status === "pending" && j.priority !== "urgent"),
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
    <PageSurface className="gap-5">
      <PageHeader
        title="My Jobs"
        description="Manage your housekeeping, maintenance, and security tasks"
        actions={
          <div className="flex items-center gap-2">
          <InputGroup className="w-44 focus-within:w-56">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              placeholder="Search jobs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <InputGroupAddon align="inline-end">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <XIcon />
                </Button>
              </InputGroupAddon>
            )}
          </InputGroup>
          <Select
            items={SORT_LABELS}
            value={sortKey}
            onValueChange={(value) => {
              if (value) setSortKey(value as SortKey);
            }}
          >
            <SelectTrigger aria-label="Sort jobs" className="min-w-40">
              <SlidersHorizontalIcon data-icon="inline-start" />
              <SelectValue />
            </SelectTrigger>
            <SelectPopup align="end" className="w-40">
              <SelectGroup>
                {(Object.entries(SORT_LABELS) as [SortKey, string][]).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectPopup>
          </Select>
        </div>
        }
      />

      {/* Warning banner */}
      {data.warning && (
        <Alert>
          <CircleAlertIcon />
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          label="Total Jobs"
          count={counts.all}
          icon={<ClipboardListIcon className="size-4 text-muted-foreground" />}
        />
        <StatTile
          label="Overdue"
          count={counts.overdue}
          icon={<TriangleAlertIcon className="size-4 text-destructive" />}
          valueClass={counts.overdue > 0 ? "text-destructive" : undefined}
        />
        <StatTile
          label="In Progress"
          count={counts.in_progress}
          icon={<LoaderCircleIcon className="size-4 text-primary" />}
          valueClass="text-primary"
        />
        <StatTile
          label="Done"
          count={counts.completed}
          icon={<CircleCheckIcon className="size-4 text-primary" />}
          valueClass={counts.completed > 0 ? "text-primary" : undefined}
        />
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          aria-label="Filter jobs by status"
          className="flex-wrap"
          size="sm"
          value={[statusFilter]}
          onValueChange={(value) => {
            // Pressing the active filter again keeps it: a filter is always selected.
            const next = value[0] as StatusFilter | undefined;
            if (next) setStatusFilter(next);
          }}
        >
          {(
            [
              { key: "all", label: "All", count: counts.all },
              { key: "pending", label: "Pending", count: counts.pending },
              { key: "in_progress", label: "In Progress", count: counts.in_progress },
              { key: "overdue", label: "Overdue", count: counts.overdue },
              { key: "completed", label: "Completed", count: counts.completed },
            ] as const
          ).map(({ key, label, count }) => (
            <ToggleGroupItem key={key} value={key}>
              {label}
              <Badge variant={key === "overdue" && count > 0 ? "error" : "secondary"} className="tabular-nums">
                {count}
              </Badge>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStatusFilter("all");
              setSearch("");
            }}
          >
            <XIcon data-icon="inline-start" />
            Clear
          </Button>
        )}
      </div>

      {/* Job list */}
      {showEmpty ? (
        <Card>
          <CardPanel>
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">{isFiltered ? <FunnelIcon /> : <ClipboardListIcon />}</EmptyMedia>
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
                <EmptyContent>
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
                </EmptyContent>
              )}
            </Empty>
          </CardPanel>
        </Card>
      ) : statusFilter === "all" ? (
        /* Grouped view */
        <div className="flex flex-col gap-2">
          <JobSection
            label="Urgent & Overdue"
            jobs={urgentOverdue}
            labelClass="text-destructive"
            icon={<TriangleAlertIcon className="size-3.5 text-destructive" />}
            defaultOpen
            onOpenJob={openJob}
          />
          <JobSection
            label="In Progress"
            jobs={inProgress}
            labelClass="text-primary"
            icon={<LoaderCircleIcon className="size-3.5 text-primary" />}
            defaultOpen
            onOpenJob={openJob}
          />
          <JobSection
            label="Pending"
            jobs={pending}
            icon={<ClipboardListIcon className="size-3.5 text-muted-foreground" />}
            defaultOpen
            onOpenJob={openJob}
          />
          <JobSection
            label="Completed"
            jobs={completed}
            labelClass="text-muted-foreground"
            icon={<CircleCheckIcon className="size-3.5 text-primary" />}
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
      <JobDetailSheet job={selectedJob} open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </PageSurface>
  );
}
