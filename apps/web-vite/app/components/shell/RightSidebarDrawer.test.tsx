import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

  it("uses borderless shadow surfaces for the right drawer cards", () => {
    expect(source).toContain('"w-[480px] overflow-hidden rounded-4xl bg-sidebar shadow-[0_0_44px_color-mix(in_oklch,var(--foreground)_16%,transparent)]"');
    expect(source).toContain('className="shrink-0 gap-3 border-0 py-4 shadow-[0_0_18px_color-mix(in_oklch,var(--foreground)_8%,transparent)] ring-0"');
    expect(source).toContain('className="flex min-h-0 flex-1 flex-col gap-3 border-0 bg-transparent py-4 shadow-none ring-0"');
    expect(source).toContain('className="relative grid rounded-3xl bg-transparent"');
    expect(source).toContain('className="h-full min-h-60 border border-dashed border-border/80 bg-transparent p-6 shadow-none"');
    expect(source).not.toContain("<Separator />");
    expect(source).not.toContain('"w-[480px] overflow-hidden rounded-4xl border bg-background"');
    expect(source).not.toContain('"w-[480px] overflow-hidden rounded-4xl bg-background');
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
