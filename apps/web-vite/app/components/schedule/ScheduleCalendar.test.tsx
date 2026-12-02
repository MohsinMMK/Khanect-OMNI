import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { ThemeProvider, useTheme } from "@/lib/theme/theme-provider";
import { ScheduleCalendar, toKloqEvents, type ScheduleCalendarItem } from "./ScheduleCalendar";

/** kloq reads the anchor's local year/month/day as the IST calendar day, in any browser zone. */
const DAY = new Date(2026, 10, 10);

const ITEMS: ScheduleCalendarItem[] = [
  { id: "appt-1", title: "Consultation — Asha Rao", start: "2026-11-10T04:30:00.000Z", end: "2026-11-10T05:00:00.000Z" },
  { id: "appt-2", title: "Follow-up — Ravi K", start: "2026-11-10T06:00:00.000Z", end: "2026-11-10T06:45:00.000Z", red: true },
];

function renderCalendar(props: Partial<React.ComponentProps<typeof ScheduleCalendar>> = {}) {
  const onOpenItem = vi.fn();
  const utils = render(
    <ThemeProvider>
      <div style={{ height: 800, width: 1200 }}>
        <ScheduleCalendar items={ITEMS} view="day" date={DAY} onOpenItem={onOpenItem} {...props} />
      </div>
    </ThemeProvider>,
  );
  return { ...utils, onOpenItem };
}

async function eventBlock(title: string) {
  const text = await screen.findByText(title);
  const block = text.closest<HTMLElement>("[data-cal-event]");
  expect(block).not.toBeNull();
  return block!;
}

describe("toKloqEvents", () => {
  it("makes every event read-only and keeps red for the items marked red only", () => {
    expect(toKloqEvents(ITEMS)).toEqual([
      {
        id: "appt-1",
        title: "Consultation — Asha Rao",
        start: "2026-11-10T04:30:00.000Z",
        end: "2026-11-10T05:00:00.000Z",
        readOnly: true,
        color: "blue",
      },
      {
        id: "appt-2",
        title: "Follow-up — Ravi K",
        start: "2026-11-10T06:00:00.000Z",
        end: "2026-11-10T06:45:00.000Z",
        readOnly: true,
        color: "rose",
      },
    ]);
  });

  it("carries the lane id for the timeline", () => {
    expect(toKloqEvents([{ ...ITEMS[0], laneId: "ot-1" }])[0]).toMatchObject({ resourceId: "ot-1" });
  });
});

