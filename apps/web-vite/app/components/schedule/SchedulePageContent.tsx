import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type ScheduleEvent,
  type ScheduleEventStatus,
  scheduleFormOptionsQueryOptions,
  scheduleWindowQueryOptions,
  useSetScheduleEventStatusMutation,
  useTenantSessionQuery,
} from "@khanect/data-layer";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Button,
  Skeleton,
} from "@khanect/ui";
import { CircleAlertIcon, InfoIcon, RefreshCwIcon } from "lucide-react";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { ScheduleHeader } from "./ScheduleHeader";
import { ScheduleStats } from "./ScheduleStats";
import { ScheduleCalendar, type ScheduleCalendarView } from "./ScheduleCalendar";
import { AppointmentDetailSheet } from "./AppointmentDetailSheet";
import {
  type ScheduleViewMode,
  istToday,
  scheduleItems,
  scheduleWindowInput,
} from "./schedule-utils";

const webRuntime = createWebRuntime();

/** Fixed copy for a failed load: the server's error text never reaches the page (SafeMessage). */
export const SCHEDULE_LOAD_ERROR = "The schedule couldn't be loaded. Check your connection and try again.";

/** Shown when the server says the window holds more events than it returned. */
export const SCHEDULE_TRUNCATED_WARNING =
  "Not every appointment in this range is shown. Narrow the view or add filters to see them all.";

/** kloq also has a timeline view; the admin and provider schedule offer day, week and month only. */
function isScheduleViewMode(view: ScheduleCalendarView): view is ScheduleViewMode {
  return view === "day" || view === "week" || view === "month";
}

type ScheduleSurface = "admin" | "provider";

interface SchedulePageContentProps {
  surface?: ScheduleSurface;
  defaultView?: ScheduleViewMode;
  initialDate?: Date;
  initialView?: ScheduleViewMode;
  initialSelectedEventId?: string | null;
}

