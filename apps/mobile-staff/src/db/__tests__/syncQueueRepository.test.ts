import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

type Raw = Record<string, unknown>;

const rows = vi.hoisted(() => new Map<string, Record<string, unknown>>());
const currentAuthor = vi.hoisted(() => ({
  value: { staffId: "staff-a", tenantId: "tenant-1" } as {
    staffId: string;
    tenantId: string | null;
  } | null,
}));

function createFakeDatabase() {
  const collection = {
    query: () => ({
      fetch: async () => Array.from(rows.values()).map((raw) => ({ _raw: raw })),
    }),
    find: async (id: string) => {
      const raw = rows.get(id);
      if (!raw) throw new Error(`Record ${id} not found`);
      return {
        _raw: raw,
        update: async (fn: (record: { _raw: Raw }) => void) => fn({ _raw: raw }),
      };
    },
    create: async (fn: (record: { _raw: Raw }) => void) => {
      const raw: Raw = {};
      fn({ _raw: raw });
      rows.set(String(raw.id), raw);
    },
  };
  return {
    get: () => collection,
    write: async <T>(fn: () => Promise<T>) => fn(),
  };
}

vi.mock("../database", () => ({
  getStaffDatabase: () => createFakeDatabase(),
}));

vi.mock("../models", () => ({ SyncQueueModel: class {} }));

vi.mock("../../lib/sync/author", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/sync/author")>()),
  getCurrentSyncAuthor: vi.fn(async () => currentAuthor.value),
}));

function storedRow(overrides: Raw): Raw {
  const now = new Date().toISOString();
  return {
    id: "sync_1",
    entity_type: "vital",
    entity_id: "vital-1",
    operation: "create",
    payload: JSON.stringify({ patient_id: "p1" }),
    status: "pending",
    attempts: 0,
    last_error: null,
    next_attempt_at: null,
    created_at_iso: now,
    updated_at_iso: now,
    staff_id: "staff-a",
    tenant_id: "tenant-1",
    ...overrides,
  };
}

async function loadRepository() {
  return import("../repositories/syncQueueRepository");
}

describe("syncQueueRepository", () => {
  beforeEach(() => {
    vi.resetModules();
    rows.clear();
    currentAuthor.value = { staffId: "staff-a", tenantId: "tenant-1" };
  });

  describe("authorship (schema v5)", () => {
    it("records the signed-in staff member and tenant on every queued item", async () => {
      const repo = await loadRepository();

      const item = await repo.enqueueSyncItem({
        entityType: "vital",
        entityId: "vital-1",
        operation: "create",
        payload: { patient_id: "p1" },
      });

      expect(item).toMatchObject({ staffId: "staff-a", tenantId: "tenant-1", status: "pending" });
      expect(rows.get(item.id)).toMatchObject({ staff_id: "staff-a", tenant_id: "tenant-1" });
    });

    it("accepts an explicit author", async () => {
      const repo = await loadRepository();

      const item = await repo.enqueueSyncItem({
        entityType: "note",
        entityId: "note-1",
        operation: "create",
        payload: {},
        author: { staffId: "staff-z", tenantId: null },
      });

      expect(item.staffId).toBe("staff-z");
      expect(item.tenantId).toBeUndefined();
      expect(rows.get(item.id)).toMatchObject({ staff_id: "staff-z", tenant_id: null });
    });

    it("reads authors back from the database", async () => {
      rows.set("sync_1", storedRow({}));
      const repo = await loadRepository();

      const [item] = await repo.listPendingSyncItems();
      expect(item).toMatchObject({ id: "sync_1", staffId: "staff-a", tenantId: "tenant-1" });
    });

    it("lists only the given author's items so another user's leftovers cannot be sent or starve the queue", async () => {
      const t = (offset: number) => new Date(Date.now() - offset).toISOString();
      rows.set("a1", storedRow({ id: "a1", created_at_iso: t(3000) }));
      rows.set("b1", storedRow({ id: "b1", staff_id: "staff-b", created_at_iso: t(2000) }));
      rows.set(
        "legacy",
        storedRow({ id: "legacy", staff_id: null, tenant_id: null, created_at_iso: t(1000) }),
      );
      rows.set("a-other-tenant", storedRow({ id: "a-other-tenant", tenant_id: "tenant-2" }));
      const repo = await loadRepository();

      const forB = await repo.listPendingSyncItems(1, { staffId: "staff-b", tenantId: "tenant-1" });
      expect(forB.map((item) => item.id)).toEqual(["b1"]);

      const forA = await repo.listPendingSyncItems(50, {
        staffId: "staff-a",
        tenantId: "tenant-1",
      });
      expect(forA.map((item) => item.id)).toEqual(["a1"]);

      const all = await repo.listPendingSyncItems(50);
      expect(all).toHaveLength(4);
    });
  });

  describe("stale processing recovery", () => {
    it("returns items left in `processing` by a crashed process to `pending` on startup", async () => {
      rows.set("stuck", storedRow({ id: "stuck", status: "processing" }));
      rows.set("done", storedRow({ id: "done", status: "completed" }));
      const repo = await loadRepository();

      const pending = await repo.listPendingSyncItems();

      expect(pending.map((item) => item.id)).toEqual(["stuck"]);
      expect(pending[0]!.status).toBe("pending");
      expect(rows.get("stuck")!.status).toBe("pending");
      expect(rows.get("done")!.status).toBe("completed");
    });

    it("does not reset items that become `processing` during this process", async () => {
      rows.set("a1", storedRow({ id: "a1" }));
      const repo = await loadRepository();

      await repo.markSyncItemProcessing("a1");
      expect(await repo.listPendingSyncItems()).toEqual([]);
      expect(rows.get("a1")!.status).toBe("processing");
    });
  });
});
