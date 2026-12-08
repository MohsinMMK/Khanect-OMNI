/**
 * Sync worker authorship + robustness:
 * - only items queued by the signed-in user are sent (shift-change safety);
 * - bookkeeping failures never surface as unhandled rejections;
 * - End Shift can wait for an in-flight drain.
 */
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("../reconciliationTelemetry", () => ({
  recordStaffReconciliationTelemetryEvent: vi.fn().mockResolvedValue(true),
}));

import {
  drainStaffSyncQueue,
  startStaffSyncWorker,
  stopStaffSyncWorker,
  waitForStaffSyncIdle,
  type SyncQueueItem,
} from "../worker";
import { isQueuedBy, syncAuthorFromTokens } from "../author";

const NURSE_A = { staffId: "staff-a", tenantId: "tenant-1" };
const NURSE_B = { staffId: "staff-b", tenantId: "tenant-1" };

function vitalItem(
  id: string,
  author: { staffId?: string; tenantId?: string } | null,
): SyncQueueItem {
  return {
    id,
    entityType: "vital",
    entityId: `vital-${id}`,
    operation: "create",
    payload: { patient_id: "patient-1", temperatureC: 37 },
    status: "pending",
    attempts: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    staffId: author?.staffId,
    tenantId: author?.tenantId,
  };
}

function makeDeps(items: SyncQueueItem[], currentAuthor: typeof NURSE_A | null) {
  const recordVital = vi.fn().mockResolvedValue({ data: undefined });
  return {
    getCurrentAuthor: vi.fn().mockResolvedValue(currentAuthor),
    listPendingSyncItems: vi.fn().mockResolvedValue(items),
    markSyncItemProcessing: vi.fn().mockResolvedValue(undefined),
    markSyncItemCompleted: vi.fn().mockResolvedValue(undefined),
    markSyncItemFailed: vi.fn().mockResolvedValue(undefined),
    upsertTask: vi.fn().mockResolvedValue(undefined),
    trpcClient: {
      mobile: {
        tasks: { update: { mutate: vi.fn() } },
        shifts: {},
        patients: { recordVital: { mutate: recordVital } },
      },
    },
    logger: { info: vi.fn(), warn: vi.fn() },
    recordVital,
  };
}

