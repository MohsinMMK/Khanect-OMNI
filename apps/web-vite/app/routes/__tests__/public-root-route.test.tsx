import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("public root route", () => {
  it("renders a public landing page instead of redirecting away", () => {
    const source = readRouteSource("index.tsx");

    expect(source).toContain('createFileRoute("/")');
    expect(source).not.toContain("beforeLoad:");
    expect(source).toContain('to={"/login" as any}');
    expect(source).toContain("Sign In");
    expect(source).toContain("Khanect OMNI Health");
  });
});
