import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import type { ScheduleEvent } from "@khanect/data-layer";

// Mock child components before importing the parent
vi.mock("./ScheduleHeader", () => ({
  ScheduleHeader: (props: Record<string, unknown>) => (
    <div
      data-testid="schedule-header"
      data-view={props.view}
      data-surface={props.surface}
      data-anchor={(props.anchor as Date | undefined)?.toISOString()}
    >
      ScheduleHeader
    </div>
  ),
}));

vi.mock("./ScheduleStats", () => ({
  ScheduleStats: () => <div data-testid="schedule-stats">ScheduleStats</div>,
}));

vi.mock("./DayTimelineView", () => ({
  DayTimelineView: (props: Record<string, unknown>) => (
    <div data-testid="day-view" data-selected-id={props.selectedId as string | undefined}>
      DayTimelineView
    </div>
  ),
}));

vi.mock("./WeekTimelineView", () => ({
  WeekTimelineView: () => <div data-testid="week-view">WeekTimelineView</div>,
}));

vi.mock("./MonthTimelineView", () => ({
  MonthTimelineView: () => <div data-testid="month-view">MonthTimelineView</div>,
}));

vi.mock("./AppointmentDetailSheet", () => ({
  AppointmentDetailSheet: (props: Record<string, unknown>) => {
    const event = props.event as ScheduleEvent | null;
    return (
      <div
        data-testid="appointment-sheet"
        data-open={String(props.open)}
        data-event-id={event?.id ?? ""}
      >
        AppointmentDetailSheet
      </div>
    );
  },
}));

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    useTenantSessionQuery: () => ({
      data: { tenantId: "tenant-123" },
      isLoading: false,
    }),
    useSetScheduleEventStatusMutation: () => ({
      mutate: vi.fn(),
      mutateAsync: vi.fn(),
      isPending: false,
      variables: null,
      error: null,
      reset: vi.fn(),
    }),
    scheduleFormOptionsQueryOptions: () => ({
      queryKey: ["schedule-form-options"],
      queryFn: async () => ({
        patients: [],
        providers: [],
      }),
    }),
    scheduleWindowQueryOptions: () => ({
      queryKey: ["schedule-window"],
      queryFn: () => ({
        events: [
          {
            id: "appt-1",
            patientId: "patient-1",
            providerId: "provider-1",
            scheduledAt: "2026-06-21T09:00:00.000Z",
            durationMinutes: 30,
            status: "scheduled",
            kind: "appointment",
            reason: "Follow up",
          },
        ] as ScheduleEvent[],
        warning: undefined,
      }),
    }),
  };
});

vi.mock("../../lib/data-layer/runtime", () => ({
  createWebRuntime: () => ({}),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-query")>();
  return {
    ...actual,
    useQuery: (opts: { queryFn?: () => unknown }) => {
      // Return stable mock data synchronously
      const data =
        typeof opts.queryFn === "function"
          ? opts.queryFn()
          : { events: [] as ScheduleEvent[], warning: undefined };
      return {
        data,
        isLoading: false,
        isPending: false,
        error: null,
      };
    },
  };
});

import { SchedulePageContent } from "./SchedulePageContent";

describe("SchedulePageContent", () => {
  it("renders ScheduleHeader with default day view for admin surface", () => {
    render(<SchedulePageContent surface="admin" />);

    const header = screen.getByTestId("schedule-header");
    expect(header).toBeInTheDocument();
    expect(header).toHaveAttribute("data-view", "day");
    expect(header).toHaveAttribute("data-surface", "admin");
  });

  it("renders ScheduleHeader with default week view for provider surface", () => {
    render(<SchedulePageContent surface="provider" />);

    const header = screen.getByTestId("schedule-header");
    expect(header).toHaveAttribute("data-view", "week");
    expect(header).toHaveAttribute("data-surface", "provider");
  });

  it("renders day timeline view by default", () => {
    render(<SchedulePageContent surface="admin" />);

    expect(screen.getByTestId("day-view")).toBeInTheDocument();
    expect(screen.queryByTestId("week-view")).not.toBeInTheDocument();
    expect(screen.queryByTestId("month-view")).not.toBeInTheDocument();
  });

  it("renders ScheduleStats", () => {
    render(<SchedulePageContent surface="admin" />);

    expect(screen.getByTestId("schedule-stats")).toBeInTheDocument();
  });

  it("renders AppointmentDetailSheet", () => {
    render(<SchedulePageContent surface="admin" />);

    expect(screen.getByTestId("appointment-sheet")).toBeInTheDocument();
  });

  it("respects defaultView prop", () => {
    render(<SchedulePageContent surface="admin" defaultView="month" />);

    const header = screen.getByTestId("schedule-header");
    expect(header).toHaveAttribute("data-view", "month");
    expect(screen.getByTestId("month-view")).toBeInTheDocument();
  });

  it("initializes from route search state for deep-linked schedule events", () => {
    render(
      <SchedulePageContent
        surface="admin"
        initialView="day"
        initialDate={new Date("2026-06-21T00:00:00.000Z")}
        initialSelectedEventId="appt-1"
      />,
    );

    expect(screen.getByTestId("schedule-header")).toHaveAttribute(
      "data-anchor",
      "2026-06-21T00:00:00.000Z",
    );
    expect(screen.getByTestId("day-view")).toHaveAttribute("data-selected-id", "appt-1");
    expect(screen.getByTestId("appointment-sheet")).toHaveAttribute("data-open", "true");
    expect(screen.getByTestId("appointment-sheet")).toHaveAttribute("data-event-id", "appt-1");
  });
});
