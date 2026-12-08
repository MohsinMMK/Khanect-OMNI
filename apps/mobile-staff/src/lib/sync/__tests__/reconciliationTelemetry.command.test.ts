import { describe, expect, it } from "vite-plus/test";
import {
  clearStaffReconciliationTelemetryEvents,
  recordStaffReconciliationTelemetryEvent,
  runStaffReconciliationTelemetryCommand,
} from "../reconciliationTelemetry";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: async (key: string) => store.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: async (key: string) => {
      store.delete(key);
    },
  };
}

describe("runStaffReconciliationTelemetryCommand", () => {
  it("inspects persisted telemetry events in newest-first order", async () => {
    const storage = createMemoryStorage();
    await clearStaffReconciliationTelemetryEvents({ storage });

    await recordStaffReconciliationTelemetryEvent(
      {
        itemId: "item-1",
        entityType: "task",
        operation: "update_status",
        attempt: 1,
        outcome: "completed",
      },
      { storage },
    );

    await recordStaffReconciliationTelemetryEvent(
      {
        itemId: "item-2",
        entityType: "task",
        operation: "update_status",
        attempt: 2,
        outcome: "retry_scheduled",
      },
      { storage },
    );

    const events = await runStaffReconciliationTelemetryCommand("inspect", { storage, limit: 10 });
    expect(events).toHaveLength(2);
    expect(events.map((event) => event.itemId)).toEqual(["item-2", "item-1"]);
  });

  it("clears telemetry and returns clear summary", async () => {
    const storage = createMemoryStorage();
    await clearStaffReconciliationTelemetryEvents({ storage });

    await recordStaffReconciliationTelemetryEvent(
      {
        itemId: "item-1",
        entityType: "task",
        operation: "update_status",
        attempt: 1,
        outcome: "completed",
      },
      { storage },
    );

    const summary = await runStaffReconciliationTelemetryCommand("clear", { storage });
    expect(summary).toEqual({ cleared: true, removedEvents: 1 });
    await expect(runStaffReconciliationTelemetryCommand("inspect", { storage })).resolves.toEqual(
      [],
    );
  });

  it("is dev-safe when storage is unavailable", async () => {
    await expect(
      runStaffReconciliationTelemetryCommand("inspect", { storage: null }),
    ).resolves.toEqual([]);
    await expect(
      runStaffReconciliationTelemetryCommand("clear", { storage: null }),
    ).resolves.toEqual({
      cleared: false,
      removedEvents: 0,
    });
  });
});
