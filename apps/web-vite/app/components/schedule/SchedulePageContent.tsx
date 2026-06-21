import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  type ScheduleEvent,
  type ScheduleEventStatus,
  type ScheduleWindowInput,
  scheduleFormOptionsQueryOptions,
  scheduleWindowQueryOptions,
  useSetScheduleEventStatusMutation,
  useTenantSessionQuery,
} from "@khanect/data-layer";
import { Alert, AlertDescription, Skeleton } from "@khanect/ui";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { ScheduleHeader } from "./ScheduleHeader";
import { ScheduleStats } from "./ScheduleStats";
import { DayTimelineView } from "./DayTimelineView";
import { WeekTimelineView } from "./WeekTimelineView";
import { MonthTimelineView } from "./MonthTimelineView";
import { AppointmentDetailSheet } from "./AppointmentDetailSheet";
import {
  type ScheduleViewMode,
  endOfDay,
  endOfMonth,
  endOfWeek,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "./schedule-utils";

const webRuntime = createWebRuntime();
const PAGE_SIZE = 200;

type ScheduleSurface = "admin" | "provider";

interface SchedulePageContentProps {
  surface?: ScheduleSurface;
  defaultView?: ScheduleViewMode;
  initialDate?: Date;
  initialView?: ScheduleViewMode;
  initialSelectedEventId?: string | null;
}

function getWindowInput(view: ScheduleViewMode, anchor: Date): { from: string; to: string } {
  switch (view) {
    case "day":
      return { from: startOfDay(anchor).toISOString(), to: endOfDay(anchor).toISOString() };
    case "week":
      return { from: startOfWeek(anchor).toISOString(), to: endOfWeek(anchor).toISOString() };
    case "month":
      // Pad month query a week on each side so the calendar grid surfaces overflow days too.
      return {
        from: startOfWeek(startOfMonth(anchor)).toISOString(),
        to: endOfWeek(endOfMonth(anchor)).toISOString(),
      };
  }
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
  const [anchor, setAnchor] = React.useState<Date>(() => initialDate ?? new Date());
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

  const queryInput = React.useMemo<ScheduleWindowInput>(() => {
    const window = getWindowInput(view, anchor);
    return {
      from: window.from,
      to: window.to,
      search: search.trim() || undefined,
      status: statusFilter === "all" ? undefined : [statusFilter],
      providerId: providerFilter.trim() || undefined,
      patientId: patientFilter.trim() || undefined,
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: PAGE_SIZE,
      offset: 0,
    };
  }, [anchor, patientFilter, providerFilter, search, statusFilter, view]);

  const scheduleQuery = useQuery(scheduleWindowQueryOptions(webRuntime, queryInput));
  const events = scheduleQuery.data?.events ?? [];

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
        onTodayClick={() => setAnchor(new Date())}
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
        showCreateButton={!isProviderSurface}
        totalEvents={events.length}
      />

      {scheduleQuery.data?.warning ? (
        <Alert>
          <AlertDescription>{scheduleQuery.data.warning}</AlertDescription>
        </Alert>
      ) : null}

      <ScheduleStats events={events} anchor={anchor} />

      <div className="relative">
        {isInitialLoading ? (
          <Skeleton className="h-[40rem] rounded-3xl" />
        ) : view === "day" ? (
          <DayTimelineView
            events={events}
            date={anchor}
            onSelectEvent={(event) => setSelectedEventId(event.id)}
            selectedId={selectedEventId}
            resolvePatient={resolvePatient}
            resolveProvider={resolveProvider}
          />
        ) : view === "week" ? (
          <WeekTimelineView
            events={events}
            anchor={anchor}
            onSelectEvent={(event) => setSelectedEventId(event.id)}
            onSelectDay={(date) => {
              setAnchor(date);
              setView("day");
            }}
            selectedId={selectedEventId}
            resolvePatient={resolvePatient}
          />
        ) : (
          <MonthTimelineView
            events={events}
            anchor={anchor}
            onSelectEvent={(event) => setSelectedEventId(event.id)}
            onSelectDay={(date) => {
              setAnchor(date);
              setView("day");
            }}
            selectedId={selectedEventId}
            resolvePatient={resolvePatient}
          />
        )}
      </div>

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
