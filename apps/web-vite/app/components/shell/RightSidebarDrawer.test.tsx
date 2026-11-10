import { describe, expect, it, vi } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "@testing-library/react";

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return { ...actual, useQuery: vi.fn() };
});

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, useNavigate: () => vi.fn() };
});

vi.mock("@khanect/data-layer", () => ({
  scheduleWindowQueryOptions: (_runtime: unknown, window: unknown) => ({ queryKey: [window] }),
}));

vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));
vi.mock("../ai", () => ({ AIChatPanel: () => null }));

import { useQuery } from "@tanstack/react-query";
import { RightSidebarDrawer, RightSidebarDrawerProvider } from "./RightSidebarDrawer";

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

  it("uses inset-matching surface for the right tool panel (not sidebar chrome)", () => {
    // Panel must sit on the content canvas language: background + border + soft shadow.
    expect(source).toContain(
      '"w-[480px] overflow-hidden rounded-2xl border bg-background shadow-sm"',
    );
    expect(source).not.toContain("bg-sidebar shadow-[0_0_44px");
    expect(source).not.toContain("rounded-4xl bg-sidebar");
  });

  it("reuses schedule timeline utilities instead of drawer-local timeline models", () => {
    expect(source).toContain("STATUS_META");
    expect(source).toContain("eventsForDay");
    expect(source).toContain("formatTime");
    expect(source).toContain("layoutDayEvents");
    expect(source).not.toContain("interface TimelineEvent");
    expect(source).not.toContain("function DailyTimeline");
    expect(source).not.toContain("function toTimelineEvent");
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

describe("RightSidebarDrawer calendar event markers", () => {
  it("draws today's event marker apart from the coss today dot", () => {
    const today = new Date();
    today.setHours(10, 0, 0, 0);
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
