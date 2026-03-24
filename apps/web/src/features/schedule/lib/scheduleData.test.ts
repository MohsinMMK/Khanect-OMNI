import { describe, expect, it } from "vitest";

import {
  addDays,
  addMinutes,
  capitalize,
  eventSortComparator,
  extractJoinUrl,
  findFirstUrl,
  formatTime,
  getPatientName,
  hasValidDate,
  inferEventType,
  isAppointmentInProgress,
  mapAppointmentColor,
  mapTaskColor,
  normalizeRole,
  startOfDay,
  toDayIndex,
  toScheduleEventFromAppointment,
  toScheduleEventFromTask,
  toStatusBadge,
  type AppointmentRow,
  type TaskRow,
} from "@/features/schedule/lib/scheduleData";

// ---------------------------------------------------------------------------
// normalizeRole
// ---------------------------------------------------------------------------

describe("normalizeRole", () => {
  it("returns empty string for null/undefined", () => {
    expect(normalizeRole(null)).toBe("");
    expect(normalizeRole(undefined)).toBe("");
  });

  it("lowercases and trims", () => {
    expect(normalizeRole("  Admin  ")).toBe("admin");
  });

  it("replaces spaces and hyphens with underscores", () => {
    expect(normalizeRole("Tenant Admin")).toBe("tenant_admin");
    expect(normalizeRole("tenant-admin")).toBe("tenant_admin");
    expect(normalizeRole("super  admin")).toBe("super_admin");
  });
});

// ---------------------------------------------------------------------------
// Date utilities
// ---------------------------------------------------------------------------

describe("startOfDay", () => {
  it("zeroes hours, minutes, seconds, milliseconds", () => {
    const result = startOfDay(new Date("2026-03-24T14:35:22.123Z"));
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });

  it("does not mutate the input", () => {
    const input = new Date("2026-03-24T14:35:22.123Z");
    const original = input.getTime();
    startOfDay(input);
    expect(input.getTime()).toBe(original);
  });
});

describe("addDays", () => {
  it("adds positive days", () => {
    const result = addDays(new Date("2026-03-24"), 3);
    expect(result.getDate()).toBe(27);
  });

  it("handles month boundary", () => {
    const result = addDays(new Date("2026-03-30"), 3);
    expect(result.getMonth()).toBe(3); // April
    expect(result.getDate()).toBe(2);
  });
});

describe("addMinutes", () => {
  it("adds minutes", () => {
    const base = new Date("2026-03-24T10:00:00Z");
    const result = addMinutes(base, 45);
    expect(result.toISOString()).toBe("2026-03-24T10:45:00.000Z");
  });
});

describe("formatTime", () => {
  it("formats as HH:MM with zero-padding", () => {
    const date = new Date(2026, 2, 24, 8, 5);
    expect(formatTime(date)).toBe("08:05");
  });

  it("handles midnight", () => {
    const date = new Date(2026, 2, 24, 0, 0);
    expect(formatTime(date)).toBe("00:00");
  });
});

describe("toDayIndex", () => {
  it("maps Monday to 0", () => {
    // 2026-03-23 is a Monday
    expect(toDayIndex(new Date(2026, 2, 23))).toBe(0);
  });

  it("maps Sunday to 6", () => {
    // 2026-03-29 is a Sunday
    expect(toDayIndex(new Date(2026, 2, 29))).toBe(6);
  });
});

// ---------------------------------------------------------------------------
// String utilities
// ---------------------------------------------------------------------------

describe("capitalize", () => {
  it("uppercases first letter", () => {
    expect(capitalize("hello")).toBe("Hello");
  });

  it("returns empty string unchanged", () => {
    expect(capitalize("")).toBe("");
  });
});

describe("toStatusBadge", () => {
  it("replaces underscores and title-cases", () => {
    expect(toStatusBadge("in_progress")).toBe("In Progress");
  });

  it("title-cases single word", () => {
    expect(toStatusBadge("pending")).toBe("Pending");
  });
});

// ---------------------------------------------------------------------------
// URL extraction
// ---------------------------------------------------------------------------

describe("findFirstUrl", () => {
  it("extracts URL from text", () => {
    expect(findFirstUrl("Join at https://meet.example.com/room today")).toBe(
      "https://meet.example.com/room",
    );
  });

  it("returns undefined when no URL present", () => {
    expect(findFirstUrl("No links here")).toBeUndefined();
  });

  it("finds http URLs", () => {
    expect(findFirstUrl("http://example.com")).toBe("http://example.com");
  });
});

