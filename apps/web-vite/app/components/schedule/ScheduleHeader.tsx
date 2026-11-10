import {
  Badge,
  Button,
  Group,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Popover,
  PopoverPopup,
  PopoverTrigger,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Tabs,
  TabsList,
  TabsTab,
  cn,
} from "@khanect/ui";
import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  PlusIcon,
  SearchIcon,
  StethoscopeIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import {
  STATUS_META,
  STATUS_ORDER,
  type ScheduleViewMode,
  formatRangeForView,
} from "./schedule-utils";
import type { ScheduleEventStatus, ScheduleOption } from "@khanect/data-layer";

interface ScheduleHeaderProps {
  surface?: "admin" | "provider";
  view: ScheduleViewMode;
  onViewChange: (next: ScheduleViewMode) => void;
  anchor: Date;
  onAnchorChange: (next: Date) => void;
  onTodayClick: () => void;
  search: string;
  onSearchChange: (next: string) => void;
  statusFilter: ScheduleEventStatus | "all";
  onStatusChange: (next: ScheduleEventStatus | "all") => void;
  providerFilter: string;
  onProviderChange: (next: string) => void;
  patientFilter: string;
  onPatientChange: (next: string) => void;
  providerOptions: ReadonlyArray<ScheduleOption>;
  patientOptions: ReadonlyArray<ScheduleOption>;
  showProviderFilter?: boolean;
  showCreateButton?: boolean;
  onCreateClick?: () => void;
  totalEvents: number;
}

const ALL_PROVIDERS = "__all_providers__";
const ALL_PATIENTS = "__all_patients__";

/** Builds the Select `items` (value -> label) with a leading "all" sentinel entry. */
function toSelectItems(
  allValue: string,
  allLabel: string,
  options: ReadonlyArray<ScheduleOption>,
): Array<{ value: string; label: string }> {
  return [
    { value: allValue, label: allLabel },
    ...options.map((option) => ({ value: option.id, label: option.label })),
  ];
}

