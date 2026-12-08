import { describe, expect, it } from "vite-plus/test";
import { staffDbMigrations } from "../migrations";
import { staffDbSchema } from "../schema";

type MigrationStep = {
  type: string;
  table?: string;
  columns?: Array<{ name: string; type: string; isOptional?: boolean; isIndexed?: boolean }>;
};
type Migration = { toVersion: number; steps: MigrationStep[] };

const migrations = staffDbMigrations as unknown as {
  minVersion: number;
  maxVersion: number;
  sortedMigrations: Migration[];
};

describe("staff WatermelonDB schema migrations", () => {
  it("has a migration up to the current schema version (no destructive reset on upgrade)", () => {
    expect(staffDbSchema.version).toBe(5);
    expect(migrations.maxVersion).toBe(staffDbSchema.version);
  });

  it("migrates v4 databases (the last version shipped without migrations)", () => {
    expect(migrations.minVersion).toBeLessThanOrEqual(4);
  });

  it("v5 adds optional, indexed staff_id and tenant_id columns to sync_queue", () => {
    const v5 = migrations.sortedMigrations.find((migration) => migration.toVersion === 5);
    expect(v5).toBeDefined();
    const addColumns = v5!.steps.find(
      (step) => step.type === "add_columns" && step.table === "sync_queue",
    );
    expect(addColumns?.columns).toEqual([
      { name: "staff_id", type: "string", isOptional: true, isIndexed: true },
      { name: "tenant_id", type: "string", isOptional: true, isIndexed: true },
    ]);
  });

  it("migrated columns match the schema definition exactly", () => {
    const syncQueue = staffDbSchema.tables.sync_queue;
    for (const column of ["staff_id", "tenant_id"]) {
      expect(syncQueue.columns[column]).toEqual({
        name: column,
        type: "string",
        isOptional: true,
        isIndexed: true,
      });
    }
  });
});
