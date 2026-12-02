import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const navigate = vi.hoisted(() => vi.fn());

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return { ...actual, useQuery: vi.fn() };
});

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, useNavigate: () => navigate };
});

vi.mock("@khanect/data-layer", () => ({
  scheduleWindowQueryOptions: (_runtime: unknown, window: unknown) => ({ queryKey: [window] }),
}));

vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));
vi.mock("../ai", () => ({ AIChatPanel: () => null }));

/** Stand-in for the kloq-backed calendar: records its props and opens items like kloq's hand-off. */
const calendarProps = vi.hoisted(() => ({ current: null as null | Record<string, unknown> }));
vi.mock("../schedule/ScheduleCalendar", () => ({
  ScheduleCalendar: (props: {
    items: Array<{ id: string; title: string; red?: boolean }>;
    view: string;
    date: Date;
    onOpenItem: (id: string) => void;
    className?: string;
  }) => {
    calendarProps.current = props as unknown as Record<string, unknown>;
    return (
      <div data-testid="schedule-calendar" data-view={props.view}>
        {props.items.map((item) => (
          <span key={item.id} onClick={() => props.onOpenItem(item.id)}>
            {item.title}
          </span>
        ))}
      </div>
    );
  },
}));

import { useQuery } from "@tanstack/react-query";
import {
  RightSidebarDrawer,
  RightSidebarDrawerProvider,
  useRightSidebarDrawer,
} from "./RightSidebarDrawer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = readFileSync(path.resolve(__dirname, "RightSidebarDrawer.tsx"), "utf8");