export function ScheduleHeader({
  surface = "admin",
  view,
  onViewChange,
  anchor,
  onAnchorChange,
  onTodayClick,
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  providerFilter,
  onProviderChange,
  patientFilter,
  onPatientChange,
  providerOptions,
  patientOptions,
  showProviderFilter = true,
  showCreateButton = true,
  onCreateClick,
  totalEvents,
}: ScheduleHeaderProps) {
  const activeFilterCount =
    (statusFilter !== "all" ? 1 : 0) +
    (showProviderFilter && providerFilter ? 1 : 0) +
    (patientFilter ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const stepBy: Record<ScheduleViewMode, [number, "day" | "month"]> = {
    day: [1, "day"],
    week: [7, "day"],
    month: [1, "month"],
  };

  const handleStep = (direction: -1 | 1) => {
    const [amount, unit] = stepBy[view];
    const next = new Date(anchor);
    if (unit === "day") {
      next.setDate(next.getDate() + amount * direction);
    } else {
      next.setMonth(next.getMonth() + amount * direction);
    }
    onAnchorChange(next);
  };

  const todayLabel = anchor.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const providerItems = toSelectItems(ALL_PROVIDERS, "All providers", providerOptions);
  const patientItems = toSelectItems(ALL_PATIENTS, "All patients", patientOptions);

  const quickDates = [
    { label: "Today", icon: CalendarCheckIcon, date: new Date() },
    { label: "Tomorrow", icon: CalendarIcon, date: new Date(Date.now() + 86400000) },
    { label: "Next week", icon: ArrowRightIcon, date: new Date(Date.now() + 7 * 86400000) },
  ];

  return (
    <header className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-soft-light"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)",
          backgroundSize: "16px 16px",
        }}
      />
      <div className="relative flex flex-col gap-5">
        {/* Row 1: title + create */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-1 inline-flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
              <CalendarDaysIcon size={20} />
            </span>
            <div className="gap-y-1">
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                {surface === "provider" ? "My schedule" : "Hospital schedule"}
              </p>
              <p className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                {formatRangeForView(view, anchor)}
              </p>
              <p className="text-xs text-muted-foreground">
                {totalEvents.toLocaleString()} {totalEvents === 1 ? "appointment" : "appointments"}
                {" • "}
                <span className="text-foreground/70">
                  {surface === "provider"
                    ? "Assigned appointments and care tasks"
                    : "All providers, all departments, real-time"}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onTodayClick}>
              Today
              <Badge
                variant="secondary"
                className="ml-1 h-4 rounded-sm px-1 text-[0.625rem] tabular-nums"
              >
                {todayLabel}
              </Badge>
            </Button>
            <div className="hidden sm:flex items-center gap-1">
              {quickDates.map((qd) => (
                <Button
                  key={qd.label}
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1 px-2"
                  onClick={() => onAnchorChange(qd.date)}
                >
                  <qd.icon className="size-3.5" />
                  {qd.label}
                </Button>
              ))}
            </div>
            {showCreateButton ? (
              <Button size="sm" onClick={onCreateClick}>
                <PlusIcon data-icon="inline-start" />
                New appointment
              </Button>
            ) : null}
          </div>
        </div>

        {/* Row 2: nav + view tabs + search + filters */}
        <div className="flex flex-wrap items-center gap-3">
          <Group>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Previous"
              onClick={() => handleStep(-1)}
            >
              <ChevronLeftIcon data-icon="inline-end" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next"
              onClick={() => handleStep(1)}
            >
              <ChevronRightIcon data-icon="inline-end" />
            </Button>
          </Group>

          <Tabs value={view} onValueChange={(value) => onViewChange(value as ScheduleViewMode)}>
            <TabsList>
              <TabsTab value="day">Day</TabsTab>
              <TabsTab value="week">Week</TabsTab>
              <TabsTab value="month">Month</TabsTab>
            </TabsList>
          </Tabs>

          <Separator orientation="vertical" className="h-7" />

          <div className="min-w-[14rem] flex-1">
            <InputGroup>
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Search schedule"
                placeholder="Search patient, reason, status…"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
              />
              {search ? (
                <InputGroupAddon align="inline-end">
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label="Clear search"
                    onClick={() => onSearchChange("")}
                  >
                    <XIcon data-icon="inline-end" />
                  </Button>
                </InputGroupAddon>
              ) : null}
            </InputGroup>
          </div>

          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(activeFilterCount && "border-primary/50 text-primary")}
                >
                  <FunnelIcon data-icon="inline-start" />
                  Filters
                  {activeFilterCount ? (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-4 rounded-full px-1.5 text-[0.625rem] tabular-nums"
                    >
                      {activeFilterCount}
                    </Badge>
                  ) : null}
                </Button>
              }
            />
            <PopoverPopup align="end" className="w-80">
              {/* coss PopoverPopup wraps children in a padded Viewport: stack the sections here. */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-sm font-semibold">Refine results</h3>
                  {activeFilterCount ? (
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto px-0 text-xs"
                      onClick={() => {
                        onStatusChange("all");
                        onProviderChange("");
                        onPatientChange("");
                      }}
                    >
                      Reset all
                    </Button>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onStatusChange("all")}
                      className={cn(
                        "inline-flex h-7 items-center rounded-full border border-border/70 px-3 text-xs font-medium transition-colors",
                        statusFilter === "all"
                          ? "border-primary/60 bg-primary/10 text-foreground"
                          : "text-muted-foreground hover:bg-muted/60",
                      )}
                    >
                      All
                    </button>
                    {STATUS_ORDER.map((status) => {
                      const meta = STATUS_META[status];
                      const active = statusFilter === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => onStatusChange(status)}
                          className={cn(
                            "inline-flex h-7 items-center gap-1.5 rounded-full border border-border/70 px-3 text-xs font-medium transition-all",
                            active && meta.ring && "ring-2",
                            active ? meta.badge : "text-muted-foreground hover:bg-muted/60",
                          )}
                        >
                          <span className={cn("size-1.5 rounded-full", meta.bar)} />
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showProviderFilter ? (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      Provider
                    </span>
                    <Select
                      items={providerItems}
                      value={providerFilter || ALL_PROVIDERS}
                      onValueChange={(value) =>
                        onProviderChange(!value || value === ALL_PROVIDERS ? "" : value)
                      }
                    >
                      <SelectTrigger aria-label="Filter by provider">
                        <StethoscopeIcon data-icon="inline-start" />
                        <SelectValue placeholder="All providers" />
                      </SelectTrigger>
                      <SelectPopup>
                        {providerItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </div>
                ) : null}

                <div className="flex flex-col gap-1.5">
                  <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Patient
                  </span>
                  <Select
                    items={patientItems}
                    value={patientFilter || ALL_PATIENTS}
                    onValueChange={(value) =>
                      onPatientChange(!value || value === ALL_PATIENTS ? "" : value)
                    }
                  >
                    <SelectTrigger aria-label="Filter by patient">
                      <UserIcon data-icon="inline-start" />
                      <SelectValue placeholder="All patients" />
                    </SelectTrigger>
                    <SelectPopup>
                      {patientItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                </div>
              </div>
            </PopoverPopup>
          </Popover>
        </div>
      </div>
    </header>
  );
}

// Re-export for callers that want raw filter sentinels.
export { ALL_PROVIDERS as ALL_PROVIDERS_VALUE, ALL_PATIENTS as ALL_PATIENTS_VALUE };
