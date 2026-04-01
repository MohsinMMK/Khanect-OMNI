import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("provider route source contracts", () => {
  it("provider dashboard uses shared schedule contract fields", () => {
    const source = readRouteSource("_authenticated._provider.provider.lazy.tsx");

    expect(source).toContain("scheduleWindowQueryOptions");
    expect(source).toContain("scheduledAt");
    expect(source).not.toContain("patient_name");
    expect(source).not.toContain("start_time");
  });

  it("provider patient detail route validates params with Valibot UUID parsing", () => {
    const source = readRouteSource("_authenticated._provider.provider.patients.$id.tsx");

    expect(source).toContain("v.uuid()");
    expect(source).toContain("safeParse");
    expect(source).toContain("ensureQueryData");
  });
});