afterEach(() => {
  stopStaffSyncWorker();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("isQueuedBy", () => {
  it("matches only the same staff member in the same tenant", () => {
    expect(isQueuedBy({ staffId: "staff-a", tenantId: "tenant-1" }, NURSE_A)).toBe(true);
    expect(isQueuedBy({ staffId: "staff-a", tenantId: "tenant-2" }, NURSE_A)).toBe(false);
    expect(isQueuedBy({ staffId: "staff-b", tenantId: "tenant-1" }, NURSE_A)).toBe(false);
  });

  it("never matches items without a recorded author (queued before schema v5)", () => {
    expect(isQueuedBy({}, NURSE_A)).toBe(false);
    expect(isQueuedBy({ staffId: null, tenantId: "tenant-1" }, NURSE_A)).toBe(false);
  });

  it("treats a missing tenant as its own value", () => {
    expect(isQueuedBy({ staffId: "staff-a" }, { staffId: "staff-a", tenantId: null })).toBe(true);
    expect(isQueuedBy({ staffId: "staff-a" }, NURSE_A)).toBe(false);
  });
});

describe("syncAuthorFromTokens", () => {
  const base = { accessToken: "", refreshToken: "r", expiresAt: 0, issuedAt: 0 };

  it("uses the staff_id claim when present", () => {
    expect(
      syncAuthorFromTokens({
        ...base,
        accessToken: "x.y.z",
        staffId: "staff-a",
        tenantId: "tenant-1",
      }),
    ).toEqual(NURSE_A);
  });

  it("falls back to the auth user id (sub)", () => {
    const sub = Buffer.from(JSON.stringify({ sub: "user-9" })).toString("base64url");
    expect(syncAuthorFromTokens({ ...base, accessToken: `h.${sub}.s` })).toEqual({
      staffId: "user-9",
      tenantId: null,
    });
  });

  it("returns null when signed out", () => {
    expect(syncAuthorFromTokens(null)).toBeNull();
    expect(syncAuthorFromTokens({ ...base, accessToken: "" })).toBeNull();
  });
});

describe("drainStaffSyncQueue authorship", () => {
  it("never sends another user's queued items after a shift change", async () => {
    const deps = makeDeps(
      [vitalItem("a1", NURSE_A), vitalItem("b1", NURSE_B), vitalItem("legacy", null)],
      NURSE_B,
    );

    await drainStaffSyncQueue(deps as any);

    expect(deps.listPendingSyncItems).toHaveBeenCalledWith(25, NURSE_B);
    expect(deps.recordVital).toHaveBeenCalledTimes(1);
    expect(deps.markSyncItemProcessing).toHaveBeenCalledTimes(1);
    expect(deps.markSyncItemProcessing).toHaveBeenCalledWith("b1");
    expect(deps.markSyncItemCompleted).toHaveBeenCalledWith("b1");
    expect(deps.markSyncItemProcessing).not.toHaveBeenCalledWith("a1");
    expect(deps.markSyncItemProcessing).not.toHaveBeenCalledWith("legacy");
    // Skipped items are left untouched (not failed) so their author can still sync them later.
    expect(deps.markSyncItemFailed).not.toHaveBeenCalled();
    expect(deps.logger.warn).toHaveBeenCalledWith(expect.stringContaining("another user"), "a1");
  });

  it("sends nothing while signed out", async () => {
    const deps = makeDeps([vitalItem("a1", NURSE_A)], null);

    await drainStaffSyncQueue(deps as any);

    expect(deps.listPendingSyncItems).not.toHaveBeenCalled();
    expect(deps.recordVital).not.toHaveBeenCalled();
  });

  it("records a failure (instead of rejecting) when markSyncItemProcessing throws", async () => {
    const deps = makeDeps([vitalItem("a1", NURSE_A)], NURSE_A);
    deps.markSyncItemProcessing.mockRejectedValue(new Error("db locked"));

    await expect(drainStaffSyncQueue(deps as any)).resolves.toBeUndefined();

    expect(deps.recordVital).not.toHaveBeenCalled();
    expect(deps.markSyncItemFailed).toHaveBeenCalledWith(
      "a1",
      "db locked",
      expect.objectContaining({ attempts: 1 }),
    );
  });

  it("does not reject when failure bookkeeping itself fails", async () => {
    const deps = makeDeps([vitalItem("a1", NURSE_A)], NURSE_A);
    deps.recordVital.mockRejectedValue(new Error("offline"));
    deps.markSyncItemFailed.mockRejectedValue(new Error("db locked"));

    await expect(drainStaffSyncQueue(deps as any)).resolves.toBeUndefined();
    expect(deps.logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("failed to record queue item failure"),
      "a1",
      expect.any(Error),
    );
  });
});

describe("worker lifecycle", () => {
  it("resolves immediately when no drain is running", async () => {
    await expect(waitForStaffSyncIdle()).resolves.toBeUndefined();
  });

  it("swallows drain failures started by the interval (no unhandled rejection)", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const deps = makeDeps([], NURSE_A);
    deps.getCurrentAuthor.mockRejectedValue(new Error("storage unavailable"));

    startStaffSyncWorker({ deps: deps as any, intervalMs: 60_000 });
    await waitForStaffSyncIdle();

    expect(warn).toHaveBeenCalledWith("[mobile-staff-sync] drain failed", expect.any(Error));
  });

  it("waitForStaffSyncIdle waits for the in-flight drain", async () => {
    let release!: () => void;
    const deps = makeDeps([], NURSE_A);
    deps.getCurrentAuthor.mockReturnValue(
      new Promise((resolve) => {
        release = () => resolve(NURSE_A);
      }),
    );

    startStaffSyncWorker({ deps: deps as any, intervalMs: 60_000 });
    stopStaffSyncWorker();

    let idle = false;
    const waiting = waitForStaffSyncIdle(10_000).then(() => {
      idle = true;
    });
    await Promise.resolve();
    expect(idle).toBe(false);

    release();
    await waiting;
    expect(idle).toBe(true);
    expect(deps.listPendingSyncItems).toHaveBeenCalledTimes(1);
  });

  // Keep last: leaves a never-settling drain behind in module state.
  it("waitForStaffSyncIdle gives up after the timeout", async () => {
    vi.useFakeTimers();
    const deps = makeDeps([], NURSE_A);
    deps.getCurrentAuthor.mockReturnValue(new Promise(() => undefined));

    startStaffSyncWorker({ deps: deps as any, intervalMs: 60_000 });
    stopStaffSyncWorker();

    const waiting = waitForStaffSyncIdle(1_000);
    await vi.advanceTimersByTimeAsync(1_000);
    await expect(waiting).resolves.toBeUndefined();
  });
});
