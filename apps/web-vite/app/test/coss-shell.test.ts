import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const appDir = resolve(import.meta.dirname, "..");
const appCss = readFileSync(resolve(appDir, "globals.css"), "utf8");

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) yield full;
  }
}

const appFiles = [...sourceFiles(appDir)].map((file) => ({
  rel: relative(appDir, file).replaceAll("\\", "/"),
  text: readFileSync(file, "utf8"),
}));
/** Every app file except vendored kloq (Stage 7 brought the website and auth pages in). */
const authenticatedFiles = appFiles.filter(({ rel }) => !rel.startsWith("components/kloq/"));

describe("coss shell and page kit", () => {
  it("app css has no global paragraph colour (muted text is explicit at each <p>)", () => {
    expect(appCss).not.toMatch(/(^|[\s,}])p\s*\{[^}]*color/);
  });

  it("app css has no bespoke dashboard card surfaces (coss CardFrame replaces them)", () => {
    expect(appCss).not.toMatch(/dashboard-(kpi-)?card/);
    expect(existsSync(resolve(appDir, "components/dashboard/dashboard-surface.ts"))).toBe(false);
  });

  it("app css does not force the sidebar with !important overrides", () => {
    expect(appCss).not.toMatch(/\[data-slot="sidebar[^"]*"\][^{]*\{[^}]*!important/);
  });

  it("no app UI uses the Luma-era rounded-4xl radius", () => {
    const offenders = authenticatedFiles
      .filter(({ text }) => /\brounded-(t-|b-)?4xl\b/.test(text))
      .map(({ rel }) => rel);
    expect(offenders).toEqual([]);
  });

  it("the shell content uses the coss inset padding", () => {
    const shell = appFiles.find(({ rel }) => rel === "components/shell/AppShell.tsx")!.text;
    expect(shell).toContain("px-4 py-6 md:p-6 xl:px-10");
  });
});
