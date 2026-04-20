import { describe, it, expect } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("public root route", () => {
  it("renders a public landing page instead of redirecting away", () => {
    const routeSource = readRouteSource("index.tsx");
    const lazySource = readRouteSource("index.lazy.tsx");

    expect(routeSource).toContain('createFileRoute("/")');
    expect(routeSource).not.toContain("beforeLoad:");
    expect(lazySource).toContain('createLazyFileRoute("/")');
    expect(lazySource).toContain('to="/login"');
    expect(lazySource).toContain("Sign in");
    expect(lazySource).toContain("Khanect");
  });
});
