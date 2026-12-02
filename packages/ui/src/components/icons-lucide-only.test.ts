import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(readFileSync(resolve(srcDir, "../package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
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
  it("no ui source file imports Hugeicons", () => {
    const offenders = [...sourceFiles(srcDir)].filter((file) =>
      /from ["']@hugeicons\//.test(readFileSync(file, "utf8")),
    );

    expect(offenders.map((file) => relative(srcDir, file))).toEqual([]);
  });

  it("no ui component passes the Hugeicons-only weight prop to an icon", () => {
    // lucide has no `weight`; it would be forwarded to the <svg> as an unknown attribute.
    const offenders = [...sourceFiles(srcDir)]
      .filter((file) => !file.endsWith(".test.ts") && !file.endsWith(".test.tsx"))
      .filter((file) => /<[A-Z][\w.]*\b[^>]*\sweight=/.test(readFileSync(file, "utf8")));

    expect(offenders.map((file) => relative(srcDir, file))).toEqual([]);
  });

  it("@khanect/ui pins an exact lucide-react version and has no hugeicons", () => {
    const deps = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
      ...packageJson.peerDependencies,
    };

    expect(deps["lucide-react"]).toMatch(/^\d+\.\d+\.\d+$/);
    expect(Object.keys(deps).filter((name) => name.startsWith("@hugeicons/"))).toEqual([]);
  });
});
