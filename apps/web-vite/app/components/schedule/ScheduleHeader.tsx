import {
  Badge,
  Button,
  Card,
  CardPanel,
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
  Tabs,
  TabsList,
  TabsTab,
  ToggleGroup,
  ToggleGroupItem,
} from "@khanect/ui";
import {
  FunnelIcon,
  PlusIcon,
  SearchIcon,
  StethoscopeIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { STATUS_META, STATUS_ORDER, type ScheduleViewMode } from "./schedule-utils";
import { CalendarNav } from "./CalendarNav";
import type { ScheduleEventStatus, ScheduleOption } from "@khanect/data-layer";

interface ScheduleHeaderProps {
  surface?: "admin" | "provider";
  view: ScheduleViewMode;
  onViewChange: (next: ScheduleViewMode) => void;
  anchor: Date;
  onAnchorChange: (next: Date) => void;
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
  /** Opens the new-appointment flow. The button is shown only when there is one to open. */
  onCreateClick?: () => void;
  totalEvents: number;
}

const ALL_PROVIDERS = "__all_providers__";
const FILTER_LABEL = "text-xs font-medium text-muted-foreground";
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
  onCreateClick,
  totalEvents,
}: ScheduleHeaderProps) {
  const activeFilterCount =
    (statusFilter !== "all" ? 1 : 0) +
    (showProviderFilter && providerFilter ? 1 : 0) +
    (patientFilter ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const providerItems = toSelectItems(ALL_PROVIDERS, "All providers", providerOptions);
  const patientItems = toSelectItems(ALL_PATIENTS, "All patients", patientOptions);

  return (
    <Card>
      <CardPanel className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-muted-foreground">
              {surface === "provider" ? "My schedule" : "Hospital schedule"}
            </p>
            <p className="text-sm text-muted-foreground">
              {totalEvents.toLocaleString()} {totalEvents === 1 ? "appointment" : "appointments"}
              {" • "}
              {surface === "provider"
                ? "Assigned appointments and care tasks"
                : "All providers, all departments, real-time"}
            </p>
          </div>
          {onCreateClick ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={onCreateClick}>
                <PlusIcon data-icon="inline-start" />
                New appointment
              </Button>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <CalendarNav unit={view} date={anchor} onDateChange={onAnchorChange} />

          <Tabs value={view} onValueChange={(value) => onViewChange(value as ScheduleViewMode)}>
            <TabsList>
              <TabsTab value="day">Day</TabsTab>
              <TabsTab value="week">Week</TabsTab>
              <TabsTab value="month">Month</TabsTab>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-56 flex-1">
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
                <Button variant="outline" size="sm">
                  <FunnelIcon data-icon="inline-start" />
                  Filters
                  {activeFilterCount ? (
                    <Badge variant="secondary" size="sm" className="tabular-nums">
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
                      size="xs"
                      onClick={() => {
                        onStatusChange("all");
                        onProviderChange("");
                        onPatientChange("");
                        onSearchChange("");
                      }}
                    >
                      Reset all
                    </Button>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className={FILTER_LABEL}>Status</span>
                  <ToggleGroup
                    aria-label="Filter by status"
                    variant="outline"
                    size="sm"
                    className="flex-wrap"
                    value={[statusFilter]}
                    onValueChange={(value) =>
                      onStatusChange((value[0] as ScheduleEventStatus | "all" | undefined) ?? "all")
                    }
                  >
                    <ToggleGroupItem value="all">All</ToggleGroupItem>
                    {STATUS_ORDER.map((status) => (
                      <ToggleGroupItem key={status} value={status}>
                        {STATUS_META[status].label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>

                {showProviderFilter ? (
                  <div className="flex flex-col gap-1.5">
                    <span className={FILTER_LABEL}>Provider</span>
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
                  <span className={FILTER_LABEL}>Patient</span>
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
      </CardPanel>
    </Card>
  );
}

// Re-export for callers that want raw filter sentinels.
export { ALL_PROVIDERS as ALL_PROVIDERS_VALUE, ALL_PATIENTS as ALL_PATIENTS_VALUE };
