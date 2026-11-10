import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, "..", file), "utf8");

describe("facilities and fulfillment schedules (Stage 6)", () => {
  const surfaces = [
    {
      lazy: "_authenticated._facilities.facilities.schedule.lazy.tsx",
      loader: "_authenticated._facilities.facilities.schedule.tsx",
    },
    {
      lazy: "_authenticated._fulfillment.fulfillment.schedule.lazy.tsx",
      loader: "_authenticated._fulfillment.fulfillment.schedule.tsx",
    },
  ];

  it.each(surfaces)("$lazy shows the shared kloq week page instead of a hand-built grid", ({ lazy }) => {
    const source = read(lazy);
    expect(source).toContain("<WeekSchedulePage");
    expect(source).not.toMatch(/eventsByDay|grid-cols-7|dayNames|\.map\(\(event\)/);
  });

  it.each(surfaces)("$loader prefetches the same week window the page first asks for", ({ loader }) => {
    const source = read(loader);
    expect(source).toContain("scheduleWindowQueryOptions(webRuntime, weekWindow(new Date()))");
  });
});
