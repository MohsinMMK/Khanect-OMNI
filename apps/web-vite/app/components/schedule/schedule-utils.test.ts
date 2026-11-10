import { describe, expect, it } from "vite-plus/test";
import type { ScheduleEvent } from "@khanect/data-layer";
import {
  STATUS_META,
  STATUS_ORDER,
  istDateAt,
  istDayKey,
  scheduleItems,
  startOfWeek,
  stepDate,
  weekWindow,
} from "./schedule-utils";

const EVENT: ScheduleEvent = {
  id: "11111111-1111-4111-8111-111111111111",
  kind: "appointment",
  patientId: "22222222-2222-4222-8222-222222222222",
  providerId: "33333333-3333-4333-8333-333333333333",
  scheduledAt: "2026-11-10T04:30:00.000Z",
  durationMinutes: 45,
  status: "confirmed",
  reason: "Consultation",
  notes: undefined,
};

describe("STATUS_META", () => {
  it("labels every status and maps it to a stock Badge variant, red only for cancelled", () => {
    expect(Object.keys(STATUS_META).sort()).toEqual([...STATUS_ORDER].sort());
    expect(STATUS_META.cancelled).toEqual({ label: "Cancelled", badge: "destructive" });
    for (const status of STATUS_ORDER.filter((s) => s !== "cancelled")) {
      expect(["default", "secondary", "outline"]).toContain(STATUS_META[status].badge);
    }
  });
});

describe("scheduleItems", () => {
  it("maps schedule events to calendar items: end from the duration, red only when cancelled", () => {
    const items = scheduleItems(
      [EVENT, { ...EVENT, id: "44444444-4444-4444-8444-444444444444", status: "cancelled" }],
      (event) => `${event.reason} — Asha Rao`,
    );
    expect(items).toEqual([
      {
        id: EVENT.id,
        title: "Consultation — Asha Rao",
        start: "2026-11-10T04:30:00.000Z",
        end: "2026-11-10T05:15:00.000Z",
        red: false,
      },
      {
        id: "44444444-4444-4444-8444-444444444444",
        title: "Consultation — Asha Rao",
        start: "2026-11-10T04:30:00.000Z",
        end: "2026-11-10T05:15:00.000Z",
        red: true,
      },
    ]);
  });
});

describe("stepDate", () => {
  const anchor = new Date(2026, 10, 10, 9, 30);

  it("steps a day, a week or a month on the local calendar, keeping the time of day", () => {
    expect(stepDate("day", anchor, 1)).toEqual(new Date(2026, 10, 11, 9, 30));
    expect(stepDate("day", anchor, -1)).toEqual(new Date(2026, 10, 9, 9, 30));
    expect(stepDate("week", anchor, 1)).toEqual(new Date(2026, 10, 17, 9, 30));
    expect(stepDate("week", anchor, -1)).toEqual(new Date(2026, 10, 3, 9, 30));
    expect(stepDate("month", anchor, 1)).toEqual(new Date(2026, 11, 10, 9, 30));
    expect(stepDate("month", anchor, -1)).toEqual(new Date(2026, 9, 10, 9, 30));
  });

  it("never mutates the anchor", () => {
    const before = anchor.getTime();
    stepDate("week", anchor, 1);
    expect(anchor.getTime()).toBe(before);
  });
});

describe("weekWindow", () => {
  it("spans the shown week from its first local midnight to the next week's", () => {
    const anchor = new Date(2026, 10, 12, 15, 0);
    const start = startOfWeek(anchor);
    const next = new Date(start);
    next.setDate(start.getDate() + 7);
    expect(weekWindow(anchor)).toEqual({ from: start.toISOString(), to: next.toISOString() });
  });

  it("is the same window for every day of one week (one cache entry per week)", () => {
    const sunday = startOfWeek(new Date(2026, 10, 12));
    const saturday = new Date(sunday);
    saturday.setDate(sunday.getDate() + 6);
    saturday.setHours(23, 59);
    expect(weekWindow(saturday)).toEqual(weekWindow(sunday));
  });
});

describe("IST day helpers", () => {
  it("names the Asia/Kolkata calendar day of an instant, around IST midnight too", () => {
    expect(istDayKey(new Date("2026-11-10T18:29:59.000Z"))).toBe("2026-11-10");
    expect(istDayKey(new Date("2026-11-10T18:30:00.000Z"))).toBe("2026-11-11");
    expect(istDayKey(new Date("2026-11-10T00:00:00.000Z"))).toBe("2026-11-10");
  });

  it("builds the instant of a wall-clock time on an IST day", () => {
    expect(istDateAt("2026-11-10", 8).toISOString()).toBe("2026-11-10T02:30:00.000Z");
    expect(istDateAt("2026-11-10", 20).toISOString()).toBe("2026-11-10T14:30:00.000Z");
    expect(istDateAt("2026-11-10", 14, 30).toISOString()).toBe("2026-11-10T09:00:00.000Z");
  });
});