describe("ScheduleCalendar", () => {
  it("renders the items in kloq", async () => {
    renderCalendar();
    expect(await eventBlock("Consultation — Asha Rao")).toBeInTheDocument();
    expect(await eventBlock("Follow-up — Ravi K")).toBeInTheDocument();
  });

  it("never shows kloq's sample events when there are no items", async () => {
    const { container } = renderCalendar({ items: [] });
    await waitFor(() => expect(container.querySelector("[data-kloq-root]")).not.toBeNull());
    expect(container.querySelector("[data-cal-event]")).toBeNull();
  });

  it("opens our own sheet, never kloq's editor panel, when an event is chosen", async () => {
    const { onOpenItem } = renderCalendar();
    const block = await eventBlock("Consultation — Asha Rao");
    block.focus();
    fireEvent.keyDown(block, { key: "Enter" });
    await waitFor(() => expect(onOpenItem).toHaveBeenCalledWith("appt-1"));
    expect(document.querySelector("[data-event-panel]")).toBeNull();
  });

  it("blocks edit and copy keys (no patient data on the clipboard)", async () => {
    renderCalendar();
    const block = await eventBlock("Consultation — Asha Rao");
    for (const init of [
      { key: "c", metaKey: true },
      { key: "c", ctrlKey: true },
      { key: "x", metaKey: true },
      { key: "v", ctrlKey: true },
      { key: "d", metaKey: true },
      { key: "z", ctrlKey: true },
      { key: "y", ctrlKey: true },
      { key: "Delete" },
      { key: "Backspace" },
      { key: "ArrowDown", altKey: true },
      { key: "d", code: "KeyD", altKey: true },
    ]) {
      // fireEvent returns false when the default was prevented.
      expect(fireEvent.keyDown(block, init), JSON.stringify(init)).toBe(false);
    }
    // Navigation keys still work.
    expect(fireEvent.keyDown(block, { key: "ArrowRight" })).toBe(true);
  });

  it("blocks ⌘C/Ctrl+C after a click even when focus has fallen back to <body> (kloq listens on document)", async () => {
    const write = vi.fn(() => Promise.resolve());
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { write, writeText }, configurable: true });
    renderCalendar();
    const block = await eventBlock("Consultation — Asha Rao");
    fireEvent.pointerDown(block, { button: 0, pointerId: 1 });
    fireEvent.pointerUp(block, { button: 0, pointerId: 1 });
    fireEvent.click(block);
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);

    for (const init of [{ key: "c", ctrlKey: true }, { key: "c", metaKey: true }, { key: "d", code: "KeyD", altKey: true }]) {
      expect(fireEvent.keyDown(document.body, init), JSON.stringify(init)).toBe(false);
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(write).not.toHaveBeenCalled();
    expect(writeText).not.toHaveBeenCalled();
    expect(document.documentElement).not.toHaveAttribute("data-design-mode");
  });

  it("leaves copy alone when the last click was outside the calendar", async () => {
    renderCalendar();
    await eventBlock("Consultation — Asha Rao");
    const outside = document.createElement("input");
    document.body.append(outside);
    fireEvent.pointerDown(outside, { button: 0, pointerId: 1 });
    outside.focus();
    expect(fireEvent.keyDown(outside, { key: "c", ctrlKey: true })).toBe(true);
    outside.remove();
  });

  it("blocks the context menu", async () => {
    renderCalendar();
    const block = await eventBlock("Consultation — Asha Rao");
    expect(fireEvent.contextMenu(block)).toBe(false);
    expect(document.querySelector('[data-slot="context-menu-popup"]')).toBeNull();
  });

  it("stops pointer-down and double-click on the empty grid (no drag-create, no quick-create)", async () => {
    const { container } = renderCalendar();
    await eventBlock("Consultation — Asha Rao");
    const canvas = container.querySelector<HTMLElement>("[data-cal-canvas]");
    expect(canvas).not.toBeNull();
    const reached = vi.fn();
    canvas!.addEventListener("pointerdown", reached);
    canvas!.addEventListener("dblclick", reached);
    fireEvent.pointerDown(canvas!, { button: 0, pointerId: 1 });
    fireEvent.doubleClick(canvas!);
    expect(reached).not.toHaveBeenCalled();
  });

  it("lets pointer-down reach events, so a click can still choose one", async () => {
    renderCalendar();
    const block = await eventBlock("Consultation — Asha Rao");
    const reached = vi.fn();
    block.addEventListener("pointerdown", reached);
    fireEvent.pointerDown(block, { button: 0, pointerId: 1 });
    expect(reached).toHaveBeenCalled();
  });

  it("follows the app's light/dark setting, never the OS scheme", async () => {
    function DarkToggle() {
      const { isDark, setIsDark } = useTheme();
      return (
        <button type="button" onClick={() => setIsDark(!isDark)}>
          toggle
        </button>
      );
    }
    const { container } = render(
      <ThemeProvider>
        <DarkToggle />
        <div style={{ height: 800, width: 1200 }}>
          <ScheduleCalendar items={ITEMS} view="day" date={DAY} onOpenItem={() => {}} />
        </div>
      </ThemeProvider>,
    );
    const root = await waitFor(() => {
      const el = container.querySelector<HTMLElement>("[data-kloq-root]");
      expect(el).not.toBeNull();
      return el!;
    });
    const darkBefore = root.classList.contains("dark");
    fireEvent.click(screen.getByRole("button", { name: "toggle" }));
    await waitFor(() => expect(root.classList.contains("dark")).toBe(!darkBefore));
    fireEvent.click(screen.getByRole("button", { name: "toggle" }));
    await waitFor(() => expect(root.classList.contains("dark")).toBe(darkBefore));
  });

  it("passes the viewer configuration to kloq", () => {
    const source = readFileSync(resolve(import.meta.dirname, "ScheduleCalendar.tsx"), "utf8");
    for (const prop of [
      "storage={false}",
      "defaultEvents={EMPTY}",
      "designMode={false}",
      "commandPalette={false}",
      'displayTimeZone="Asia/Kolkata"',
      'locale="en-IN"',
    ]) {
      expect(source).toContain(prop);
    }
    expect(source).not.toMatch(/onEventsChange|onCommit|onUndo|onRedo/);
  });
});
