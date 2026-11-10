import { act, render, screen } from "@testing-library/react";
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

const calendar = vi.hoisted(() => ({
  props: null as null | {
    items: Array<{ id: string; title: string; start: string; end: string; red?: boolean }>;
    view: string;
    date: Date;
    onOpenItem: (id: string) => void;
    onViewChange?: (view: string) => void;
    onDateChange?: (date: Date) => void;
  },
}));

vi.mock("./ScheduleCalendar", () => ({
  ScheduleCalendar: (props: NonNullable<typeof calendar.props>) => {
    calendar.props = props;
    return (
      <div data-testid="schedule-calendar" data-view={props.view} data-date={props.date.toISOString()}>
        {props.items.map((item) => (
          <span key={item.id}>{item.title}</span>
        ))}
      </div>
    );
  },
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
      queryFn: () => ({
        patients: [{ id: "patient-1", label: "Asha Rao" }],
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
          {
            id: "appt-2",
            patientId: "patient-2",
            providerId: "provider-1",
            scheduledAt: "2026-06-21T10:00:00.000Z",
            durationMinutes: 45,
            status: "cancelled",
            kind: "appointment",
          },
          {
            id: "task-1",
            providerId: "provider-1",
            scheduledAt: "2026-06-21T11:00:00.000Z",
            durationMinutes: 15,
            status: "scheduled",
            kind: "task",
            reason: "Review labs",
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

  it("drives the kloq calendar with the header's view and date", () => {
    render(<SchedulePageContent surface="admin" initialDate={new Date("2026-06-21T00:00:00.000Z")} />);

    const view = screen.getByTestId("schedule-calendar");
    expect(view).toHaveAttribute("data-view", "day");
    expect(view).toHaveAttribute("data-date", "2026-06-21T00:00:00.000Z");
  });

  it("titles appointments by reason and patient, tasks by their reason, red only for cancelled", () => {
    render(<SchedulePageContent surface="admin" />);

    expect(calendar.props?.items).toEqual([
      {
        id: "appt-1",
        title: "Follow up · Asha Rao",
        start: "2026-06-21T09:00:00.000Z",
        end: "2026-06-21T09:30:00.000Z",
        red: false,
      },
      {
        id: "appt-2",
        title: "Appointment · patient-2",
        start: "2026-06-21T10:00:00.000Z",
        end: "2026-06-21T10:45:00.000Z",
        red: true,
      },
      {
        id: "task-1",
        title: "Review labs · Unassigned",
        start: "2026-06-21T11:00:00.000Z",
        end: "2026-06-21T11:15:00.000Z",
        red: false,
      },
    ]);
  });

  it("opens the appointment sheet for the item the calendar hands over", () => {
    render(<SchedulePageContent surface="admin" />);
    expect(screen.getByTestId("appointment-sheet")).toHaveAttribute("data-open", "false");

    act(() => calendar.props?.onOpenItem("appt-2"));

    expect(screen.getByTestId("appointment-sheet")).toHaveAttribute("data-open", "true");
    expect(screen.getByTestId("appointment-sheet")).toHaveAttribute("data-event-id", "appt-2");
  });

  it("follows the calendar's own view and date changes back into the header", () => {
    render(<SchedulePageContent surface="admin" />);

    act(() => calendar.props?.onViewChange?.("month"));
    expect(screen.getByTestId("schedule-header")).toHaveAttribute("data-view", "month");
    expect(screen.getByTestId("schedule-calendar")).toHaveAttribute("data-view", "month");

    act(() => calendar.props?.onDateChange?.(new Date("2026-07-01T00:00:00.000Z")));
    expect(screen.getByTestId("schedule-header")).toHaveAttribute(
      "data-anchor",
      "2026-07-01T00:00:00.000Z",
    );
  });

  it("ignores the timeline view, which the admin schedule does not offer", () => {
    render(<SchedulePageContent surface="admin" />);

    act(() => calendar.props?.onViewChange?.("timeline"));
    expect(screen.getByTestId("schedule-header")).toHaveAttribute("data-view", "day");
  });

  it("gives the calendar a fixed height of its own, since the page scrolls to it", () => {
    render(<SchedulePageContent surface="admin" />);

    const box = screen.getByTestId("schedule-calendar").parentElement!;
    expect(box).toHaveClass("h-[32rem]", "sm:h-[44rem]");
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
    expect(screen.getByTestId("schedule-calendar")).toHaveAttribute("data-view", "month");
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
    expect(screen.getByTestId("schedule-calendar")).toHaveAttribute("data-view", "day");
    expect(screen.getByTestId("appointment-sheet")).toHaveAttribute("data-open", "true");
    expect(screen.getByTestId("appointment-sheet")).toHaveAttribute("data-event-id", "appt-1");
  });
});
