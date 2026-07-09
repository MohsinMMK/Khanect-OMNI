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
