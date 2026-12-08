import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getRequestHeader } from "@tanstack/react-start/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { encoreFetch, getEncoreApiBaseUrl } from "./encore-fetch";

vi.mock("@tanstack/react-start/server", () => ({
  getRequestHeader: vi.fn(),
}));

const testDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(testDir, "../../../../..");

describe("getEncoreApiBaseUrl", () => {
  const originalEnv = { ...process.env };
  const originalViteBase = import.meta.env.VITE_ENCORE_API_BASE;
  const originalViteUrl = import.meta.env.VITE_ENCORE_API_URL;

  beforeEach(() => {
    process.env = { ...originalEnv };
    import.meta.env.VITE_ENCORE_API_BASE = "";
    import.meta.env.VITE_ENCORE_API_URL = "";
    vi.mocked(getRequestHeader).mockReturnValue(undefined);
  });

  afterEach(() => {
    process.env = originalEnv;
    import.meta.env.VITE_ENCORE_API_BASE = originalViteBase;
    import.meta.env.VITE_ENCORE_API_URL = originalViteUrl;
    vi.unstubAllGlobals();
  });

  it("uses one official local Encore API fallback", () => {
    expect(getEncoreApiBaseUrl()).toBe("http://localhost:4000");
  });

  it("prefers explicit server process env over Vite env", () => {
    process.env.ENCORE_API_BASE = "https://backend.internal";
    import.meta.env.VITE_ENCORE_API_BASE = "https://vite-backend.example";

    expect(getEncoreApiBaseUrl()).toBe("https://backend.internal");
  });

  it("forwards the server-function Authorization header with explicit tenant headers", async () => {
    vi.mocked(getRequestHeader).mockReturnValue("Bearer local-user-token");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      encoreFetch<{ ok: boolean }>("/fulfillment-queue", {
        headers: {
          "X-Tenant-ID": "tenant-1",
        },
      }),
    ).resolves.toEqual({ ok: true });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:4000/fulfillment-queue",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer local-user-token",
          "Content-Type": "application/json",
          "X-Tenant-ID": "tenant-1",
        }),
      }),
    );
  });

  it("returns undefined for an empty success body", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    await expect(encoreFetch("/engagement/reminders/r-1", { method: "DELETE" })).resolves.toBe(
      undefined,
    );
  });

  it("throws on non-2xx responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("{}", { status: 401, statusText: "Unauthorized" })),
    );
    await expect(encoreFetch("/engagement/reminders")).rejects.toThrow("401");
  });

  it("keeps feature files from hardcoding localhost Encore API bases", () => {
    const sourceRoots = [
      resolve(repoRoot, "apps/web-vite/app/lib/server-fns"),
      resolve(repoRoot, "apps/web-vite/app/lib/server"),
    ];
    const offenders: string[] = [];

    for (const root of sourceRoots) {
      for (const file of listSourceFiles(root)) {
        if (file.endsWith("encore-fetch.ts") || file.endsWith("encore-fetch.test.ts")) continue;
        const source = readFileSync(file, "utf8");
        if (source.includes("localhost:4000") || source.includes("localhost:9400")) {
          offenders.push(file.replace(`${repoRoot}/`, ""));
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});

function listSourceFiles(root: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(root)) {
    const path = resolve(root, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      files.push(...listSourceFiles(path));
    } else if (/\.(ts|tsx)$/.test(path)) {
      files.push(path);
    }
  }
  return files;
}