describe("RightSidebarDrawer calendar source contracts", () => {
  it("uses shadcn schedule peek composition for the calendar drawer", () => {
    expect(source).toContain("ToggleGroup");
    expect(source).toContain("ToggleGroupItem");
    expect(source).toContain("ScrollArea");
    expect(source).toContain("Empty");
    expect(source).toContain("Skeleton");
    expect(source).toContain("Badge");
    expect(source).toContain("Calendar");
  });

  it("keeps the compact calendar unframed inside its card", () => {
    expect(source).toContain('className="w-full bg-transparent p-0 [--cell-size:2.65rem]"');
    expect(source).toContain('today: "text-foreground data-[selected=true]:bg-transparent"');
    expect(source).not.toContain('className="w-full rounded-3xl border bg-card [--cell-size:2.65rem]"');
    expect(source).not.toContain('<div className="relative flex flex-col items-center">');
  });

  it("builds the right tool panel from a coss Card, not a hand-made surface", () => {
    expect(source).not.toMatch(/\bshadow-(sm|md|lg|xl|2xl)\b/);
    expect(source).not.toContain("rounded-2xl border bg-background");
    expect(source).not.toContain("bg-sidebar shadow-[0_0_44px");
    expect(source).not.toContain("rounded-4xl bg-sidebar");
  });

  it("reuses schedule utilities instead of drawer-local timeline models", () => {
    expect(source).toContain("STATUS_META");
    expect(source).toContain("eventsForDay");
    expect(source).toContain("formatIstTime");
    expect(source).toContain("scheduleItems");
    expect(source).not.toContain("layoutDayEvents");
    expect(source).not.toContain("ScheduleMiniTimeGrid");
    expect(source).not.toContain("interface TimelineEvent");
    expect(source).not.toContain("function DailyTimeline");
    expect(source).not.toContain("function toTimelineEvent");
  });

  it("loads ScheduleCalendar lazily so kloq stays out of the shell bundle", () => {
    expect(source).toMatch(/lazy\(\s*\(\)\s*=>\s*import\("\.\.\/schedule\/ScheduleCalendar"\)/);
    expect(source).toContain("<Suspense");
    expect(source).not.toMatch(/^import[^;]*from "\.\.\/schedule\/ScheduleCalendar"/m);
    expect(source).not.toContain("kloq\"");
    expect(source).not.toMatch(/from "[^"]*kloq[^"]*"/);
  });

  it("builds the agenda from coss parts, not hand-built washes", () => {
    expect(source).not.toMatch(/\b(bg|border|ring)-[a-z-]+\/\d+/);
    expect(source).not.toMatch(/\btext-\[/);
    expect(source).not.toContain("meta.card");
    expect(source).not.toContain("meta.bar");
    expect(source).toContain("variant={meta.badge}");
  });

  it("deep-links appointment clicks to the admin schedule day view", () => {
    expect(source).toContain("useNavigate");
    expect(source).toContain('to: "/schedule"');
    expect(source).toContain('view: "day"');
    expect(source).toContain("eventId: event.id");
  });
});

/** Utility-prefixed classes for one pseudo-element, e.g. `*:before:` → ["bottom-1", ...]. */
function pseudoClasses(element: Element, pseudo: "before" | "after"): string[] {
  const prefix = `*:${pseudo}:`;
  return element.className
    .split(/\s+/)
    .filter((cls) => cls.startsWith(prefix))
    .map((cls) => cls.slice(prefix.length));
}

/** The vertical edge a marker is anchored to (`top` / `bottom`), if any. */
function verticalEdge(classes: string[]): string | undefined {
  return classes.find((cls) => /^(top|bottom)-/.test(cls))?.split("-")[0];
}

/** 20:00Z on Wed 11 Nov is 01:30 on Thu 12 Nov in Kolkata: "today" is the 12th, in every zone. */
const NOW = new Date("2026-11-11T20:00:00.000Z");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.mocked(useQuery).mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("RightSidebarDrawer calendar event markers", () => {
  it("draws today's event marker apart from the coss today dot", () => {
    const today = NOW;
    vi.mocked(useQuery).mockReturnValue({
      data: {
        events: [
          {
            id: "evt-1",
            status: "scheduled",
            scheduledAt: today.toISOString(),
            durationMinutes: 30,
            reason: "Follow-up",
            patientId: "pat-1",
            providerId: "prov-1",
          },
        ],
      },
      isLoading: false,
    } as unknown as ReturnType<typeof useQuery>);

    const { container } = render(
      <RightSidebarDrawerProvider>
        <RightSidebarDrawer />
      </RightSidebarDrawerProvider>,
    );

    const todayCell = container.querySelector('[data-today="true"]');
    expect(todayCell).not.toBeNull();
    // Today is the IST date, and the event (01:30 IST on the 12th) marks it.
    expect(todayCell).toHaveAttribute("data-day", "2026-11-12");

    const todayDot = pseudoClasses(todayCell!, "after");
    const eventMarker = pseudoClasses(todayCell!, "before");
    // Both markers are present on today's cell...
    expect(todayDot).toContain("rounded-full");
    expect(eventMarker).toContain("rounded-full");
    // ...but anchored to different edges, so "today with events" is distinguishable.
    expect(verticalEdge(todayDot)).toBe("bottom");
    expect(verticalEdge(eventMarker)).toBeDefined();
    expect(verticalEdge(eventMarker)).not.toBe(verticalEdge(todayDot));
  });
});

const EVENT = {
  id: "evt-9",
  status: "scheduled",
  scheduledAt: "2026-11-11T20:00:00.000Z", // 12 Nov, 01:30 IST
  durationMinutes: 30,
  reason: "Follow-up",
  patientId: "pat-12345678",
  providerId: "prov-1",
};

function renderDrawerWith(events: Array<typeof EVENT>) {
  vi.mocked(useQuery).mockReturnValue({
    data: { events },
    isLoading: false,
  } as unknown as ReturnType<typeof useQuery>);
  return render(
    <RightSidebarDrawerProvider>
      <RightSidebarDrawer />
    </RightSidebarDrawerProvider>,
  );
}

function renderDrawerWithEvent() {
  return renderDrawerWith([EVENT]);
}

describe("RightSidebarDrawer panel", () => {
  it("floats the tool panel as a coss Card on the right", () => {
    const { container } = renderDrawerWithEvent();
    const panel = container.querySelector<HTMLElement>('[data-slot="right-sidebar-panel"]')!;
    expect(panel).not.toBeNull();
    for (const cls of ["fixed", "right-4", "w-[480px]", "overflow-hidden", "invisible"]) {
      expect(panel.classList, cls).toContain(cls);
    }
    // coss Card surface (border, card fill, radius) instead of hand-set classes.
    expect(panel.classList).toContain("bg-card");
    expect(panel.classList).toContain("rounded-2xl");
    expect(panel.className).not.toMatch(/\bshadow-sm\b/);
  });

  it("shows the day on the lazily loaded ScheduleCalendar and opens events from it", async () => {
    const user = userEvent.setup();
    navigate.mockClear();
    renderDrawerWithEvent();
    await user.click(screen.getByRole("button", { name: "Time", hidden: true }));

    const calendar = await screen.findByTestId("schedule-calendar");
    expect(calendar).toHaveAttribute("data-view", "day");
    const props = calendarProps.current!;
    expect(props.date).toBeInstanceOf(Date);
    expect(props.items).toEqual([
      expect.objectContaining({ id: "evt-9", title: "Patient pat-1234", red: false }),
    ]);

    await user.click(within(calendar).getByText("Patient pat-1234"));
    expect(navigate).toHaveBeenCalledWith({
      to: "/schedule",
      search: expect.objectContaining({ view: "day", eventId: "evt-9" }),
    });
  });

  it("ignores calendar ids that are not in the loaded day", async () => {
    const user = userEvent.setup();
    navigate.mockClear();
    renderDrawerWithEvent();
    await user.click(screen.getByRole("button", { name: "Time", hidden: true }));
    await screen.findByTestId("schedule-calendar");
    (calendarProps.current!.onOpenItem as (id: string) => void)("missing");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("marks only cancelled events red on the calendar", async () => {
    const user = userEvent.setup();
    renderDrawerWith([EVENT, { ...EVENT, id: "evt-c", status: "cancelled" }]);
    await user.click(screen.getByRole("button", { name: "Time", hidden: true }));
    await screen.findByTestId("schedule-calendar");
    const items = calendarProps.current!.items as Array<{ id: string; red: boolean }>;
    expect(items.map(({ id, red }) => [id, red])).toEqual([
      ["evt-9", false],
      ["evt-c", true],
    ]);
  });
});

describe("RightSidebarDrawer agenda", () => {
  it("lists events as coss Buttons with STATUS_META Badges, red only for cancelled", () => {
    renderDrawerWith([
      EVENT,
      { ...EVENT, id: "evt-c", status: "cancelled", patientId: "pat-cancel1" },
      { ...EVENT, id: "evt-d", status: "completed", patientId: "pat-done001" },
    ]);

    const scheduled = screen.getByRole("button", { name: /Patient pat-1234/, hidden: true });
    const cancelled = screen.getByRole("button", { name: /Patient pat-canc/, hidden: true });
    const completed = screen.getByRole("button", { name: /Patient pat-done/, hidden: true });
    for (const row of [scheduled, cancelled, completed]) {
      expect(row).toHaveAttribute("data-slot", "button");
      expect(row).toHaveAttribute("type", "button");
    }

    const badge = (row: HTMLElement, label: string) => {
      const el = within(row).getByText(label);
      expect(el).toHaveAttribute("data-slot", "badge");
      return el;
    };
    expect(badge(cancelled, "Cancelled").className).toMatch(/\bbg-destructive\b/);
    expect(badge(scheduled, "Scheduled").className).not.toMatch(/destructive/);
    expect(badge(completed, "Completed").className).toMatch(/\bbg-secondary\b/);
    expect(badge(completed, "Completed").className).not.toMatch(/destructive/);
  });

  it("opens an agenda event by click and by keyboard", async () => {
    const user = userEvent.setup();
    navigate.mockClear();
    renderDrawerWithEvent();
    const row = screen.getByRole("button", { name: /Patient pat-1234/, hidden: true });

    await user.click(row);
    expect(navigate).toHaveBeenLastCalledWith({
      to: "/schedule",
      search: expect.objectContaining({ view: "day", eventId: "evt-9" }),
    });

    navigate.mockClear();
    row.focus();
    await user.keyboard("{Enter}");
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("lists the selected IST day's events at their IST times", () => {
    renderDrawerWith([
      EVENT,
      // 23:59 IST on 11 Nov: the day before the one shown.
      { ...EVENT, id: "evt-prev", patientId: "pat-prevday1", scheduledAt: "2026-11-11T18:29:00.000Z" },
    ]);

    const row = screen.getByRole("button", { name: /Patient pat-1234/, hidden: true });
    expect(within(row).getByText("1:30 am")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Patient pat-prev/, hidden: true })).toBeNull();
    expect(screen.getByText("1 event")).toBeInTheDocument();
  });

  it("deep-links an event to its IST day", async () => {
    const user = userEvent.setup();
    navigate.mockClear();
    renderDrawerWithEvent();

    await user.click(screen.getByRole("button", { name: /Patient pat-1234/, hidden: true }));
    expect(navigate).toHaveBeenLastCalledWith({
      to: "/schedule",
      search: { date: "2026-11-12", view: "day", eventId: "evt-9" },
    });
  });

  it("fetches the selected IST day and the whole month grid around it", () => {
    renderDrawerWithEvent();

    const windows = vi
      .mocked(useQuery)
      .mock.calls.map(([options]) => (options as unknown as { queryKey: [{ from: string; to: string }] }).queryKey[0])
      .map(({ from, to }) => ({ from, to }));
    // Thu 12 Nov IST, and Sun 1 Nov – Sat 12 Dec (six weeks from the Sunday on or before the 1st).
    expect(windows).toContainEqual({ from: "2026-11-11T18:30:00.000Z", to: "2026-11-12T18:30:00.000Z" });
    expect(windows).toContainEqual({ from: "2026-10-31T18:30:00.000Z", to: "2026-12-12T18:30:00.000Z" });
  });

  it("shows a coss Empty when the day has no events", () => {
    const { container } = renderDrawerWith([]);
    expect(screen.getByText("No appointments")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="empty"]')).not.toBeNull();
  });
});

/** Every query option object the drawer handed to useQuery, newest last. */
function queryCalls() {
  return vi.mocked(useQuery).mock.calls.map(
    ([options]) =>
      options as unknown as { queryKey: [{ from: string; to: string }]; enabled?: boolean },
  );
}

/** The month-grid queries (42 days) among the drawer's queries. */
function monthWindows() {
  return queryCalls()
    .map(({ queryKey: [{ from, to }] }) => ({ from, to }))
    .filter(({ from, to }) => new Date(to).getTime() - new Date(from).getTime() === 42 * 86_400_000);
}

function OpenCalendarButton() {
  const { openCalendar, openAssistant } = useRightSidebarDrawer();
  return (
    <>
      <button type="button" onClick={openCalendar}>
        open calendar
      </button>
      <button type="button" onClick={openAssistant}>
        open assistant
      </button>
    </>
  );
}

function renderToggleableDrawer() {
  vi.mocked(useQuery).mockReturnValue({
    data: { events: [EVENT] },
    isLoading: false,
  } as unknown as ReturnType<typeof useQuery>);
  return render(
    <RightSidebarDrawerProvider>
      <OpenCalendarButton />
      <RightSidebarDrawer />
    </RightSidebarDrawerProvider>,
  );
}

describe("RightSidebarDrawer fetches only while the calendar is shown", () => {
  it("disables both schedule queries while the drawer is closed", () => {
    renderToggleableDrawer();

    const calls = queryCalls();
    expect(calls.length).toBeGreaterThanOrEqual(2);
    expect(calls.every((options) => options.enabled === false)).toBe(true);
  });

  it("enables them once the calendar panel opens", async () => {
    const user = userEvent.setup();
    renderToggleableDrawer();
    vi.mocked(useQuery).mockClear();

    await user.click(screen.getByRole("button", { name: "open calendar" }));

    const calls = queryCalls();
    expect(calls.length).toBeGreaterThanOrEqual(2);
    expect(calls.every((options) => options.enabled === true)).toBe(true);
  });

  it("keeps them disabled while the drawer shows the assistant instead", async () => {
    const user = userEvent.setup();
    renderToggleableDrawer();
    await user.click(screen.getByRole("button", { name: "open assistant" }));

    const calls = queryCalls();
    expect(calls.at(-1)?.enabled).toBe(false);
  });
});

describe("RightSidebarDrawer event dots follow the visible month", () => {
  it("fetches the month the picker pages to, keeping the selected day", async () => {
    const user = userEvent.setup();
    renderToggleableDrawer();
    await user.click(screen.getByRole("button", { name: "open calendar" }));

    // Opens on November 2026 (today, 12 Nov IST): Sun 1 Nov – Sat 12 Dec.
    expect(monthWindows().at(-1)).toEqual({
      from: "2026-10-31T18:30:00.000Z",
      to: "2026-12-12T18:30:00.000Z",
    });

    await user.click(screen.getByRole("button", { name: /next month/i, hidden: true }));
    // December 2026 starts on a Tuesday: Sun 29 Nov – Sat 9 Jan.
    expect(monthWindows().at(-1)).toEqual({
      from: "2026-11-28T18:30:00.000Z",
      to: "2027-01-09T18:30:00.000Z",
    });
    // The card title names the visible month too.
    expect(screen.getAllByText("December 2026").length).toBeGreaterThan(0);
    expect(screen.queryByText("November 2026")).toBeNull();

    // The selected day (and so its agenda) stays on 12 Nov.
    const dayWindow = queryCalls()
      .map(({ queryKey: [{ from, to }] }) => ({ from, to }))
      .filter(({ from, to }) => new Date(to).getTime() - new Date(from).getTime() === 86_400_000)
      .at(-1);
    expect(dayWindow).toEqual({ from: "2026-11-11T18:30:00.000Z", to: "2026-11-12T18:30:00.000Z" });

    await user.click(screen.getByRole("button", { name: /previous month/i, hidden: true }));
    await user.click(screen.getByRole("button", { name: /previous month/i, hidden: true }));
    // October 2026 starts on a Thursday: Sun 27 Sep – Sat 7 Nov.
    expect(monthWindows().at(-1)).toEqual({
      from: "2026-09-26T18:30:00.000Z",
      to: "2026-11-07T18:30:00.000Z",
    });
  });

  it("draws dots for the paged-to month's events", async () => {
    const user = userEvent.setup();
    const decemberEvent = { ...EVENT, id: "evt-dec", scheduledAt: "2026-12-20T05:00:00.000Z" };
    vi.mocked(useQuery).mockImplementation(((options: { queryKey: [{ from: string }] }) => ({
      data: {
        events: options.queryKey[0].from.startsWith("2026-11-28") ? [decemberEvent] : [],
      },
      isLoading: false,
    })) as unknown as typeof useQuery);
    const { container } = render(
      <RightSidebarDrawerProvider>
        <OpenCalendarButton />
        <RightSidebarDrawer />
      </RightSidebarDrawerProvider>,
    );
    await user.click(screen.getByRole("button", { name: "open calendar" }));
    await user.click(screen.getByRole("button", { name: /next month/i, hidden: true }));

    const marked = container.querySelector('[data-day="2026-12-20"]');
    expect(marked).not.toBeNull();
    expect(pseudoClasses(marked!, "before")).toContain("rounded-full");
    const unmarked = container.querySelector('[data-day="2026-12-21"]');
    expect(pseudoClasses(unmarked!, "before")).toEqual([]);
  });

  it("moves the visible month to a day picked from a neighbouring month", async () => {
    const user = userEvent.setup();
    const { container } = renderToggleableDrawer();
    await user.click(screen.getByRole("button", { name: "open calendar" }));

    // Sat 5 Dec is an outside day on November's (five-week) grid.
    const outside = container.querySelector('[data-day="2026-12-05"] button');
    expect(outside).not.toBeNull();
    await user.click(outside!);

    expect(monthWindows().at(-1)).toEqual({
      from: "2026-11-28T18:30:00.000Z",
      to: "2027-01-09T18:30:00.000Z",
    });
  });
});
