import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const appDir = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(readFileSync(resolve(appDir, "../package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (/\.tsx?$/.test(entry.name)) yield full;
  }
}

describe("icons (coss ui convention: lucide-react only)", () => {
  it("no app file imports Hugeicons or the old icon wrapper", () => {
    const offenders = [...sourceFiles(appDir)].filter((file) => {
      const text = readFileSync(file, "utf8");
      return /from ["']@hugeicons\//.test(text) || /["'][^"']*\bicons\/hugeicons["']/.test(text);
    });

    expect(offenders.map((file) => relative(appDir, file))).toEqual([]);
  });

  it("the web app pins the same lucide-react as @khanect/ui and has no hugeicons", () => {
    const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
    const uiPackageJson = JSON.parse(
      readFileSync(resolve(appDir, "../../../packages/ui/package.json"), "utf8"),
    ) as { dependencies?: Record<string, string>; peerDependencies?: Record<string, string> };
    const uiLucide = uiPackageJson.dependencies?.["lucide-react"] ?? uiPackageJson.peerDependencies?.["lucide-react"];

    // Exact pin (no range) so icon names cannot drift between installs, and one version across web + ui.
    expect(deps["lucide-react"]).toMatch(/^\d+\.\d+\.\d+$/);
    expect(deps["lucide-react"]).toBe(uiLucide);
    expect(Object.keys(deps).filter((name) => name.startsWith("@hugeicons/"))).toEqual([]);
  });
});