describe("extractJoinUrl", () => {
  it("extracts from reason", () => {
    expect(extractJoinUrl("Virtual visit https://zoom.us/123", null)).toBe(
      "https://zoom.us/123",
    );
  });

  it("extracts from notes when reason is null", () => {
    expect(extractJoinUrl(null, "Link: https://meet.com/abc")).toBe(
      "https://meet.com/abc",
    );
  });

  it("returns undefined when both null", () => {
    expect(extractJoinUrl(null, null)).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// getPatientName
// ---------------------------------------------------------------------------

describe("getPatientName", () => {
  it("returns full name from object", () => {
    expect(getPatientName({ first_name: "John", last_name: "Doe" })).toBe("John Doe");
  });

  it("returns full name from array", () => {
    expect(getPatientName([{ first_name: "Jane", last_name: "Smith" }])).toBe("Jane Smith");
  });

  it("returns null for null input", () => {
    expect(getPatientName(null)).toBeNull();
  });

  it("returns null for empty array", () => {
    expect(getPatientName([])).toBeNull();
  });

  it("trims whitespace and returns null for blank names", () => {
    expect(getPatientName({ first_name: "  ", last_name: "  " })).toBeNull();
  });

  it("handles null first_name", () => {
    expect(getPatientName({ first_name: null, last_name: "Doe" })).toBe("Doe");
  });
});

// ---------------------------------------------------------------------------
// hasValidDate
// ---------------------------------------------------------------------------

describe("hasValidDate", () => {
  it("returns true for valid ISO string", () => {
    expect(hasValidDate("2026-03-24T10:00:00Z")).toBe(true);
  });

  it("returns false for null/undefined", () => {
    expect(hasValidDate(null)).toBe(false);
    expect(hasValidDate(undefined)).toBe(false);
  });

  it("returns false for invalid date string", () => {
    expect(hasValidDate("not-a-date")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// inferEventType
// ---------------------------------------------------------------------------

describe("inferEventType", () => {
  it("detects online/virtual appointments", () => {
    expect(inferEventType("Virtual consultation", null)).toBe("online");
    expect(inferEventType(null, "Telehealth visit")).toBe("online");
  });

  it("detects emergency", () => {
    expect(inferEventType("Emergency room visit", null)).toBe("emergency");
    expect(inferEventType("Urgent care", null)).toBe("emergency");
  });

  it("detects diagnostic", () => {
    expect(inferEventType("Lab test review", null)).toBe("diagnostic");
    expect(inferEventType("CT Scan", null)).toBe("diagnostic");
  });

  it("detects followup", () => {
    expect(inferEventType("Follow-up visit", null)).toBe("followup");
  });

  it("detects planning", () => {
    expect(inferEventType("Team meeting", null)).toBe("planning");
    expect(inferEventType("Shift handoff", null)).toBe("planning");
  });

  it("detects education", () => {
    expect(inferEventType("Training session", null)).toBe("education");
  });

  it("detects results", () => {
    expect(inferEventType("Result review", null)).toBe("results");
  });

  it("defaults to followup for unrecognized text", () => {
    expect(inferEventType("Regular appointment", null)).toBe("followup");
    expect(inferEventType(null, null)).toBe("followup");
  });
});

// ---------------------------------------------------------------------------
// Color mapping
// ---------------------------------------------------------------------------

describe("mapAppointmentColor", () => {
  it("returns neutral for completed", () => {
    expect(mapAppointmentColor("completed", false)).toBe("neutral");
  });

  it("returns chart4 for cancelled and no_show", () => {
    expect(mapAppointmentColor("cancelled", false)).toBe("chart4");
    expect(mapAppointmentColor("no_show", false)).toBe("chart4");
  });

  it("returns chart2 for in-progress", () => {
    expect(mapAppointmentColor("scheduled", true)).toBe("chart2");
  });

  it("returns chart3 for confirmed", () => {
    expect(mapAppointmentColor("confirmed", false)).toBe("chart3");
  });

  it("returns chart1 as default", () => {
    expect(mapAppointmentColor("scheduled", false)).toBe("chart1");
  });
});

describe("mapTaskColor", () => {
  it("returns neutral for completed tasks", () => {
    expect(mapTaskColor("completed", "high")).toBe("neutral");
  });

  it("returns chart4 for cancelled tasks", () => {
    expect(mapTaskColor("cancelled", "low")).toBe("chart4");
  });

  it("returns chart2 for high/urgent priority", () => {
    expect(mapTaskColor("pending", "high")).toBe("chart2");
    expect(mapTaskColor("pending", "urgent")).toBe("chart2");
  });

  it("returns chart3 for in_progress", () => {
    expect(mapTaskColor("in_progress", "medium")).toBe("chart3");
  });

  it("returns chart4 as default", () => {
    expect(mapTaskColor("pending", "low")).toBe("chart4");
  });
});

// ---------------------------------------------------------------------------
// isAppointmentInProgress
// ---------------------------------------------------------------------------

describe("isAppointmentInProgress", () => {
  it("returns false for completed status", () => {
    const start = new Date(Date.now() - 10 * 60_000);
    expect(isAppointmentInProgress(start, 30, "completed")).toBe(false);
  });

  it("returns false for cancelled status", () => {
    const start = new Date(Date.now() - 10 * 60_000);
    expect(isAppointmentInProgress(start, 30, "cancelled")).toBe(false);
  });

  it("returns true when current time is within appointment window", () => {
    const start = new Date(Date.now() - 10 * 60_000); // started 10 min ago
    expect(isAppointmentInProgress(start, 30, "scheduled")).toBe(true);
  });

  it("returns false when appointment has not started", () => {
    const start = new Date(Date.now() + 60 * 60_000); // starts in 1 hour
    expect(isAppointmentInProgress(start, 30, "scheduled")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// toScheduleEventFromAppointment
// ---------------------------------------------------------------------------

describe("toScheduleEventFromAppointment", () => {
  const baseRow: AppointmentRow = {
    id: "apt-1",
    patient_id: "p-1",
    provider_id: "prov-1",
    scheduled_at: "2026-03-24T10:00:00Z",
    duration_minutes: 30,
    status: "confirmed",
    reason: "Check-up",
    notes: null,
    patient: { first_name: "Alice", last_name: "Smith" },
  };

  it("returns null for invalid date", () => {
    expect(toScheduleEventFromAppointment({ ...baseRow, scheduled_at: "bad" })).toBeNull();
  });

  it("creates event with correct id prefix", () => {
    const event = toScheduleEventFromAppointment(baseRow)!;
    expect(event.id).toBe("appointment-apt-1");
    expect(event.sourceType).toBe("appointment");
  });

  it("clamps duration to 15-480 range", () => {
    const short = toScheduleEventFromAppointment({ ...baseRow, duration_minutes: 5 })!;
    expect(short.durationMinutes).toBe(15);

    const long = toScheduleEventFromAppointment({ ...baseRow, duration_minutes: 600 })!;
    expect(long.durationMinutes).toBe(480);
  });

  it("defaults duration to 30 when null", () => {
    const event = toScheduleEventFromAppointment({ ...baseRow, duration_minutes: null })!;
    expect(event.durationMinutes).toBe(30);
  });

  it("uses reason as title, fallback to 'Patient appointment'", () => {
    expect(toScheduleEventFromAppointment(baseRow)!.title).toBe("Check-up");
    expect(toScheduleEventFromAppointment({ ...baseRow, reason: null })!.title).toBe("Patient appointment");
  });

  it("includes patient name in location", () => {
    const event = toScheduleEventFromAppointment(baseRow)!;
    expect(event.location).toBe("Patient: Alice Smith");
  });

  it("detects joinable from virtual keywords", () => {
    const virtual = toScheduleEventFromAppointment({
      ...baseRow,
      reason: "Virtual consultation",
    })!;
    expect(virtual.joinable).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// toScheduleEventFromTask
// ---------------------------------------------------------------------------

describe("toScheduleEventFromTask", () => {
  const baseTask: TaskRow = {
    id: "t-1",
    assigned_to: "staff-1",
    title: "Review labs",
    description: "Check CBC results\nFollow up with patient",
    status: "in_progress",
    priority: "high",
    due_at: "2026-03-24T14:00:00Z",
    created_at: "2026-03-24T09:00:00Z",
  };

  it("returns null for invalid due_at", () => {
    expect(toScheduleEventFromTask({ ...baseTask, due_at: null })).toBeNull();
  });

  it("creates event with task- prefix", () => {
    const event = toScheduleEventFromTask(baseTask)!;
    expect(event.id).toBe("task-t-1");
    expect(event.sourceType).toBe("task");
    expect(event.editable).toBe(false);
  });

  it("uses first description line as location", () => {
    const event = toScheduleEventFromTask(baseTask)!;
    expect(event.location).toBe("Check CBC results");
  });

  it("includes priority in tags", () => {
    const event = toScheduleEventFromTask(baseTask)!;
    expect(event.tags).toEqual(["High"]);
  });

  it("shows status badge for in_progress and pending", () => {
    const ip = toScheduleEventFromTask(baseTask)!;
    expect(ip.badge).toBe("In Progress");

    const pending = toScheduleEventFromTask({ ...baseTask, status: "pending" })!;
    expect(pending.badge).toBe("Pending");
  });

  it("remaps followup to planning for task-only inference", () => {
    const event = toScheduleEventFromTask({
      ...baseTask,
      title: "Regular task",
      description: null,
    })!;
    expect(event.type).toBe("planning");
  });
});

// ---------------------------------------------------------------------------
// eventSortComparator
// ---------------------------------------------------------------------------

describe("eventSortComparator", () => {
  it("sorts by dayIndex first", () => {
    const a = { dayIndex: 1, startTime: "10:00" } as Parameters<typeof eventSortComparator>[0];
    const b = { dayIndex: 0, startTime: "08:00" } as Parameters<typeof eventSortComparator>[0];
    expect(eventSortComparator(a, b)).toBeGreaterThan(0);
  });

  it("sorts by startTime within same day", () => {
    const a = { dayIndex: 0, startTime: "08:00" } as Parameters<typeof eventSortComparator>[0];
    const b = { dayIndex: 0, startTime: "10:00" } as Parameters<typeof eventSortComparator>[0];
    expect(eventSortComparator(a, b)).toBeLessThan(0);
  });
});
