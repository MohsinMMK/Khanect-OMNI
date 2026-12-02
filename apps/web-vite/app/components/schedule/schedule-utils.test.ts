import { describe, expect, it } from "vite-plus/test";
import type { ScheduleEvent } from "@khanect/data-layer";
import { afterEach, beforeEach, vi } from "vite-plus/test";
import {
  IST_TIME_ZONE,
  istGreeting,
  STATUS_META,
  anchorFromDayKey,
  STATUS_ORDER,
  dayKeyOf,
  eventsForDay,
  formatRangeForView,
  istDateAt,
  istDayKey,
  istToday,
  parseDayKey,
  scheduleItems,
  scheduleWindow,
  scheduleWindowInput,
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

  it("steps a day or a week on the local calendar, keeping the time of day", () => {
    expect(stepDate("day", anchor, 1)).toEqual(new Date(2026, 10, 11, 9, 30));
    expect(stepDate("day", anchor, -1)).toEqual(new Date(2026, 10, 9, 9, 30));
    expect(stepDate("week", anchor, 1)).toEqual(new Date(2026, 10, 17, 9, 30));
    expect(stepDate("week", anchor, -1)).toEqual(new Date(2026, 10, 3, 9, 30));
  });

  it("steps a month to the 1st of the next or previous month (as kloq does)", () => {
    expect(stepDate("month", anchor, 1)).toEqual(new Date(2026, 11, 1));
    expect(stepDate("month", anchor, -1)).toEqual(new Date(2026, 9, 1));
  });

  it.each([
    // [anchor, next, previous]: setMonth on the 29th–31st would overflow and skip a month.
    ["31 Jan", new Date(2026, 0, 31), new Date(2026, 1, 1), new Date(2025, 11, 1)],
    ["30 Jan (leap year)", new Date(2028, 0, 30), new Date(2028, 1, 1), new Date(2027, 11, 1)],
    ["29 Feb (leap day)", new Date(2028, 1, 29), new Date(2028, 2, 1), new Date(2028, 0, 1)],
    ["31 Mar", new Date(2026, 2, 31), new Date(2026, 3, 1), new Date(2026, 1, 1)],
    ["31 May", new Date(2026, 4, 31), new Date(2026, 5, 1), new Date(2026, 3, 1)],
    ["31 Dec", new Date(2026, 11, 31, 23, 59), new Date(2027, 0, 1), new Date(2026, 10, 1)],
  ])("never skips a month from %s", (_label, from, next, previous) => {
    expect(stepDate("month", from, 1)).toEqual(next);
    expect(stepDate("month", from, -1)).toEqual(previous);
  });

  it("walks every month of a year from the 31st without skipping one", () => {
    let date = new Date(2026, 0, 31);
    const months: number[] = [];
    for (let i = 0; i < 12; i += 1) {
      months.push(date.getMonth());
      date = stepDate("month", date, 1);
    }
    expect(months).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(date).toEqual(new Date(2027, 0, 1));
  });

  it("never mutates the anchor", () => {
    const before = anchor.getTime();
    stepDate("week", anchor, 1);
    expect(anchor.getTime()).toBe(before);
  });
});

/**
 * Expected windows are written out by hand: IST is UTC+05:30, so IST midnight of day D is
 * 18:30Z on D-1. Nov 2026 starts on a Sunday; kloq's month grid is 42 days from that Sunday.
 */
describe("scheduleWindow (what kloq shows, fetched as IST midnights)", () => {
  // Wed 11 Nov 2026, as a calendar anchor (local Y/M/D), at an odd time of day.
  const anchor = new Date(2026, 10, 11, 15, 45);

  it("day: IST 00:00 of the day up to IST 00:00 of the next", () => {
    expect(scheduleWindow("day", anchor)).toEqual({
      from: "2026-11-10T18:30:00.000Z",
      to: "2026-11-11T18:30:00.000Z",
    });
  });

  it("week: Sun 8 – Sat 14 Nov, the week kloq draws with weekStartsOn Sunday", () => {
    expect(scheduleWindow("week", anchor)).toEqual({
      from: "2026-11-07T18:30:00.000Z",
      to: "2026-11-14T18:30:00.000Z",
    });
    expect(weekWindow(anchor)).toEqual(scheduleWindow("week", anchor));
  });

  it("week: a Sunday and a Saturday anchor stay in their own week", () => {
    expect(weekWindow(new Date(2026, 10, 8))).toEqual({
      from: "2026-11-07T18:30:00.000Z",
      to: "2026-11-14T18:30:00.000Z",
    });
    expect(weekWindow(new Date(2026, 10, 14, 23, 59))).toEqual({
      from: "2026-11-07T18:30:00.000Z",
      to: "2026-11-14T18:30:00.000Z",
    });
    expect(weekWindow(new Date(2026, 10, 15))).toEqual({
      from: "2026-11-14T18:30:00.000Z",
      to: "2026-11-21T18:30:00.000Z",
    });
  });

  it("month: kloq's 42-day grid, Sun 1 Nov – Sat 12 Dec 2026", () => {
    const window = scheduleWindow("month", anchor);
    expect(window).toEqual({
      from: "2026-10-31T18:30:00.000Z",
      to: "2026-12-12T18:30:00.000Z",
    });
    expect((Date.parse(window.to) - Date.parse(window.from)) / 86_400_000).toBe(42);
  });

  it("month: a month that does not start on Sunday starts the grid on the Sunday before", () => {
    // 1 Dec 2026 is a Tuesday: the grid runs Sun 29 Nov – Sat 9 Jan 2027.
    expect(scheduleWindow("month", new Date(2026, 11, 31))).toEqual({
      from: "2026-11-28T18:30:00.000Z",
      to: "2027-01-09T18:30:00.000Z",
    });
  });
});

