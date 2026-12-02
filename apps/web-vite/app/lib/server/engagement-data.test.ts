import { getRequestHeader } from "@tanstack/react-start/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import {
  createReminder,
  deleteReminder,
  fetchAllReminders,
  fetchHealthEducation,
  fetchHealthTimeline,
  updateReminder,
} from "./engagement-data";

vi.mock("@tanstack/react-start/server", () => ({
  getRequestHeader: vi.fn(),
}));

const PATIENT_ID = "550e8400-e29b-41d4-a716-446655440010";

function jsonResponse(body: unknown, status = 200) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("engagement-data", () => {
  const originalEnv = { ...process.env };
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    process.env = { ...originalEnv, ENCORE_API_BASE: "https://backend.internal" };
    vi.mocked(getRequestHeader).mockReturnValue("Bearer user-access-token");
    fetchMock = vi.fn().mockImplementation(async () => jsonResponse({ reminders: [] }));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function lastCall() {
    const [url, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
    return { url, init, headers: init.headers as Record<string, string> };
  }

  it("sends the caller's bearer token and no identity headers", async () => {
    await fetchAllReminders();

    const { url, init, headers } = lastCall();
    expect(url).toBe("https://backend.internal/engagement/reminders");
    expect(init.method).toBe("GET");
    expect(headers.Authorization).toBe("Bearer user-access-token");
    for (const name of Object.keys(headers)) {
      expect(name.toLowerCase()).not.toMatch(/^x-(tenant|user)/);
    }
  });

  it("uses backend paths without an /api prefix", async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ patient_id: PATIENT_ID, events: [] }));
    await fetchHealthTimeline(PATIENT_ID);
    expect(lastCall().url).toBe(`https://backend.internal/engagement/timeline/${PATIENT_ID}`);

    await fetchHealthEducation({ language: "en", category: "diabetes" });
    expect(lastCall().url).toBe(
      "https://backend.internal/engagement/education?language=en&category=diabetes",
    );
  });

  it("encodes path parameters", async () => {
    await deleteReminder("a/b?c");
    expect(lastCall().url).toBe("https://backend.internal/engagement/reminders/a%2Fb%3Fc");
  });

  it("posts and patches JSON bodies", async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ id: "r-1" }));
    await createReminder({
      patient_id: PATIENT_ID,
      type: "sms",
      scheduled_at: "2026-12-03T10:00:00Z",
    });
    expect(lastCall().init.method).toBe("POST");
    expect(JSON.parse(lastCall().init.body as string)).toMatchObject({ patient_id: PATIENT_ID });

    await updateReminder("r-1", { status: "cancelled" } as never);
    expect(lastCall().init.method).toBe("PATCH");
  });

  it("accepts an empty body for DELETE", async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 200 }));
    await expect(deleteReminder("r-1")).resolves.toBeUndefined();
  });

  it("returns only a safe message when the backend rejects the call", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ code: "unauthenticated", message: "invalid or expired token" }, 401),
    );
    await expect(fetchAllReminders()).rejects.toThrow(/^Engagement request failed$/);
  });

  it("does not invent credentials when the request has none", async () => {
    vi.mocked(getRequestHeader).mockReturnValue(undefined);
    await fetchAllReminders();
    expect(lastCall().headers.Authorization).toBeUndefined();
  });
});
