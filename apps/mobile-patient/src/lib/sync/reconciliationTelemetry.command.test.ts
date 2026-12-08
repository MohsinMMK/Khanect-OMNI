import { describe, expect, it } from "vite-plus/test";
import {
  clearPatientReconciliationTelemetryEvents,
  recordPatientReconciliationTelemetryEvent,
  runPatientReconciliationTelemetryCommand,
} from "./reconciliationTelemetry";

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

describe("runPatientReconciliationTelemetryCommand", () => {
  it("inspects persisted telemetry events in newest-first order", async () => {
    const storage = createMemoryStorage();
    await clearPatientReconciliationTelemetryEvents({ storage });

    await recordPatientReconciliationTelemetryEvent(
      {
        itemId: "item-1",
        entityType: "appointment",
        operation: "create",
        attempt: 1,
        outcome: "completed",
      },
      { storage },
    );

    await recordPatientReconciliationTelemetryEvent(
      {
        itemId: "item-2",
        entityType: "appointment",
        operation: "create",
        attempt: 2,
        outcome: "retry_scheduled",
      },
      { storage },
    );

    const events = await runPatientReconciliationTelemetryCommand("inspect", {
      storage,
      limit: 10,
    });
    expect(events).toHaveLength(2);
    expect(events.map((event) => event.itemId)).toEqual(["item-2", "item-1"]);
  });

  it("clears telemetry and returns clear summary", async () => {
    const storage = createMemoryStorage();
    await clearPatientReconciliationTelemetryEvents({ storage });

    await recordPatientReconciliationTelemetryEvent(
      {
        itemId: "item-1",
        entityType: "appointment",
        operation: "create",
        attempt: 1,
        outcome: "completed",
      },
      { storage },
    );

    const summary = await runPatientReconciliationTelemetryCommand("clear", { storage });
    expect(summary).toEqual({ cleared: true, removedEvents: 1 });
    await expect(runPatientReconciliationTelemetryCommand("inspect", { storage })).resolves.toEqual(
      [],
    );
  });

  it("is dev-safe when storage is unavailable", async () => {
    await expect(
      runPatientReconciliationTelemetryCommand("inspect", { storage: null }),
    ).resolves.toEqual([]);
    await expect(
      runPatientReconciliationTelemetryCommand("clear", { storage: null }),
    ).resolves.toEqual({
      cleared: false,
      removedEvents: 0,
    });
  });
});
