import { describe, it, expect, beforeEach, vi } from "vite-plus/test";
import {
  queueOfflineError,
  getQueuedErrors,
  flushQueuedErrors,
  clearErrorQueue,
} from "../offline-queue";

const store: Record<string, string> = {};

vi.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: vi.fn((key: string) => Promise.resolve(store[key] ?? null)),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
      return Promise.resolve();
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
      return Promise.resolve();
    }),
  },
}));

describe("offline-queue", () => {
  beforeEach(async () => {
    Object.keys(store).forEach((k) => delete store[k]);
    await clearErrorQueue();
  });

  it("queues an error", async () => {
    await queueOfflineError({ type: "api", message: "timeout", endpoint: "/test" });
    const errors = await getQueuedErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].type).toBe("api");
    expect(errors[0].message).toBe("timeout");
  });

  it("limits queue to 50 entries", async () => {
    for (let i = 0; i < 55; i++) {
      await queueOfflineError({ type: "api", message: `err${i}` });
    }
    const errors = await getQueuedErrors();
    expect(errors).toHaveLength(50);
  });

  it("flushes and clears queue", async () => {
    await queueOfflineError({ type: "sync", message: "fail" });
    const flushed = await flushQueuedErrors();
    expect(flushed).toHaveLength(1);
    const remaining = await getQueuedErrors();
    expect(remaining).toHaveLength(0);
  });

  it("survives storage round-trip", async () => {
    await queueOfflineError({ type: "unknown", message: "panic" });
    const first = await getQueuedErrors();
    const second = await getQueuedErrors();
    expect(second).toEqual(first);
  });
});