describe("scheduleWindowInput", () => {
  it("is the page's whole query input: the window, the filters, ascending by time", () => {
    expect(scheduleWindowInput("week", new Date(2026, 10, 11))).toEqual({
      from: "2026-11-07T18:30:00.000Z",
      to: "2026-11-14T18:30:00.000Z",
      search: undefined,
      status: undefined,
      providerId: undefined,
      patientId: undefined,
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: 200,
      offset: 0,
    });
    expect(
      scheduleWindowInput("day", new Date(2026, 10, 11), {
        search: "  asha ",
        status: "cancelled",
        providerId: " p-1 ",
        patientId: "",
      }),
    ).toMatchObject({ search: "asha", status: ["cancelled"], providerId: "p-1", patientId: undefined });
  });
});

describe("IST today and anchors", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("today is the IST calendar day, whatever the machine's zone (20:00Z on 11 Nov is 12 Nov IST)", () => {
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));
    const today = istToday();
    expect([today.getFullYear(), today.getMonth(), today.getDate()]).toEqual([2026, 10, 12]);
    expect(dayKeyOf(today)).toBe("2026-11-12");
    expect(scheduleWindow("day", today)).toEqual({
      from: "2026-11-11T18:30:00.000Z",
      to: "2026-11-12T18:30:00.000Z",
    });
    expect(weekWindow(today)).toEqual({
      from: "2026-11-07T18:30:00.000Z",
      to: "2026-11-14T18:30:00.000Z",
    });
  });

  it("names an anchor's own calendar day", () => {
    expect(dayKeyOf(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("parseDayKey (the one strict ?date= parser)", () => {
  it.each(["2026-11-12", "2026-01-01", "2026-12-31", "2028-02-29", "2026-02-28"])(
    "accepts the real day %s",
    (value) => {
      expect(parseDayKey(value)).toBe(value);
      expect(dayKeyOf(anchorFromDayKey(value))).toBe(value);
    },
  );

  it.each([
    "2026-02-31",
    "2026-02-29",
    "2026-04-31",
    "2026-13-01",
    "2026-00-10",
    "2026-11-00",
    "2026-11-32",
    "2026-1-01",
    "2026-11-1",
    "26-11-12",
    "2026/11/12",
    "2026-11-12T00:00:00",
    " 2026-11-12",
    "",
  ])("rejects %j", (value) => {
    expect(parseDayKey(value)).toBeUndefined();
  });

  it.each([undefined, null, 20261112, ["2026-11-12"], { date: "2026-11-12" }])(
    "rejects the non-string %j",
    (value) => {
      expect(parseDayKey(value)).toBeUndefined();
    },
  );
});

describe("eventsForDay", () => {
  it("keeps the events on the anchor's IST day, in time order", () => {
    const late = { ...EVENT, id: "late", scheduledAt: "2026-11-11T20:00:00.000Z" }; // 12 Nov 01:30 IST
    const early = { ...EVENT, id: "early", scheduledAt: "2026-11-11T18:30:00.000Z" }; // 12 Nov 00:00 IST
    const before = { ...EVENT, id: "before", scheduledAt: "2026-11-11T18:29:00.000Z" }; // 11 Nov 23:59 IST
    expect(eventsForDay([late, before, early], new Date(2026, 10, 12)).map((e) => e.id)).toEqual([
      "early",
      "late",
    ]);
    expect(eventsForDay([late, before, early], new Date(2026, 10, 11)).map((e) => e.id)).toEqual([
      "before",
    ]);
  });
});

describe("formatRangeForView", () => {
  it("titles a day with its weekday, day, month and year", () => {
    expect(formatRangeForView("day", new Date(2026, 10, 11, 23, 30))).toBe("Wednesday, 11 November 2026");
  });

  it("titles a week inside one month with the month once", () => {
    expect(formatRangeForView("week", new Date(2026, 10, 11))).toBe("8 – 14 Nov 2026");
  });

  it("titles a week across two months with both months", () => {
    expect(formatRangeForView("week", new Date(2026, 11, 2))).toBe("29 Nov – 5 Dec 2026");
  });

  it("titles a week across two years with both years", () => {
    expect(formatRangeForView("week", new Date(2026, 11, 30))).toBe("27 Dec 2026 – 2 Jan 2027");
  });

  it("titles a month with its name and year", () => {
    expect(formatRangeForView("month", new Date(2026, 10, 30, 23, 0))).toBe("November 2026");
  });
});

describe("IST_TIME_ZONE", () => {
  it("is the zone the schedule formats in", () => {
    expect(IST_TIME_ZONE).toBe("Asia/Kolkata");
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

describe("istGreeting", () => {
  it.each([
    ["2026-12-02T00:00:00Z", "Good morning"], // 05:30 IST
    ["2026-12-02T06:29:00Z", "Good morning"], // 11:59 IST
    ["2026-12-02T06:30:00Z", "Good afternoon"], // 12:00 IST
    ["2026-12-02T11:29:00Z", "Good afternoon"], // 16:59 IST
    ["2026-12-02T11:30:00Z", "Good evening"], // 17:00 IST
    ["2026-12-01T19:00:00Z", "Good morning"], // 00:30 IST next day, still UTC evening
  ])("greets %s as %s on the IST clock", (iso, expected) => {
    expect(istGreeting(new Date(iso))).toBe(expected);
  });
});
