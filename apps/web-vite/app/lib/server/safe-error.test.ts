import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("../supabase/server", () => ({
  createSupabaseServiceClient: vi.fn(),
}));
vi.mock("./session.server", () => ({
  getTenantSession: vi.fn(),
}));
vi.mock("./encore-fetch", () => ({
  getEncoreApiBaseUrl: () => "http://encore.test",
}));

import { createSupabaseServiceClient } from "../supabase/server";
import { getTenantSession } from "./session.server";
import { safeServerError } from "./safe-error";
import { fetchTenantPatients } from "./patients-data";
import { fetchTenantDocuments } from "./documents-data";
import { getNetworkOccupancy } from "./network-data";

const TENANT_ID = "00000000-0000-4000-8000-000000000001";

/** What PostgREST puts in an error: never allowed to reach the browser. */
const RAW_DB_ERROR = {
  code: "42501",
  message: 'permission denied for table patients (row: "neha@example.test")',
  details: "Failing row contains (secret)",
  hint: null,
};

function failingQuery(error: unknown) {
  const result = { data: null, error };
  const chain = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    order: vi.fn(() => chain),
    limit: vi.fn(() => chain),
    // eslint-disable-next-line unicorn/no-thenable -- PostgREST query builders are awaitable chains.
    then(resolve: (value: typeof result) => unknown) {
      return Promise.resolve(resolve(result));
    },
  };
  return { from: vi.fn(() => chain) };
}

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.clearAllMocks();
  consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
  vi.unstubAllGlobals();
});

describe("safeServerError", () => {
  it("returns an Error carrying only the fixed message", () => {
    const error = safeServerError("Failed to load hospitals", RAW_DB_ERROR);

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("Failed to load hospitals");
    expect(error.message).not.toContain("permission denied");
  });

  it("logs the raw error server-side so it can still be diagnosed", () => {
    safeServerError("Failed to load hospitals", RAW_DB_ERROR);

    expect(consoleError).toHaveBeenCalledWith("[server] Failed to load hospitals:", RAW_DB_ERROR);
  });

  it("accepts a missing cause (e.g. no error but no data either)", () => {
    expect(safeServerError("Failed to generate signed URL", null).message).toBe(
      "Failed to generate signed URL",
    );
  });
});

describe("call sites throw the fixed message, never the database text", () => {
  it("fetchTenantPatients", async () => {
    vi.mocked(createSupabaseServiceClient).mockReturnValue(failingQuery(RAW_DB_ERROR) as never);

    const promise = fetchTenantPatients({ tenantId: TENANT_ID });

    await expect(promise).rejects.toThrow(/^Failed to fetch patients$/);
    expect(consoleError).toHaveBeenCalledWith("[server] Failed to fetch patients:", RAW_DB_ERROR);
  });

  it("fetchTenantDocuments", async () => {
    vi.mocked(createSupabaseServiceClient).mockReturnValue(failingQuery(RAW_DB_ERROR) as never);

    await expect(fetchTenantDocuments({ tenantId: TENANT_ID })).rejects.toThrow(
      /^Failed to fetch documents$/,
    );
  });

  it("network analytics hides the backend response body", async () => {
    vi.mocked(getTenantSession).mockResolvedValue(null);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response('pq: relation "network_occupancy" does not exist', {
          status: 500,
          statusText: "Internal Server Error",
        }),
      ),
    );

    const error = await getNetworkOccupancy().catch((e: unknown) => e as Error);

    expect(error.message).toBe("Network analytics request failed");
    expect(consoleError).toHaveBeenCalledWith("[server] Network analytics request failed:", {
      url: "/reports/network/occupancy",
      status: 500,
      body: 'pq: relation "network_occupancy" does not exist',
    });
  });
});

describe("SafeMessage regression gate (server code)", () => {
  const libDir = resolve(import.meta.dirname, "..");
  const SERVER_DIRS = ["server", "server-fns"].map((dir) => join(libDir, dir));

  function* serverFiles(dir: string): Generator<string> {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "__tests__") yield* serverFiles(full);
      } else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts")) {
        yield full;
      }
    }
  }

  /** `throw new Error(` whose text interpolates an error's (or response's) own text. */
  const RAW_THROW = /throw new Error\(`[^`]*\$\{[^}]*(\.message|statusText|text\b)[^}]*\}/;

  it("no server data layer or server function throws an error's raw text", () => {
    const files = SERVER_DIRS.flatMap((dir) => [...serverFiles(dir)]);
    const offenders = files.flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) =>
          RAW_THROW.test(line) && !line.includes("res.status} ${res.statusText}")
            ? [`${relative(libDir, file).replaceAll("\\", "/")}:${i + 1}`]
            : [],
        ),
    );

    expect(offenders).toEqual([]);
  });
});
