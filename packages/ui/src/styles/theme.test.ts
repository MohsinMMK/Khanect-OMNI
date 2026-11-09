import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, "globals.css"), "utf8");

/** Returns the body of the first top-level `<selector> { ... }` block (blocks here never nest braces). */
function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`block "${selector}" not found in globals.css`);
  const open = css.indexOf("{", start);
  return css.slice(open + 1, css.indexOf("}", open));
}

describe("coss theme tokens", () => {
  it("light tokens are coss neutral", () => {
    const root = block(":root");
    for (const decl of [
      "--primary: var(--color-neutral-800)",
      "--background: var(--color-white)",
      "--border: --alpha(var(--color-black) / 8%)",
      "--info: var(--color-blue-500)",
      "--success: var(--color-emerald-500)",
      "--warning: var(--color-amber-500)",
      "--destructive-foreground: var(--color-red-700)",
      "--chart-1: var(--color-orange-600)",
      "--sidebar: var(--color-neutral-50)",
      "--code: var(--color-white)",
      "--radius: 0.625rem",
    ]) {
      expect(root).toContain(decl);
    }
  });

  it("dark tokens are coss neutral", () => {
    const dark = block(".dark");
    for (const decl of [
      "--primary: var(--color-neutral-100)",
      "--border: --alpha(var(--color-white) / 6%)",
      "--background: color-mix(in srgb, var(--color-neutral-950) 95%, var(--color-white))",
      "--chart-1: var(--color-blue-700)",
    ]) {
      expect(dark).toContain(decl);
    }
  });

  it("theme exposes coss color utilities", () => {
    const theme = block("@theme inline");
    for (const decl of [
      "--color-info: var(--info)",
      "--color-success: var(--success)",
      "--color-warning: var(--warning)",
      "--color-destructive-foreground: var(--destructive-foreground)",
      "--color-code: var(--code)",
    ]) {
      expect(theme).toContain(decl);
    }
  });

  it("every package the theme imports is installed for @khanect/ui", () => {
    const packageRoot = resolve(here, "../..");
    const bareImports = [...css.matchAll(/^@import "([^."][^"]*)";/gm)].map((m) => m[1]!);
    expect(bareImports.length).toBeGreaterThan(0);
    for (const specifier of bareImports) {
      const packageName = specifier.startsWith("@")
        ? specifier.split("/").slice(0, 2).join("/")
        : specifier.split("/")[0]!;
      expect(existsSync(resolve(packageRoot, "node_modules", packageName)), packageName).toBe(true);
    }
  });

  it("no taupe preset colors or radius remain", () => {
    expect(css).not.toContain("oklch(0.147 0.004 49.3)");
    expect(css).not.toContain("--radius: 0.45rem");
  });
});