export function SchedulePageContent({
  surface = "admin",
  defaultView = surface === "provider" ? "week" : "day",
  initialDate,
  initialView,
  initialSelectedEventId = null,
}: SchedulePageContentProps) {
  const isProviderSurface = surface === "provider";
  const [view, setView] = React.useState<ScheduleViewMode>(initialView ?? defaultView);
  const [anchor, setAnchor] = React.useState<Date>(() => initialDate ?? istToday());
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ScheduleEventStatus | "all">("all");
  const [providerFilter, setProviderFilter] = React.useState("");
  const [patientFilter, setPatientFilter] = React.useState("");
  const [selectedEventId, setSelectedEventId] = React.useState<string | null>(
    initialSelectedEventId,
  );

  const statusMutation = useSetScheduleEventStatusMutation(webRuntime);

  // Reset transient mutation state whenever the user opens a different event so a stale
  // error from the previous appointment doesn't leak into the next sheet.
  React.useEffect(() => {
    statusMutation.reset();
    // statusMutation.reset is stable across renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventId]);

  const handleStatusChange = React.useCallback(
    (event: ScheduleEvent, status: ScheduleEventStatus) => {
      if (event.status === status) return;
      statusMutation.mutate({ id: event.id, status });
    },
    [statusMutation],
  );

  const handleCancelAppointment = React.useCallback(
    async (event: ScheduleEvent) => {
      try {
        await statusMutation.mutateAsync({ id: event.id, status: "cancelled" });
        setSelectedEventId(null);
      } catch {
        // Surfaced inline via statusMutation.error in AppointmentDetailSheet.
      }
    },
    [statusMutation],
  );

  const pendingStatus =
    statusMutation.isPending && statusMutation.variables ? statusMutation.variables.status : null;

  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";
  const formOptionsQuery = useQuery({
    ...scheduleFormOptionsQueryOptions(webRuntime, tenantId),
    enabled: Boolean(tenantId),
  });

  // The window is exactly the days kloq draws for the view (its whole six-week month grid), in IST.
  const queryInput = React.useMemo(
    () =>
      scheduleWindowInput(view, anchor, {
        search,
        status: statusFilter,
        providerId: providerFilter,
        patientId: patientFilter,
      }),
    [anchor, patientFilter, providerFilter, search, statusFilter, view],
  );

  // Stepping or filtering keeps the current events (and kloq) on screen while the next window loads.
  const scheduleQuery = useQuery({
    ...scheduleWindowQueryOptions(webRuntime, queryInput),
    placeholderData: keepPreviousData,
  });
  const events = scheduleQuery.data?.events ?? [];
  // A failed first load has no events to show: an empty calendar with zero stats would read as
  // "nothing booked", so the error replaces them. A failed refetch keeps the events it has.
  const loadFailed = scheduleQuery.isError;
  const showSchedule = !loadFailed || Boolean(scheduleQuery.data);

  const resolvePatient = React.useCallback(
    (event: ScheduleEvent) => {
      const match = formOptionsQuery.data?.patients.find((option) => option.id === event.patientId);
      return match?.label ?? event.patientId ?? "Unassigned";
    },
    [formOptionsQuery.data?.patients],
  );

  const resolveProvider = React.useCallback(
    (providerId: string) => {
      const match = formOptionsQuery.data?.providers.find((option) => option.id === providerId);
      return match?.label ?? providerId;
    },
    [formOptionsQuery.data?.providers],
  );

  const items = React.useMemo(
    () =>
      scheduleItems(
        events,
        (event) =>
          `${event.reason ?? (event.kind === "task" ? "Task" : "Appointment")} · ${resolvePatient(event)}`,
      ),
    [events, resolvePatient],
  );

  const handleCalendarViewChange = React.useCallback((next: ScheduleCalendarView) => {
    if (isScheduleViewMode(next)) setView(next);
  }, []);

  const selectedEvent = React.useMemo<ScheduleEvent | null>(() => {
    if (!selectedEventId) return null;
    return events.find((event) => event.id === selectedEventId) ?? null;
  }, [events, selectedEventId]);

  const isInitialLoading = scheduleQuery.isLoading && !scheduleQuery.data;

  return (
    <div className="flex flex-col gap-5">
      <ScheduleHeader
        view={view}
        onViewChange={setView}
        anchor={anchor}
        onAnchorChange={setAnchor}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        providerFilter={providerFilter}
        onProviderChange={setProviderFilter}
        patientFilter={patientFilter}
        onPatientChange={setPatientFilter}
        providerOptions={formOptionsQuery.data?.providers ?? []}
        patientOptions={formOptionsQuery.data?.patients ?? []}
        surface={surface}
        showProviderFilter={!isProviderSurface}
        totalEvents={events.length}
      />

      {loadFailed ? (
        <Alert variant="error">
          <CircleAlertIcon />
          <AlertTitle>Couldn&apos;t load the schedule</AlertTitle>
          <AlertDescription>{SCHEDULE_LOAD_ERROR}</AlertDescription>
          <AlertAction>
            <Button
              variant="outline"
              size="xs"
              disabled={scheduleQuery.isFetching}
              onClick={() => void scheduleQuery.refetch()}
            >
              <RefreshCwIcon data-icon="inline-start" />
              Try again
            </Button>
          </AlertAction>
        </Alert>
      ) : null}

      {scheduleQuery.data?.warning ? (
        <Alert>
          <AlertDescription>{scheduleQuery.data.warning}</AlertDescription>
        </Alert>
      ) : null}

      {scheduleQuery.data?.truncated ? (
        <Alert>
          <InfoIcon />
          <AlertDescription>{SCHEDULE_TRUNCATED_WARNING}</AlertDescription>
        </Alert>
      ) : null}

      {showSchedule ? (
        <>
          <ScheduleStats events={events} />

          <div className="h-[32rem] sm:h-[44rem]">
            {isInitialLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ScheduleCalendar
                items={items}
                view={view}
                date={anchor}
                onOpenItem={setSelectedEventId}
                onViewChange={handleCalendarViewChange}
                onDateChange={setAnchor}
              />
            )}
          </div>
        </>
      ) : null}

      <AppointmentDetailSheet
        event={selectedEvent}
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEventId(null);
        }}
        resolvePatient={resolvePatient}
        resolveProvider={resolveProvider}
        onStatusChange={handleStatusChange}
        onCancel={handleCancelAppointment}
        isPending={statusMutation.isPending}
        pendingStatus={pendingStatus}
        error={statusMutation.error}
        canUpdateStatus={selectedEvent?.kind !== "task"}
      />
    </div>
  );
}
