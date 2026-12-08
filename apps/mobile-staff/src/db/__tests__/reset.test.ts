import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const database = vi.hoisted(() => ({
  current: null as null | {
    write: ReturnType<typeof vi.fn>;
    unsafeResetDatabase: ReturnType<typeof vi.fn>;
  },
}));

vi.mock("../database", () => ({
  getStaffDatabase: () => database.current,
}));

function createFakeDatabase() {
  const fake = {
    unsafeResetDatabase: vi.fn().mockResolvedValue(undefined),
    write: vi.fn(async (fn: () => Promise<unknown>) => fn()),
  };
  return fake;
}

async function load() {
  const reset = await import("../reset");
  const utils = await import("../repositories/utils");
  return {
    wipeStaffLocalData: reset.wipeStaffLocalData,
    registerRepositoryCache: utils.registerRepositoryCache,
  };
}

describe("wipeStaffLocalData", () => {
  beforeEach(() => {
    vi.resetModules();
    database.current = createFakeDatabase();
  });

  it("resets WatermelonDB inside a writer and clears every registered repository cache", async () => {
    const { wipeStaffLocalData, registerRepositoryCache } = await load();
    const resetVitals = vi.fn();
    const resetQueue = vi.fn();
    registerRepositoryCache(resetVitals);
    registerRepositoryCache(resetQueue);

    await wipeStaffLocalData();

    expect(database.current!.write).toHaveBeenCalledTimes(1);
    expect(database.current!.unsafeResetDatabase).toHaveBeenCalledTimes(1);
    expect(resetVitals).toHaveBeenCalledTimes(1);
    expect(resetQueue).toHaveBeenCalledTimes(1);
  });

  it("clears in-memory caches and rethrows when the database reset fails", async () => {
    const { wipeStaffLocalData, registerRepositoryCache } = await load();
    const resetCache = vi.fn();
    registerRepositoryCache(resetCache);
    database.current!.unsafeResetDatabase.mockRejectedValue(new Error("disk I/O error"));

    await expect(wipeStaffLocalData()).rejects.toThrow("disk I/O error");
    expect(resetCache).toHaveBeenCalledTimes(1);
  });

  it("still clears caches when no database is available (memory-only mode)", async () => {
    database.current = null;
    const { wipeStaffLocalData, registerRepositoryCache } = await load();
    const resetCache = vi.fn();
    registerRepositoryCache(resetCache);

    await expect(wipeStaffLocalData()).resolves.toBeUndefined();
    expect(resetCache).toHaveBeenCalledTimes(1);
  });
});

describe("repository caches", () => {
  it("every staff repository with an in-memory cache registers it for End Shift", () => {
    const repositoriesDir = join(__dirname, "..", "repositories");
    const repositoryFiles = readdirSync(repositoriesDir).filter((file) =>
      file.endsWith("Repository.ts"),
    );

    expect(repositoryFiles.length).toBeGreaterThanOrEqual(9);
    for (const file of repositoryFiles) {
      const source = readFileSync(join(repositoriesDir, file), "utf8");
      if (/new Map</.test(source)) {
        expect(source, `${file} must call registerRepositoryCache`).toMatch(
          /registerRepositoryCache\(/,
        );
      }
    }
  });
});
